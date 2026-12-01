import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  getCategories,
  getProduct,
  getProducts,
  ProductSortField,
  ProductSortOrder,
} from '../api';

export function useProducts(
  query: string,
  category: string,
  sortBy?: ProductSortField,
  order?: ProductSortOrder,
) {
  return useInfiniteQuery({
    queryKey: ['products', query, category, sortBy, order],
    queryFn: ({ pageParam }) => getProducts({ pageParam, query, category, sortBy, order }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (
      lastPage.skip + lastPage.limit < lastPage.total
        ? lastPage.skip + lastPage.limit
        : undefined
    ),
  });
}

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: getCategories, staleTime: 3600000 });
}

export function useProduct(id: number) {
  return useQuery({ queryKey: ['product', id], queryFn: () => getProduct(id), enabled: id > 0 });
}
