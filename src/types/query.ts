export interface PagedQuery {
  offset?: number;
  limit?: number;
}

export interface FilterQuery {
  filter?: string;
}

export interface PagedFilterQuery extends PagedQuery, FilterQuery {}
