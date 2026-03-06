export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export const defaultPaginationMeta: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
}
