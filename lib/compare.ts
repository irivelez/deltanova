// Pure text comparison. Neither input leaves the caller or enters persistent storage.
export const MAX_CHARS = 40_000;
export const MAX_LINES = 500;

export type Change = {
  before: string;
  after: string;
  oldLine: number | null;
  newLine: number | null;
  kind: "added" | "removed" | "changed" | "moved";
};

type Segment = { text: string; marked: boolean };
type Pair = [number, number];

function tokens(text: string) {
  // Keep decimal and grouping separators inside numbers, and accents inside words.
  return text.match(/\p{Nd}+(?:[.,]\p{Nd}+)*|[\p{L}\p{M}]+|\s+|./gu) ?? [];
}

function lines(text: string) {
  if (text.length > MAX_CHARS) throw new RangeError("MAX_CHARS");
  const rows = text.split(/\r\n?|\n/);
  if (rows.length > MAX_LINES) throw new RangeError("MAX_LINES");
  return rows.flatMap((content, i) => {
    if (!content.trim()) return [];
    const words = new Set(
      tokens(content).filter((t) => /[\p{L}\p{Nd}]/u.test(t)),
    );
    return [{ content, number: i + 1, words }];
  });
}

// Maximum-weight ordered matching. A zero weight never creates a match.
// The direction table is bounded by the line cap or the token budget below.
function align(
  n: number,
  m: number,
  weight: (i: number, j: number) => number,
): Pair[] {
  const direction = new Uint8Array(n * m);
  const scores = new Uint32Array(m + 1);
  for (let i = n - 1; i >= 0; i--) {
    let diagonal = 0;
    for (let j = m - 1; j >= 0; j--) {
      const down = scores[j];
      const right = scores[j + 1];
      const w = weight(i, j);
      const paired = diagonal + w;
      diagonal = down;
      if (w && paired >= down && paired >= right) {
        scores[j] = paired;
        direction[i * m + j] = 1;
      } else if (right > down) {
        scores[j] = right;
        direction[i * m + j] = 2;
      }
    }
  }
  const pairs: Pair[] = [];
  let i = 0,
    j = 0;
  while (i < n && j < m) {
    const step = direction[i * m + j];
    if (step === 1) pairs.push([i++, j++]);
    else if (step === 2) j++;
    else i++;
  }
  return pairs;
}

function uniqueLines(rows: ReturnType<typeof lines>) {
  const positions = new Map<string, number>();
  for (const { content, number } of rows) {
    positions.set(content, positions.has(content) ? 0 : number);
  }
  return positions;
}

export function compare(before: string, after: string): Change[] {
  const a = lines(before),
    b = lines(after);
  const oldPositions = uniqueLines(a),
    newPositions = uniqueLines(b);
  // A unique exact counterpart cannot be consumed by an unrelated partial edit.
  // If it falls outside the ordered match, it crossed another unchanged clause.
  const movable = new Set(
    a
      .filter(({ content, number }) => {
        const target = newPositions.get(content);
        return oldPositions.get(content) && target && number !== target;
      })
      .map((row) => row.content),
  );
  const pairs = align(a.length, b.length, (i, j) => {
    // One identical line outweighs all possible partial matches. Between those
    // anchors, shared words help pair edits when a new clause was inserted.
    if (a[i].content === b[j].content)
      return MAX_LINES * 10 + 1 + Number(a[i].number === b[j].number);
    if (movable.has(a[i].content) || movable.has(b[j].content)) return 0;
    const x = a[i].words,
      y = b[j].words;
    let shared = 0;
    for (const word of x) if (y.has(word)) shared++;
    return 1 + Math.round((18 * shared) / (x.size + y.size || 1));
  });
  const changes: Change[] = [];
  let i = 0,
    j = 0;
  for (const [nextI, nextJ] of [...pairs, [a.length, b.length]]) {
    while (i < nextI) {
      const old = a[i++];
      if (movable.has(old.content)) {
        changes.push({
          kind: "moved",
          before: old.content,
          after: old.content,
          oldLine: old.number,
          newLine: newPositions.get(old.content)!,
        });
      } else {
        changes.push({
          kind: "removed",
          before: old.content,
          after: "",
          oldLine: old.number,
          newLine: null,
        });
      }
    }
    while (j < nextJ) {
      const added = b[j++];
      if (movable.has(added.content)) continue;
      changes.push({
        kind: "added",
        before: "",
        after: added.content,
        oldLine: null,
        newLine: added.number,
      });
    }
    if (i === a.length || j === b.length) break;
    const old = a[i++],
      updated = b[j++];
    if (old.content !== updated.content) {
      changes.push({
        kind: "changed",
        before: old.content,
        after: updated.content,
        oldLine: old.number,
        newLine: updated.number,
      });
    }
  }
  return changes;
}

function segments(parts: string[], matches: Pair[], side: 0 | 1): Segment[] {
  const result: Segment[] = [];
  let cursor = 0;
  for (const match of matches) {
    const index = match[side];
    if (cursor < index)
      result.push({ text: parts.slice(cursor, index).join(""), marked: true });
    const last = result.at(-1);
    if (last && !last.marked) last.text += parts[index];
    else result.push({ text: parts[index], marked: false });
    cursor = index + 1;
  }
  if (cursor < parts.length)
    result.push({ text: parts.slice(cursor).join(""), marked: true });
  return result;
}

export function highlight(
  before: string,
  after: string,
): { before: Segment[]; after: Segment[] } {
  if (before.length > MAX_CHARS || after.length > MAX_CHARS)
    throw new RangeError("MAX_CHARS");
  const a = tokens(before),
    b = tokens(after);
  const matches: Pair[] = [];
  let start = 0,
    n = a.length,
    m = b.length;
  while (start < n && start < m && a[start] === b[start]) {
    matches.push([start, start]);
    start++;
  }
  while (n > start && m > start && a[n - 1] === b[m - 1]) {
    n--;
    m--;
  }
  // Use exact alignment on ordinary clauses and bounded lookahead on long
  // paragraphs. Both paths preserve the originals and only match equal tokens.
  if ((n - start) * (m - start) <= 250_000) {
    const middle = align(n - start, m - start, (i, j) => {
      const t = a[start + i];
      return t !== b[start + j] ? 0 : /^\s/u.test(t) ? 1 : 3;
    });
    for (const [i, j] of middle) matches.push([start + i, start + j]);
  } else {
    let i = start,
      j = start;
    while (i < n && j < m) {
      if (a[i] === b[j]) {
        matches.push([i++, j++]);
        continue;
      }
      // Prefer a substitution if the next tokens already agree. Otherwise
      // use a two-token anchor to recover from a short deletion or insertion.
      if (a[i + 1] !== b[j + 1]) {
        let offset = 0;
        for (let k = 1; k <= 24; k++) {
          if (i + k < n && a[i + k] === b[j] && a[i + k + 1] === b[j + 1]) {
            offset = k;
            break;
          }
          if (j + k < m && b[j + k] === a[i] && b[j + k + 1] === a[i + 1]) {
            offset = -k;
            break;
          }
        }
        if (offset > 0) {
          i += offset;
          continue;
        }
        if (offset < 0) {
          j -= offset;
          continue;
        }
      }
      i++;
      j++;
    }
  }
  while (n < a.length) matches.push([n++, m++]);
  return { before: segments(a, matches, 0), after: segments(b, matches, 1) };
}
