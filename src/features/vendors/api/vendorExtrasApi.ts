import type { PortfolioItem } from '../types/vendor'

// SAMPLE DATA ONLY: the same for every vendor, nothing here is real

const samplePortfolio: PortfolioItem[] = [
  { id: 1, title: 'Sample photo 1', imageUrl: null },
  { id: 2, title: 'Sample photo 2', imageUrl: null },
  { id: 3, title: 'Sample photo 3', imageUrl: null },
  { id: 4, title: 'Sample photo 4', imageUrl: null },
  { id: 5, title: 'Sample photo 5', imageUrl: null },
  { id: 6, title: 'Sample photo 6', imageUrl: null },
]

// TODO(M2): swap for the real portfolio API in Sprint 2 (same return shape)
export async function getVendorPortfolio(vendorId: number): Promise<PortfolioItem[]> {
  void vendorId // the sample data is the same for every vendor
  return samplePortfolio
}
