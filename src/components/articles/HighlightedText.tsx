import { highlightParts } from "@/lib/searchHighlight";

type Props = {
  text: string;
  query?: string;
  className?: string;
};

export function HighlightedText({ text, query, className }: Props) {
  const parts = highlightParts(text, query);
  if (!query || parts.every((part) => !part.hit)) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {parts.map((part, index) =>
        part.hit ? (
          <mark key={index} className="search-hit">
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </span>
  );
}
