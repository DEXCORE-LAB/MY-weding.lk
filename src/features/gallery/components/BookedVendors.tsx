import type { GalleryVendor } from '../types/gallery'

type BookedVendorsProps = {
  vendors: GalleryVendor[]
}

// TODO(M4): link each name to the vendor profile once the gallery API gives real vendor ids
export default function BookedVendors({ vendors }: BookedVendorsProps) {
  return (
    <ul className="divide-y divide-line-subtle">
      {vendors.map((vendor) => (
        <li key={vendor.id} className="py-3 wrap-break-word first:pt-0 last:pb-0">
          <p className="text-body font-semibold text-fg">{vendor.businessName}</p>
          <p className="text-small text-fg-secondary">{vendor.categoryName}</p>
        </li>
      ))}
    </ul>
  )
}
