'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '');
            return !inline && match ? (
              <SyntaxHighlighter
                style={vscDarkPlus}
                language={match[1]}
                PreTag="div"
                {...props}
              >
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            ) : (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          img({ src, alt }: any) {
            return (
              <span className="block my-8">
                <img 
                  src={src} 
                  alt={alt} 
                  className="rounded-lg shadow-lg mx-auto" 
                />
                {alt && (
                  <span className="block text-center text-sm text-text-muted mt-2">
                    {alt}
                  </span>
                )}
              </span>
            );
          },
          p({ children }: any) {
            // Check if children contain img element
            const hasImage = React.Children.toArray(children).some(
              (child: any) => child?.type === 'img' || child?.props?.src
            );
            
            if (hasImage) {
              // Render as div to avoid invalid nesting
              return <div className="my-4">{children}</div>;
            }
            
            return <p>{children}</p>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
