import type { CaptionsDoc, ChunkData, WordData } from "../types";

export function toSingleLineDoc(doc: CaptionsDoc, wordsPerLine: number): CaptionsDoc {
  const groupSize = Math.max(1, Math.floor(wordsPerLine));
  const allWords: WordData[] = [];

  for (const chunk of doc.chunks) {
    for (const line of chunk.lines) {
      for (const word of line.words) {
        allWords.push(word);
      }
    }
  }

  if (allWords.length === 0) {
    return { chunks: [] };
  }

  const groups: WordData[][] = [];
  for (let i = 0; i < allWords.length; i += groupSize) {
    groups.push(allWords.slice(i, i + groupSize));
  }

  const chunks: ChunkData[] = groups.map((group, i) => {
    const firstWord = group[0]!;
    const lastWord = group[group.length - 1]!;
    const start = firstWord.start;

    let end: number;
    if (i < groups.length - 1) {
      const nextStart = groups[i + 1]![0]!.start;
      const gap = nextStart - lastWord.end;
      end = gap < 0.4 ? nextStart : Math.min(lastWord.end + 0.15, nextStart);
      end = Math.max(end, start + 0.1);
      if (nextStart >= start + 0.1) {
        end = Math.min(end, nextStart);
      }
    } else {
      end = Math.max(lastWord.end + 0.15, start + 0.1);
    }

    return {
      start,
      end,
      lines: [{ words: group }],
    };
  });

  return { chunks };
}
