import { api } from '../../core/api/client';
import { Product, ProductsResponse } from './types';
export async function getProducts({ pageParam=0, category='', query='' }: { pageParam?:number; category?:string; query?:string }):Promise<ProductsResponse> {
 const skip=pageParam;
 const path=query ? `/products/search?q=${encodeURIComponent(query)}&limit=10&skip=${skip}` : category ? `/products/category/${encodeURIComponent(category)}?limit=10&skip=${skip}` : `/products?limit=10&skip=${skip}`;
 const {data}=await api.get<ProductsResponse>(path); return data;
}
export async function getCategories():Promise<string[]> { const {data}=await api.get<string[]>('/products/category-list'); return data; }
export async function getProduct(id:number):Promise<Product> { const {data}=await api.get<Product>(`/products/${id}`); return data; }
