import { useState } from 'react'
import { Check, Plus, Scale } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { notify } from '../../../lib/notify'
import { COMPARE_LIMIT } from '../constants/packageLimits'
import { useCategories } from '../hooks/useCategories'
import { useCompareList } from '../hooks/useCompareList'

type AddToCompareButtonProps = {
  packageId: number
  packageName: string
  categoryCode: string
}

// Toggles a package in the compare list; one category per list (LP's rule)
export default function AddToCompareButton({
  packageId,
  packageName,
  categoryCode,
}: AddToCompareButtonProps) {
  const compareList = useCompareList()
  const categories = useCategories()
  const [askNewList, setAskNewList] = useState(false)
  const added = compareList.has(packageId)

  const categoryName = (code: string | null) =>
    categories.data?.find((c) => c.code === code)?.name ?? 'another category'

  const toggle = () => {
    if (added) {
      compareList.removeIds([packageId])
      return
    }
    const result = compareList.add(packageId, categoryCode)
    if (result === 'other-category') setAskNewList(true)
    if (result === 'full') {
      notify.info(`You can compare up to ${COMPARE_LIMIT} packages. Remove one first.`)
    }
  }

  return (
    <>
      <Button
        variant={added ? 'secondary' : 'outline'}
        leftIcon={added ? <Check /> : <Plus />}
        onClick={toggle}
        className="self-start"
      >
        {added ? 'Added' : 'Add to compare'}
        <span className="sr-only">
          {added ? `, remove "${packageName}" from compare` : ` "${packageName}"`}
        </span>
      </Button>

      <ConfirmModal
        open={askNewList}
        onClose={() => setAskNewList(false)}
        title="Start a new comparison?"
        message={`Your list has ${categoryName(compareList.categoryCode)} packages. You can only compare packages from one category. Clear the list and start a new one with "${packageName}"?`}
        confirmLabel="Start new list"
        icon={Scale}
        onConfirm={() => compareList.startNew(packageId, categoryCode)}
      />
    </>
  )
}
