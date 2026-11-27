export type PanelStatus = 'loading' | 'error' | 'empty' | 'ready';

type QueryState = { isPending: boolean; isError: boolean };

/** Combines one or more queries into the single status a panel renders (FR-016). */
export function toPanelStatus(queries: QueryState[], isEmpty: boolean): PanelStatus {
  if (queries.some((query) => query.isError)) return 'error';
  if (queries.some((query) => query.isPending)) return 'loading';
  return isEmpty ? 'empty' : 'ready';
}
