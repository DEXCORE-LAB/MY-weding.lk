import { useSearchParams } from 'react-router'
import { parseTaskFilter, type TaskFilter } from '../constants/taskStatus'

// The chosen chip lives in the URL (?filter=in-progress); "All" leaves it out
export function useTaskFilter() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = parseTaskFilter(searchParams.get('filter'))

  const setFilter = (next: TaskFilter) => {
    if (next === filter) return
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current)
        if (next === 'all') params.delete('filter')
        else params.set('filter', next)
        return params
      },
      { preventScrollReset: true },
    )
  }

  return { filter, setFilter }
}
