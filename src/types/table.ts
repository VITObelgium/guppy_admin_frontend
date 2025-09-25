export interface PagedResult<T> {
  totalCount: number;
  offset: number;
  limit: number;
  data: T[];
}

export interface ObjectWithUniqueId {
  id: number;
}
