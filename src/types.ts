export interface Review {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  thumbnail: string;
  images: string[];
  reviews?: Review[];
}

export interface ProductsResponse {
  products: Product[];
  total: number;
}

export interface Category {
  slug: string;
  name: string;
}

export interface LayoutContext {
  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
}
