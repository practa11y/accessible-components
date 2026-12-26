/**
 * Collects printable keystrokes into a short-lived buffer for menu typeahead.
 */
export function createTypeahead(timeoutMs = 500) {
  let buffer = "";
  let timer: number | undefined;

  return {
    push(key: string): string {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
      buffer += key.toLowerCase();
      timer = window.setTimeout(() => {
        buffer = "";
      }, timeoutMs);
      return buffer;
    },
    reset() {
      buffer = "";
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
    },
  };
}

/**
 * Finds the next item whose label starts with the typeahead buffer.
 */
export function matchTypeahead<T>(
  items: T[],
  query: string,
  getLabel: (item: T) => string,
  startIndex = 0,
): number {
  if (!query) {
    return -1;
  }
  const ordered = [...items.slice(startIndex), ...items.slice(0, startIndex)];
  const match = ordered.find((item) => getLabel(item).toLowerCase().startsWith(query));
  return match ? items.indexOf(match) : -1;
}
