/** Textarea text with one entry per line -> trimmed, non-empty entries. */
export function linesToList(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export const listToLines = (items: readonly string[]) => items.join('\n');
