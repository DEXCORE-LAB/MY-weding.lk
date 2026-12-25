import { api } from '../../../lib/axios'

// Vendor's own portfolio (SMW-122). The list comes from getVendorPortfolio in vendorsApi.
// 404 when the photo is gone or belongs to another vendor
export async function deletePortfolioPhoto(id: number) {
  await api.delete(`/vendor/portfolio/${id}`)
}
