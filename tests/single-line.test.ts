import { describe, expect, it } from "vitest";
import { toSingleLineDoc } from "../src/template/single-line";
import type { CaptionsDoc } from "../src/types";

describe("toSingleLineDoc", () => {
  it("groups words by N, preserves word fields, outputs one line per chunk, and avoids overlaps", () => {
    const doc: CaptionsDoc = {
      chunks: [
        {
          start: 0.0,
          end: 1.5,
          lines: [
            {
              words: [
                { text: "Hello", start: 0.0, end: 0.3, role: "normal", effect: "none", color: "#fff" },
                { text: "world", start: 0.35, end: 0.65, role: "hero", effect: "marker-highlight", entrance: "pop" },
              ],
            },
            {
              words: [
                { text: "this", start: 0.7, end: 0.9, role: "connector" },
                { text: "is", start: 0.95, end: 1.1, role: "connector" },
                { text: "great", start: 1.15, end: 1.45, role: "accent" },
              ],
            },
          ],
        },
        {
          start: 2.0,
          end: 2.5,
          lines: [
            {
              words: [
                { text: "now", start: 2.0, end: 2.4, role: "normal" },
              ],
            },
          ],
        },
      ],
    };

    const result = toSingleLineDoc(doc, 3);

    expect(result.chunks).toHaveLength(2);
    expect(result.chunks[0]!.lines).toHaveLength(1);
    expect(result.chunks[1]!.lines).toHaveLength(1);

    expect(result.chunks[0]!.lines[0]!.words.map((w) => w.text)).toEqual(["Hello", "world", "this"]);
    expect(result.chunks[1]!.lines[0]!.words.map((w) => w.text)).toEqual(["is", "great", "now"]);

    // Word fields preserved
    expect(result.chunks[0]!.lines[0]!.words[1]).toEqual({
      text: "world",
      start: 0.35,
      end: 0.65,
      role: "hero",
      effect: "marker-highlight",
      entrance: "pop",
    });

    // No overlapping chunks and end >= start + 0.1
    expect(result.chunks[0]!.start).toBe(0.0);
    expect(result.chunks[0]!.end).toBeLessThanOrEqual(result.chunks[1]!.start);
    expect(result.chunks[0]!.end).toBeGreaterThanOrEqual(result.chunks[0]!.start + 0.1);
    expect(result.chunks[1]!.end).toBeCloseTo(2.55, 5);
  });
});
