/** Zero-based page numbers to show: the first, the last, the current one and its neighbours; null marks a gap. */
export function pageNumbers(current: number, last: number): (number | null)[] {
  const keep = [...new Set([0, current - 1, current, current + 1, last])].filter((n) => n >= 0 && n <= last).sort((a, b) => a - b);
  return keep.flatMap((n, i) => {
    const gap = n - (keep[i - 1] ?? -1);
    // A gap of exactly one page is printed as that page: "…" would take the same room and hide it.
    return gap === 1 ? [n] : gap === 2 ? [n - 1, n] : [null, n];
  });
}
