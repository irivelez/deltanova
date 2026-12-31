import assert from "node:assert/strict";
import test from "node:test";
import { compare, highlight, MAX_CHARS, MAX_LINES } from "../lib/compare.ts";

const marked = (parts) => parts.filter((p) => p.marked).map((p) => p.text);
const join = (parts) => parts.map((p) => p.text).join("");

test("ignores empty separator lines and platform line endings, preserving original line numbers", () => {
  assert.deepEqual(compare("A\n \nB\n", "A\r\nB"), []);
  assert.deepEqual(compare("\r\nVersión 1\rFin", "Versión 2\n\nFin"), [
    {
      kind: "changed",
      before: "Versión 1",
      after: "Versión 2",
      oldLine: 2,
      newLine: 1,
    },
  ]);
  assert.deepEqual(compare("", ""), []);
});

test("reports additions and removals at both document boundaries", () => {
  assert.deepEqual(compare("Keep\nDelete", "Insert\nKeep"), [
    { kind: "added", before: "", after: "Insert", oldLine: null, newLine: 1 },
    { kind: "removed", before: "Delete", after: "", oldLine: 2, newLine: null },
  ]);
  assert.deepEqual(compare("A", ""), [
    { kind: "removed", before: "A", after: "", oldLine: 1, newLine: null },
  ]);
  assert.deepEqual(compare("", "B"), [
    { kind: "added", before: "", after: "B", oldLine: null, newLine: 1 },
  ]);
});

test("an inserted clause does not steal its neighbor's edit", () => {
  const a = "Alcance\nEl límite es 5.000.000.\nPlazo de 5 días.\nFin";
  const b =
    "Alcance\nNueva regla.\nEl límite es 3.000.000.\nPlazo de 7 días.\nFin";
  assert.deepEqual(
    compare(a, b).map((c) => [c.kind, c.oldLine, c.newLine]),
    [
      ["added", null, 2],
      ["changed", 2, 3],
      ["changed", 3, 4],
    ],
  );
  assert.deepEqual(
    compare(b, a).map((c) => [c.kind, c.oldLine, c.newLine]),
    [
      ["removed", 2, null],
      ["changed", 3, 2],
      ["changed", 4, 3],
    ],
  );
});

test("identical repeated lines stay aligned and moves are visible", () => {
  assert.deepEqual(compare("A\nA\nB", "A\nB"), [
    { kind: "removed", before: "A", after: "", oldLine: 2, newLine: null },
  ]);
  assert.deepEqual(compare("A\nB", "B\nA"), [
    { kind: "moved", before: "A", after: "A", oldLine: 1, newLine: 2 },
  ]);
});

test("reports a reordered unique clause once, with both original line numbers", () => {
  const a = "Inicio\n\nPlazo de pago.\nTope.\nFirma.";
  const b = "Inicio\nTope.\nFirma.\nPlazo de pago.";
  assert.deepEqual(compare(a, b), [
    {
      kind: "moved",
      before: "Plazo de pago.",
      after: "Plazo de pago.",
      oldLine: 3,
      newLine: 4,
    },
  ]);
  assert.deepEqual(compare(b, a), [
    {
      kind: "moved",
      before: "Plazo de pago.",
      after: "Plazo de pago.",
      oldLine: 4,
      newLine: 3,
    },
  ]);
  assert.deepEqual(
    compare("A\nB", "Nueva\nA\nB").map((c) => c.kind),
    ["added"],
  );
});

test("repeated, edited or ambiguous lines do not count as known moves", () => {
  for (const [a, b] of [
    ["R\nA\nB\nR", "A\nB\nR\nR"],
    ["R\nA\nB", "A\nB\nR\nR"],
    ["R\nA\nB", "A\nB\nr"],
    ["Tope 5.000.000\nA\nB", "A\nB\nTope 3.000.000"],
  ]) {
    const changes = compare(a, b);
    assert.ok(changes.length > 0);
    assert.ok(changes.every((c) => c.kind !== "moved"));
  }
});

test("localized amounts, percentages, accents, case and punctuation stay exact", () => {
  const old = "Límite de $5.000.000 y 10,25 % en 5 días.";
  const updated = "Límite de $3.000.000 y 9,5 % en 7 días.";
  const result = highlight(old, updated);
  assert.deepEqual(marked(result.before), ["5.000.000", "10,25", "5"]);
  assert.deepEqual(marked(result.after), ["3.000.000", "9,5", "7"]);
  assert.deepEqual(marked(highlight("si", "Sí").after), ["Sí"]);
  assert.deepEqual(marked(highlight("A, B", "A; B").after), [";"]);
  assert.deepEqual(
    marked(highlight("Refunds allowed.", "Refunds not allowed.").after),
    ["not "],
  );
  assert.equal(compare("APROBADO.", "Aprobado.").length, 1);
  assert.equal(compare("A B", "A  B").length, 1);
});

test("segments reassemble to original plain text, even for empty or adversarial inputs", () => {
  for (const [a, b] of [
    ["", ""],
    ["", "Regla"],
    ["A\tB.", ""],
    ["A\tB.", "A  B."],
    ["<b>✅ 123</b>", "<b>❌ 456</b>"],
    ["👩🏽‍💻", "👩🏽‍💻"],
    ["A-".repeat(12_000), "B+".repeat(12_000)],
  ]) {
    const result = highlight(a, b);
    assert.equal(join(result.before), a);
    assert.equal(join(result.after), b);
    if (a === b) assert.deepEqual(marked(result.before), []);
    else
      assert.ok(
        [...result.before, ...result.after].some((part) => part.marked),
      );
  }
});

test("per-document limits are inclusive and overflows are rejected, never truncated", () => {
  const text = "é".repeat(MAX_CHARS);
  const lines = Array(MAX_LINES).fill("A").join("\n");
  assert.deepEqual(compare(text, text), []);
  assert.deepEqual(compare(lines, lines), []);
  assert.throws(() => compare(text + "!", ""), RangeError);
  assert.throws(() => compare("", lines + "\nA"), RangeError);
  assert.throws(() => highlight("", text + "!"), RangeError);
});

test("distant edits in one long paragraph leave unchanged text unmarked", () => {
  const common = " el informe saldrá en un plazo de 48 horas. ".repeat(150);
  const result = highlight("Hoy" + common + "10%", "Mañana" + common + "15%");
  assert.deepEqual(marked(result.before), ["Hoy", "10"]);
  assert.deepEqual(marked(result.after), ["Mañana", "15"]);
});
