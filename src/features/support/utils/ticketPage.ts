// ?page is 1-based in the URL, 0-based for the API; bad values mean page 1
export function parseTicketPage(params: URLSearchParams) {
  const raw = params.get('page')
  const page = raw !== null && /^\d{1,6}$/.test(raw) ? Number(raw) : 1
  return page >= 1 ? page - 1 : 0
}

// Page 1 is left out
export function ticketPageQuery(page: number) {
  return page > 0 ? `?page=${page + 1}` : ''
}
