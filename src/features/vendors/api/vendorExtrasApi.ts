import type { PageResponse } from '../../../types/page'
import type { PortfolioItem, VendorReview } from '../types/vendor'

// SAMPLE DATA ONLY: the same for every vendor, nothing here is real

const samplePortfolio: PortfolioItem[] = [
  { id: 1, title: 'Sample photo 1', imageUrl: null },
  { id: 2, title: 'Sample photo 2', imageUrl: null },
  { id: 3, title: 'Sample photo 3', imageUrl: null },
  { id: 4, title: 'Sample photo 4', imageUrl: null },
  { id: 5, title: 'Sample photo 5', imageUrl: null },
  { id: 6, title: 'Sample photo 6', imageUrl: null },
]

const sampleReviews: VendorReview[] = [
  {
    id: 1,
    authorName: 'Sample Couple A',
    rating: 5,
    title: 'Sample review: everything on time',
    body: 'This is a made-up review that shows how real reviews will look. The team arrived early and the day went smoothly.',
    createdAt: '2026-10-12T09:30:00Z',
  },
  {
    id: 2,
    authorName: 'Sample Couple B',
    rating: 4,
    title: 'Sample review: good value',
    body: 'Another made-up review for the layout. Friendly service and fair prices, with one small delay during setup.',
    createdAt: '2026-09-03T14:00:00Z',
  },
  {
    id: 3,
    authorName: 'Sample Couple C',
    rating: 5,
    title: 'Sample review: would book again',
    body: 'A third made-up review. Clear communication before the wedding and helpful on the day.',
    createdAt: '2026-07-21T11:15:00Z',
  },
]

// TODO(M2): swap for the real portfolio API in Sprint 2 (same return shape)
export async function getVendorPortfolio(vendorId: number): Promise<PortfolioItem[]> {
  void vendorId // the sample data is the same for every vendor
  return samplePortfolio
}

// TODO(M2): swap for the forum reviews API (Member 5) in Sprint 2; page is 0-based
export async function getVendorReviews(
  vendorId: number,
  page = 0,
  size = 10,
): Promise<PageResponse<VendorReview>> {
  void vendorId // the sample data is the same for every vendor
  const content = sampleReviews.slice(page * size, (page + 1) * size)
  const totalPages = Math.ceil(sampleReviews.length / size)
  return {
    content,
    page,
    size,
    totalElements: sampleReviews.length,
    totalPages,
    last: page >= totalPages - 1,
  }
}
