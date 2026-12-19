/** Splits stored text on blank lines into trimmed, non-empty paragraphs. */
export function splitParagraphs(text: string | null | undefined): string[] {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
