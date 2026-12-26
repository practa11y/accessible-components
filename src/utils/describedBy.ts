/**
 * Joins described-by ids in a deterministic order, skipping empty values.
 * Hint ids must come before error ids so assistive technology reads help
 * text first, then the error (WCAG 3.3.1 / 3.3.2).
 */
export function describedBy(...ids: Array<string | undefined | false | null>): string | undefined {
  const value = ids.filter((id): id is string => Boolean(id)).join(" ");
  return value.length > 0 ? value : undefined;
}
