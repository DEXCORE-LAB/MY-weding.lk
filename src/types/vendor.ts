export type VendorCategoryType =
  | "All Vendors"
  | "Hotels / Wedding Venues"
  | "Photographers / Videographers"
  | "Catering Services"
  | "Bridal Dress Providers"
  | "Salons / Beauty Services"
  | "Florists & Decorators"
  | "Wedding Cake Providers"
  | "DJs / Bands"
  | "Jewellery Providers"
  | "Dancing Teams"
  | "Wedding Planners";

export interface VendorPackage {
  id: string;
  name: string;
  price: string;
  description: string;
  features: string[];
  popular?: boolean;
}

export interface VendorReview {
  id: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  categorySlug: string;
  location: string;
  description: string;
  rating: number;
  reviewCount: number;
  successfulOrders: number;
  startingPrice: string;
  priceRaw: number;
  priceUnit?: string; // e.g. "/ guest"
  imageUrl: string;
  galleryImages?: string[];
  isVerified: boolean;
  featured?: boolean;
  about?: string;
  packages?: VendorPackage[];
  reviews?: VendorReview[];
  amenities?: string[];
  phone?: string;
  email?: string;
  website?: string;
  responseTime?: string;
}

export interface CategoryGroup {
  id: string;
  name: string;
  slug: string;
  totalVendors: number;
  vendors: Vendor[];
}
