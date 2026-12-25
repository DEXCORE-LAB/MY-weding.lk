import { api } from '../../../lib/axios'
import type { PortfolioPhoto } from '../types/vendor'

// Vendor's own portfolio (SMW-122). The list comes from getVendorPortfolio in vendorsApi.

// photo: the JPEG from preparePhoto, never the original file (it can hold the GPS location).
// 201 with the new photo; 400 fieldErrors[caption], file errors (no code) or PORTFOLIO_LIMIT_REACHED;
// 403 VENDOR_NOT_APPROVED
export async function uploadPortfolioPhoto(photo: Blob, caption: string) {
  const form = new FormData()
  form.append('file', photo, 'portfolio.jpg')
  // Blank = no caption, so no part at all
  if (caption) form.append('caption', caption)

  const { data } = await api.post<PortfolioPhoto>('/vendor/portfolio', form, {
    // Our instance defaults to JSON; with this, the browser adds the boundary itself
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

// 404 when the photo is gone or belongs to another vendor
export async function deletePortfolioPhoto(id: number) {
  await api.delete(`/vendor/portfolio/${id}`)
}
