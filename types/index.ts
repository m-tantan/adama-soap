export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  images: string[];
  description: string;
  ribbon?: 'Best Seller' | 'New' | 'Sale' | 'Special Offer';
  inStock: boolean;
  ingredients?: string[];
  availableFrom?: string;
  /** Net weight of soap in grams; used for the price per kg (Grundpreis). */
  weightGrams: number;
  /**
   * Set for mixed sets (e.g. soap + tray): shown instead of the plain net weight,
   * and no price per kg is shown because part of the price is not soap.
   */
  contents?: { de: string; en: string };
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  platform: string;
  href: string;
  icon: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
}
