export interface ShippingRates {
  zones?: unknown[];
}

export interface ShippingQuoteInput {
  countryCode: string;
  weightKg: number;
  subtotalCents: number;
  rates: ShippingRates;
}

export interface ShippingQuote {
  available: boolean;
  quoteRequired: boolean;
  amountCents: number | null;
  currency: string;
  zone: string;
  minDays: number;
  maxDays: number;
  reason: string;
}

export function cartShippingWeightKg(_items: Array<{ sku: string; quantity: number }>): number | null {
  return 0;
}

export function parseShippingRates(raw?: string | null): ShippingRates {
  if (!raw) return { zones: [] };
  try {
    const parsed = JSON.parse(raw) as ShippingRates;
    return parsed && typeof parsed === 'object' ? parsed : { zones: [] };
  } catch {
    return { zones: [] };
  }
}

export function quoteShipping(_input: ShippingQuoteInput): ShippingQuote {
  return {
    available: false,
    quoteRequired: true,
    amountCents: null,
    currency: 'USD',
    zone: 'manual',
    minDays: 0,
    maxDays: 0,
    reason: 'HAIR URBANE hair systems are quoted individually, including shipping and customization.',
  };
}
