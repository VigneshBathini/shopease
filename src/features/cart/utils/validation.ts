import { Product } from '../../products/types';

export const minimumQuantity = (product: Product) => (
  Math.max(1, Math.floor(product.minimumOrderQuantity ?? 1))
);

export function validateQuantity(product: Product, quantity: number): string | null {
  const minimum = minimumQuantity(product);

  if (product.stock < minimum) {
    return `Only ${product.stock} available; the minimum order is ${minimum}.`;
  }
  if (quantity < minimum) {
    return `Minimum order quantity is ${minimum}.`;
  }
  if (quantity > product.stock) {
    return `Only ${product.stock} available in stock.`;
  }

  return null;
}

export const discountedPrice = (product: Product) => (
  product.price * (1 - Math.max(0, product.discountPercentage || 0) / 100)
);
