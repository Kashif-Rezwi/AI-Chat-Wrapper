'use client';

import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { CodeBlock } from './code-block';
import { cn } from '@/lib/utils';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  // Custom components for the markdown renderer
  const components = useMemo(() => {
    return {
      // Handle code blocks with syntax highlighting
      code({ node, inline, className, children, ...props }: any) {
        const match = /language-(\w+)/.exec(className || '');
        const language = match ? match[1] : 'text';
        const value = String(children).replace(/\n$/, '');

        if (!inline && match) {
          return (
            <CodeBlock 
              language={language} 
              value={value} 
              {...props}
            />
          );
        }

        return (
          <code 
            className={cn("rounded-sm bg-muted px-1 py-0.5 font-mono text-sm", className)}
            {...props}
          >
            {children}
          </code>
        );
      },
      // Make links open in new tab
      a({ node, href, children, ...props }: any) {
        return (
          <a 
            href={href} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-primary underline underline-offset-4 hover:text-primary/80"
            {...props}
          >
            {children}
          </a>
        );
      },
      // Custom table styling
      table({ node, children, ...props }: any) {
        return (
          <div className="my-4 w-full overflow-auto">
            <table className="w-full border-collapse text-sm" {...props}>
              {children}
            </table>
          </div>
        );
      },
      thead({ node, children, ...props }: any) {
        return (
          <thead className="bg-muted" {...props}>
            {children}
          </thead>
        );
      },
      th({ node, children, ...props }: any) {
        return (
          <th className="border px-4 py-2 text-left font-semibold" {...props}>
            {children}
          </th>
        );
      },
      td({ node, children, ...props }: any) {
        return (
          <td className="border px-4 py-2" {...props}>
            {children}
          </td>
        );
      },
      // Custom blockquote styling
      blockquote({ node, children, ...props }: any) {
        return (
          <blockquote 
            className="mt-6 border-l-2 pl-6 italic text-muted-foreground" 
            {...props}
          >
            {children}
          </blockquote>
        );
      },
      // List styling
      ul({ node, children, ...props }: any) {
        return (
          <ul className="my-6 ml-6 list-disc [&>li]:mt-2" {...props}>
            {children}
          </ul>
        );
      },
      ol({ node, children, ...props }: any) {
        return (
          <ol className="my-6 ml-6 list-decimal [&>li]:mt-2" {...props}>
            {children}
          </ol>
        );
      },
      // Headings
      h1({ node, children, ...props }: any) {
        return (
          <h1 className="mt-8 scroll-m-20 text-3xl font-bold tracking-tight" {...props}>
            {children}
          </h1>
        );
      },
      h2({ node, children, ...props }: any) {
        return (
          <h2 className="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight" {...props}>
            {children}
          </h2>
        );
      },
      h3({ node, children, ...props }: any) {
        return (
          <h3 className="mt-6 scroll-m-20 text-xl font-semibold tracking-tight" {...props}>
            {children}
          </h3>
        );
      },
      h4({ node, children, ...props }: any) {
        return (
          <h4 className="mt-4 scroll-m-20 text-lg font-semibold tracking-tight" {...props}>
            {children}
          </h4>
        );
      },
    };
  }, []);

  return (
    <div className={cn("prose max-w-none dark:prose-invert", className)}>
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]} 
        rehypePlugins={[rehypeHighlight]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
