"use client";

import { useState } from "react";
import { Highlight, themes, type Language } from "prism-react-renderer";
import { Check, Copy } from "lucide-react";

type CodeBlockProps = {
  children: React.ReactNode;
  language?: Language;
  filename?: string;
  onCopy?: () => void;
};

/**
 * Syntax-highlighted code block on a deep ink surface with one-click copy.
 */
const CodeBlock = ({
  children,
  language = "plaintext",
  filename,
  onCopy,
}: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);

  if (typeof children !== "string") {
    return null;
  }

  const code = children.trim();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopy?.();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-lg bg-[#0c1220] text-[#eef2f8] dark:border dark:border-border">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="type-sm font-mono text-slate-400">
          {filename ?? language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 type-sm font-medium text-slate-300 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <Highlight theme={themes.nightOwl} code={code} language={language}>
        {({ className, tokens, getLineProps, getTokenProps }) => (
          <pre
            className={`${className} overflow-x-auto bg-transparent p-4 font-mono type-sm leading-relaxed`}
          >
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
};

export default CodeBlock;
