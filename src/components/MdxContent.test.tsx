import type { ComponentProps, ComponentType } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mdxComponents, NoteLink } from './MdxContent';

describe('MdxContent', () => {
  it('opens external note links in a new tab with a protected opener', () => {
    const { getByRole } = render(
      <div>
        <NoteLink href="https://docs.example.com" target="_self" rel="nofollow">
          공식 문서
        </NoteLink>
        <NoteLink href="//cdn.example.com/guide">
          외부 가이드
        </NoteLink>
      </div>,
    );

    expect(getByRole('link', { name: '공식 문서' })).toHaveAttribute('target', '_blank');
    expect(getByRole('link', { name: '공식 문서' })).toHaveAttribute('rel', 'noreferrer');
    expect(getByRole('link', { name: '외부 가이드' })).toHaveAttribute('target', '_blank');
    expect(getByRole('link', { name: '외부 가이드' })).toHaveAttribute('rel', 'noreferrer');
  });

  it('keeps internal and hash note links in the current tab', () => {
    const { getByRole } = render(
      <div>
        <NoteLink href="#sample-topic">내부 토픽</NoteLink>
        <NoteLink href="/#/example-section/example-note">내부 노트</NoteLink>
      </div>,
    );

    const hashLink = getByRole('link', { name: '내부 토픽' });
    const noteLink = getByRole('link', { name: '내부 노트' });

    expect(hashLink).not.toHaveAttribute('target');
    expect(hashLink).not.toHaveAttribute('rel');
    expect(noteLink).not.toHaveAttribute('target');
    expect(noteLink).not.toHaveAttribute('rel');
  });

  it('renders tables inside a horizontally scrollable container and offsets h3 headings', () => {
    const Table = mdxComponents.table as ComponentType<ComponentProps<'table'>>;
    const Heading3 = mdxComponents.h3 as ComponentType<ComponentProps<'h3'>>;
    const { getByRole } = render(
      <div>
        <Heading3 id="sub-heading">세부 항목</Heading3>
        <Table>
          <tbody>
            <tr>
              <td>값</td>
            </tr>
          </tbody>
        </Table>
      </div>,
    );

    expect(getByRole('heading', { level: 3, name: '세부 항목' })).toHaveClass('scroll-mt-24');
    expect(getByRole('table').parentElement).toHaveClass('overflow-x-auto');
  });

  it('handles pre blocks with multiple children or multiple classes safely', () => {
    const Pre = mdxComponents.pre as ComponentType<ComponentProps<'pre'>>;
    const { getByText } = render(
      <div>
        <Pre>
          <span>first</span>
          <span>second</span>
        </Pre>
        <Pre>
          <code className="shiki language-python">{'print(1)\n'}</code>
        </Pre>
      </div>,
    );

    expect(getByText('first')).toBeInTheDocument();
    expect(getByText('python')).toBeInTheDocument();
  });
});
