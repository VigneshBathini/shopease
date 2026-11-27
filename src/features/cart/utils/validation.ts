import { Product } from '../../products/types';
export const minimumQuantity=(p:Product)=>Math.max(1,Math.floor(p.minimumOrderQuantity ?? 1));
export function validateQuantity(p:Product, quantity:number):string|null {
 const min=minimumQuantity(p);
 if (p.stock<min) return `Only ${p.stock} available; the minimum order is ${min}.`;
 if (quantity<min) return `Minimum order quantity is ${min}.`;
 if (quantity>p.stock) return `Only ${p.stock} available in stock.`;
 return null;
}
export const discountedPrice=(p:Product)=>p.price*(1-Math.max(0,p.discountPercentage||0)/100);
