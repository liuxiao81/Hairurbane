import { PRODUCTS, COLLECTIONS } from './hair/products';

export interface CheckoutCatalogEntry {
  productId: string;
  slug: string;
  name: string;
  currency: string;
  unitAmount: number;
  image: string;
}

// HAIR URBANE sells through quotations and custom orders. Online checkout is
// disabled, so no retail-priced checkout SKUs are exposed to the commerce
// worker; the cart/order infrastructure stays ready for future expansion.
export const CHECKOUT_CATALOG: Record<string, CheckoutCatalogEntry> = {};

export interface CommerceProduct {
  productId: string;
  retailSku?: string;
  slug: string;
  name: string;
  channel: 'quote';
  retail?: { price: { amount: number; currency: string } };
  dimensions?: Record<string, string>;
  capacity?: Record<string, string>;
  includedAccessories?: string[];
  compatibleEquipment?: string[];
  verification?: { status: string };
  inventory: { tracked: boolean };
  image: string;
}

export const commerceProducts: CommerceProduct[] = PRODUCTS.map((product) => ({
  productId: product.slug,
  slug: product.slug,
  name: product.name,
  channel: 'quote' as const,
  inventory: { tracked: false },
  image: `/images/products/${product.slug}/1.webp`,
}));

export const COMMERCE_COLLECTIONS = COLLECTIONS.map((collection) => collection.name);
