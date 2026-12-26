/**
 * Issue #332: pure cursor-pagination helpers shared by every paginated
 * TanStack Query hook and exercised directly in `frontend/test/pagination.test.ts`.
 */

export const DEFAULT_LIST_PAGE_LIMIT = 50;

export interface PaginatedListOptions {
  limit?: number;
  /** Set `0` to disable background first-page polling (used on booking lists). */
  pollIntervalMs?: number;
}

export interface PaginatedPage<T> {
  items: T[];
  nextCursor: string | null;
}

/** Builds a list endpoint URL with optional `limit` and `cursor` parameters. */
export function buildPaginatedPath(
  basePath: string,
  options: { limit?: number; cursor?: string | null } = {},
): string {
  const params = new URLSearchParams();
  if (options.limit !== undefined) {
    params.set("limit", String(options.limit));
  }
  if (options.cursor) {
    params.set("cursor", options.cursor);
  }
  const query = params.toString();
  if (!query) return basePath;
  return `${basePath}${basePath.includes("?") ? "&" : "?"}${query}`;
}

/** Flattens loaded pages in order while deduplicating by stable item id.
 * Deduplication guarantees that if a first-page poll sees a newly inserted
 * row that pushed an older row down into page 2, that row is still rendered
 * exactly once. */
export function mergePaginatedPages<T>(
  pages: readonly PaginatedPage<T>[] | undefined,
  getId: (item: T) => string,
): T[] {
  if (!pages || pages.length === 0) return [];
  const seen = new Set<string>();
  const merged: T[] = [];
  for (const page of pages) {
    for (const item of page.items) {
      const id = getId(item);
      if (seen.has(id)) continue;
      seen.add(id);
      merged.push(item);
    }
  }
  return merged;
}

/** Replaces ONLY the first page with a freshly polled page, preserving every
 * subsequent page the user already loaded via "Load more". */
export function replaceFirstPage<T, P extends PaginatedPage<T>>(
  pages: readonly P[],
  freshFirstPage: P,
): P[] {
  if (pages.length <= 1) {
    return [freshFirstPage];
  }
  return [freshFirstPage, ...pages.slice(1)];
}
