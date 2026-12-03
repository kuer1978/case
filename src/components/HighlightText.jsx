import React from 'react';

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default function HighlightText({ text, tokens }) {
  if (!text) return null;
  if (!tokens || tokens.length === 0) return <>{text}</>;

  const validTokens = tokens.filter((t) => t && t.length > 0);
  if (validTokens.length === 0) return <>{text}</>;

  const pattern = new RegExp(`(${validTokens.map(escapeRegExp).join('|')})`, 'gi');
  const parts = String(text).split(pattern);

  return (
    <>
      {parts.map((part, idx) => {
        const isMatch = validTokens.some((t) => part.toLowerCase() === t.toLowerCase());
        return isMatch ? (
          <mark
            key={idx}
            className="bg-amber-200/80 text-slate-900 px-0.5 rounded-sm font-medium"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        );
      })}
    </>
  );
}
