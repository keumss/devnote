import { Children, isValidElement } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import type { MDXComponents } from 'mdx/types';
import CodeBlock from './CodeBlock';

function getNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getNodeText(node.props.children);
  }
  return '';
}

function Heading({ children, className, ...props }: ComponentProps<'h2'>) {
  return (
    <h2
      {...props}
      className={`topic-heading scroll-mt-24 text-xl font-bold tracking-tight text-slate-900 dark:text-dark-slate-300 ${className ?? ''}`}
    >
      {children}
    </h2>
  );
}

function Pre({ children, ...props }: ComponentProps<'pre'> & { icon?: string }) {
  const child = Children.count(children) === 1 ? Children.only(children) : null;
  if (!isValidElement<ComponentProps<'code'>>(child)) {
    return <pre {...props}>{children}</pre>;
  }

  const language = child.props.className?.match(/\blanguage-([^\s]+)/)?.[1] ?? 'text';
  const code = getNodeText(child.props.children).replace(/\n$/, '');
  return (
    <CodeBlock code={code} language={language} preProps={props}>
      {child}
    </CodeBlock>
  );
}

function InlineCode({ children, className, ...props }: ComponentProps<'code'>) {
  if (className?.startsWith('language-')) return <code>{children}</code>;
  return (
    <code
      {...props}
      className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-indigo-700 dark:bg-dark-slate-800 dark:text-dark-indigo-300"
    >
      {children}
    </code>
  );
}

function Paragraph({ children }: { children?: ReactNode }) {
  return (
    <p className="mb-5 text-base text-slate-600 dark:text-dark-slate-400 leading-relaxed">
      {children}
    </p>
  );
}

function isExternalHref(href: string | undefined) {
  return typeof href === 'string' && /^(https?:)?\/\//i.test(href.trim());
}

export function NoteLink({ children, className, href, ...props }: ComponentProps<'a'>) {
  const externalProps = isExternalHref(href)
    ? { target: '_blank' as const, rel: 'noreferrer' }
    : {};

  return (
    <a
      {...props}
      href={href}
      {...externalProps}
      className={`font-medium text-indigo-600 underline underline-offset-4 hover:text-indigo-700 dark:text-dark-indigo-400 dark:hover:text-dark-indigo-300 ${className ?? ''}`}
    >
      {children}
    </a>
  );
}

function Table({ children, className, ...props }: ComponentProps<'table'>) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-dark-slate-800">
      <table
        {...props}
        className={`w-full border-collapse text-left text-sm text-slate-600 dark:text-dark-slate-300 ${className ?? ''}`}
      >
        {children}
      </table>
    </div>
  );
}

export const mdxComponents: MDXComponents = {
  h2: Heading,
  h3: ({ children, className, ...props }) => (
    <h3
      {...props}
      className={`mt-8 mb-3 scroll-mt-24 text-lg font-bold text-slate-900 dark:text-dark-slate-300 ${className ?? ''}`}
    >
      {children}
    </h3>
  ),
  p: Paragraph,
  pre: Pre,
  code: InlineCode,
  a: NoteLink,
  table: Table,
  thead: ({ children, className, ...props }) => (
    <thead
      {...props}
      className={`border-b border-slate-200 bg-slate-100/80 text-xs font-semibold text-slate-700 dark:border-dark-slate-800 dark:bg-dark-slate-900/80 dark:text-dark-slate-200 ${className ?? ''}`}
    >
      {children}
    </thead>
  ),
  tbody: ({ children, className, ...props }) => (
    <tbody
      {...props}
      className={`divide-y divide-slate-200/80 bg-white dark:divide-dark-slate-800/80 dark:bg-surface-canvas ${className ?? ''}`}
    >
      {children}
    </tbody>
  ),
  tr: ({ children, className, ...props }) => (
    <tr
      {...props}
      className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-dark-slate-900/40 ${className ?? ''}`}
    >
      {children}
    </tr>
  ),
  th: ({ children, className, ...props }) => (
    <th
      {...props}
      className={`px-4 py-2.5 font-semibold whitespace-nowrap ${className ?? ''}`}
    >
      {children}
    </th>
  ),
  td: ({ children, className, ...props }) => (
    <td
      {...props}
      className={`px-4 py-2.5 align-top leading-relaxed ${className ?? ''}`}
    >
      {children}
    </td>
  ),
  ul: ({ children, ...props }) => (
    <ul {...props} className="mb-5 ml-6 list-disc space-y-2 text-base leading-relaxed text-slate-600 dark:text-dark-slate-400">
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol {...props} className="mb-5 ml-6 list-decimal space-y-2 text-base leading-relaxed text-slate-600 dark:text-dark-slate-400">
      {children}
    </ol>
  ),
};
