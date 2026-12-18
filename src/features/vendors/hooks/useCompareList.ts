import { useSyncExternalStore } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { COMPARE_LIMIT } from '../constants/packageLimits'
import { readCompareList, subscribeCompareList, writeCompareList } from '../utils/compareListStore'

export type AddResult = 'added' | 'full' | 'other-category'

const NO_IDS: number[] = []

// The current user's compare list (guests have their own)
export function useCompareList() {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const stored = useSyncExternalStore(subscribeCompareList, readCompareList)
  // A list saved by someone else counts as empty, so private ids never leak
  const list = stored && stored.userId === userId ? stored : null
  const ids = list?.ids ?? NO_IDS

  const has = (id: number) => ids.includes(id)

  const add = (id: number, categoryCode: string): AddResult => {
    if (has(id)) return 'added'
    if (list && list.categoryCode !== categoryCode) return 'other-category'
    if (ids.length >= COMPARE_LIMIT) return 'full'
    writeCompareList({ userId, categoryCode, ids: [...ids, id] })
    return 'added'
  }

  // Ids not in the list are ignored (e.g. from a hand-made compare URL)
  const removeIds = (toRemove: readonly number[]) => {
    if (!list || !toRemove.some(has)) return
    writeCompareList({ ...list, ids: ids.filter((id) => !toRemove.includes(id)) })
  }

  const clear = () => writeCompareList(null)

  const startNew = (id: number, categoryCode: string) =>
    writeCompareList({ userId, categoryCode, ids: [id] })

  return { ids, categoryCode: list?.categoryCode ?? null, has, add, removeIds, clear, startNew }
}
