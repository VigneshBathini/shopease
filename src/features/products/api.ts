import { api } from '../../core/api/client';
import { Product, ProductsResponse } from './types';

export type ProductSortField = 'price' | 'rating' | 'title';
export type ProductSortOrder = 'asc' | 'desc';

type ProductRequest = {
  pageParam?: number;
  category?: string;
  query?: string;
  sortBy?: ProductSortField;
  order?: ProductSortOrder;
};

export async function getProducts({ pageParam = 0, category = '', query = '', sortBy, order }: ProductRequest): Promise<ProductsResponse> {
  const params = new URLSearchParams({ limit: '10', skip: String(pageParam) });
  if (sortBy) params.set('sortBy', sortBy);
  if (order) params.set('order', order);

  // The API has separate search and category routes. Fetch the selected category
  // before applying text search so the combined filters do not silently ignore one.
  if (category && query) {
    const categoryParams = new URLSearchParams({ limit: '0' });
    if (sortBy) categoryParams.set('sortBy', sortBy);
    if (order) categoryParams.set('order', order);
    const { data } = await api.get<ProductsResponse>(`/products/category/${encodeURIComponent(category)}?${categoryParams}`);
    const products = data.products.filter((product) => product.title.toLowerCase().includes(query.toLowerCase()));
    return { products, total: products.length, skip: 0, limit: products.length };
  }

  const path = query
    ? `/products/search?q=${encodeURIComponent(query)}&${params}`
    : category
      ? `/products/category/${encodeURIComponent(category)}?${params}`
      : `/products?${params}`;
  const { data } = await api.get<ProductsResponse>(path);
  return data;
}

export async function getCategories(): Promise<string[]> {
  const { data } = await api.get<string[]>('/products/category-list');
  return data;
}

export async function getProduct(id: number): Promise<Product> {
  const { data } = await api.get<Product>(`/products/${id}`);
  return data;
}
