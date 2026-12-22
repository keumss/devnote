import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { structure } from 'fumadocs-core/mdx-plugins';
import type { Plugin } from 'vite';

const VIRTUAL_MODULE_ID = 'virtual:search-index';
const RESOLVED_VIRTUAL_MODULE_ID = `\0${VIRTUAL_MODULE_ID}`;
const FRONTMATTER_PATTERN = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/;
const STRUCTURE_TYPES = ['heading', 'paragraph', 'blockquote', 'tableCell', 'code'] as const;

type CompactTopicEntry = [id: string, title: string, description: string, restContent: string];
type CompactNoteEntry = [sectionId: string, noteId: string, topics: CompactTopicEntry[]];

function collectMdxFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectMdxFiles(fullPath));
    } else if (entry.isFile() && /\.(md|mdx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }

  return files.sort();
}

function buildCompactSearchIndex(contentDir: string): CompactNoteEntry[] {
  const files = collectMdxFiles(contentDir);
  const notes: CompactNoteEntry[] = [];

  for (const filePath of files) {
    const relativePath = relative(contentDir, filePath).split(sep).join('/');
    const pathParts = relativePath.split('/');
    const fileName = pathParts.pop();
    const sectionId = pathParts.pop();

    if (!fileName || !sectionId || pathParts.length > 0) {
      throw new Error(`Notes must be placed directly under a section folder: /content/${relativePath}`);
    }

    const noteId = fileName.replace(/\.(md|mdx)$/, '');
    const rawContent = readFileSync(filePath, 'utf8');
    const body = rawContent.replace(FRONTMATTER_PATTERN, '');
    const structuredData = structure(body, undefined, {
      types: [...STRUCTURE_TYPES],
    });

    const contentsByHeading = new Map<string, string[]>();
    for (const entry of structuredData.contents) {
      if (!entry.heading) continue;

      const content = entry.content.trim();
      if (!content) continue;

      const list = contentsByHeading.get(entry.heading) ?? [];
      list.push(content);
      contentsByHeading.set(entry.heading, list);
    }

    const headingIds = new Set<string>();
    const topics: CompactTopicEntry[] = [];

    for (const heading of structuredData.headings) {
      if (!heading.id) continue;
      if (headingIds.has(heading.id)) {
        throw new Error(`Duplicate searchable heading id "${heading.id}" in /content/${relativePath}.`);
      }
      headingIds.add(heading.id);

      const parts = contentsByHeading.get(heading.id) ?? [];
      const [description = '', ...rest] = parts;
      topics.push([heading.id, heading.content, description, rest.join('\n')]);
    }

    notes.push([sectionId, noteId, topics]);
  }

  return notes;
}

export function searchIndexPlugin(): Plugin {
  let contentDir = resolve(process.cwd(), 'content');

  return {
    name: 'devnote-search-index',
    configResolved(config) {
      contentDir = resolve(config.root, 'content');
    },
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_MODULE_ID;
      }
      return undefined;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_MODULE_ID) return undefined;

      const index = buildCompactSearchIndex(contentDir);
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(index))});`;
    },
    configureServer(server) {
      const invalidateOnContentChange = (filePath: string) => {
        if (!filePath.startsWith(contentDir) || !/\.(md|mdx)$/.test(filePath)) return;

        const module = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODULE_ID);
        if (module) {
          server.moduleGraph.invalidateModule(module);
        }
      };

      server.watcher.on('add', invalidateOnContentChange);
      server.watcher.on('unlink', invalidateOnContentChange);
      server.watcher.on('change', invalidateOnContentChange);
    },
    handleHotUpdate({ file, server }) {
      if (!file.startsWith(contentDir) || !/\.(md|mdx)$/.test(file)) return undefined;

      const module = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODULE_ID);
      if (module) {
        server.moduleGraph.invalidateModule(module);
        return [module];
      }
      return undefined;
    },
  };
}
