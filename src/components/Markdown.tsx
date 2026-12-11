/**
 * Model or user text rendered as Markdown, as the assistant, chat and the
 * commission notes show it: links and images only to safe addresses, no
 * HTML. Its styles need `@nicertravel/ui/markdown.css`, loaded once at the
 * app's root.
 */
import type { ComponentProps, ReactNode } from "react";
import { memo } from "react";
import type { Components } from "streamdown";
import { Streamdown } from "streamdown";
import styled from "styled-components";

const BR_TAG_REGEX = /<br\s*\/?>/gi;
const ALLOWED_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);

export const safeAssistantUrl = (value: string): string | undefined => {
  if (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  ) {
    return value;
  }

  try {
    const url = new URL(value);

    return ALLOWED_PROTOCOLS.has(url.protocol) ? url.href : undefined;
  } catch {
    return value.startsWith("#") ? value : undefined;
  }
};

const SourceLink = ({
  href,
  children,
}: Record<string, unknown> | ComponentProps<"a">) => {
  const safeHref =
    typeof href === "string" ? safeAssistantUrl(href) : undefined;

  return safeHref ? (
    <a href={safeHref} target="_blank" rel="noopener noreferrer">
      {children as ReactNode}
    </a>
  ) : (
    <span>{children as ReactNode}</span>
  );
};

// Presentation stays with Nicer; model text never evaluates HTML, JSX or code.
const components: Components = {
  a: SourceLink,
  h1: ({ children }) => <h1 className="t-s">{children}</h1>,
  h2: ({ children }) => <h2 className="t-s">{children}</h2>,
  h3: ({ children }) => <h3 className="t-xs">{children}</h3>,
  h4: ({ children }) => <h4 className="t-xs">{children}</h4>,
  h5: ({ children }) => <h5 className="t-xs">{children}</h5>,
  h6: ({ children }) => <h6 className="t-xs">{children}</h6>,
  img: ({ src, alt }) => (
    <SourceLink href={typeof src === "string" ? src : undefined}>
      {alt || "Image"}
    </SourceLink>
  ),
};

export interface MarkdownProps {
  children?: string | null;
  streaming?: boolean;
}

const MarkdownView = ({ children, streaming = false }: MarkdownProps) => {
  const content =
    typeof children === "string" ? children.replace(BR_TAG_REGEX, "\n\n") : "";

  if (!content) {
    return null;
  }

  return (
    <Styles className="nicer-streamdown t-xs">
      <Streamdown
        components={components}
        mode={streaming ? "streaming" : "static"}
        isAnimating={streaming}
        animated={
          streaming
            ? {
                animation: "fadeIn",
                duration: 200,
                easing: "ease-out",
                sep: "word",
                stagger: 18,
                maxBacklogMs: 180,
              }
            : false
        }
        controls={false}
        skipHtml
        urlTransform={safeAssistantUrl}
        linkSafety={{ enabled: false }}
      >
        {content}
      </Streamdown>
    </Styles>
  );
};

export const Markdown = memo(MarkdownView);

const Styles = styled.div`
  min-width: 0;
  line-height: 1.65;
  color: var(--textNormal);
  overflow-wrap: anywhere;
  > div {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }
  p {
    margin: 0;
  }
  strong {
    font-weight: 600;
  }
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 4px 0 0;
    line-height: 1.5;
    font-weight: 600;
  }
  ol,
  ul {
    margin: 0;
    padding-left: 20px;
    list-style-position: outside;
  }
  ol {
    list-style-type: decimal;
  }
  ul {
    list-style-type: disc;
  }
  li + li {
    margin-top: 8px;
  }
  li > p {
    display: inline;
  }
  a {
    color: var(--highlight);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  a:focus-visible {
    outline: 2px solid var(--highlight);
    outline-offset: 2px;
    border-radius: 4px;
  }
  blockquote {
    border-left: 2px solid var(--borderMedium);
    margin: 0;
    padding-left: 12px;
    color: var(--textSoft);
  }
  hr {
    width: 100%;
    border: 0;
    border-top: 1px solid var(--borderSoft);
  }
  code {
    font-size: 0.9em;
    font-family: ui-monospace, monospace;
    padding: 2px 4px;
    border-radius: 4px;
    background: var(--bgSoft);
  }
  pre {
    overflow-x: auto;
    border-radius: 8px;
    padding: 12px;
    background: var(--bgSoft);
  }
  pre code {
    padding: 0;
    white-space: pre;
  }
  [data-streamdown="code-block"] {
    border: 1px solid var(--borderSoft);
    border-radius: 8px;
    overflow: hidden;
  }
  [data-streamdown="code-block-header"] {
    padding: 8px 12px;
    color: var(--textSoft);
    font-size: 12px;
  }
  [data-streamdown="table-wrapper"] {
    overflow-x: auto;
    max-width: 100%;
    border: 1px solid var(--borderSoft);
    border-radius: 8px;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 13px;
  }
  th,
  td {
    padding: 8px 12px;
    text-align: left;
    border-bottom: 1px solid var(--borderSoft);
    vertical-align: top;
  }
  th {
    background: var(--bgSoft);
    font-weight: 600;
  }
  tr:last-child td {
    border-bottom: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-sd-animate],
    [data-sd-animate-marker]::marker {
      animation: none !important;
    }
  }
`;
