import axe from "axe-core";

const WCAG_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag2aaa",
  "wcag21a",
  "wcag21aa",
  "wcag21aaa",
  "wcag22aa",
  "wcag22aaa",
];

export async function expectNoAxeViolations(context: Element | Document = document.body) {
  const results = await axe.run(context, {
    runOnly: { type: "tag", values: WCAG_TAGS },
  });
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}
