import { FileText } from 'lucide-react'
import Button from '../../../components/ui/Button'

type ViewProofButtonProps = {
  applicationId: number
  openingId: number | null
  onOpen: (applicationId: number) => void
  label?: string
}

// The page owns useOpenProof, so its PDFs are freed when the admin leaves
export default function ViewProofButton({
  applicationId,
  openingId,
  onOpen,
  label = 'View PDF',
}: ViewProofButtonProps) {
  return (
    <Button
      variant="outline"
      leftIcon={<FileText />}
      isLoading={openingId === applicationId}
      disabled={openingId !== null && openingId !== applicationId}
      onClick={() => onOpen(applicationId)}
    >
      {label}
      <span className="sr-only"> (opens in a new tab)</span>
    </Button>
  )
}
