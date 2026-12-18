export interface PagedResult<T> {
  totalCount: number;
  offset: number;
  limit: number;
  data: T[];
}

export interface ObjectWithUniqueId {
  id: number;
}

export type SortDirection = "asc" | "desc" | undefined;

export interface TableSort {
  direction: SortDirection;
  field: string;
}
