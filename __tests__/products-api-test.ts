import { api } from '../src/core/api/client';
import { getProducts } from '../src/features/products/api';

jest.mock('../src/core/api/client', () => ({ api: { get: jest.fn() } }));

describe('product API pagination and filters', () => {
  beforeEach(() => jest.clearAllMocks());

  test('asks the API to sort the full result set before requesting a page', async () => {
    (api.get as jest.Mock).mockResolvedValue({ data: { products: [], total: 25, skip: 10, limit: 10 } });

    await getProducts({ pageParam: 10, sortBy: 'price', order: 'asc' });

    expect(api.get).toHaveBeenCalledWith('/products?limit=10&skip=10&sortBy=price&order=asc');
  });

  test('applies both category and text search instead of dropping either filter', async () => {
    (api.get as jest.Mock).mockResolvedValue({ data: { products: [
      { id: 1, title: 'Blue phone' },
      { id: 2, title: 'Blue case' },
      { id: 3, title: 'Red phone' },
    ], total: 3, skip: 0, limit: 3 } });

    const result = await getProducts({ category: 'mobile-accessories', query: 'phone', sortBy: 'title', order: 'asc' });

    expect(api.get).toHaveBeenCalledWith('/products/category/mobile-accessories?limit=0&sortBy=title&order=asc');
    expect(result.products.map((product) => product.title)).toEqual(['Blue phone', 'Red phone']);
    expect(result.total).toBe(2);
  });

  test('keeps search pagination and sorting on the search endpoint', async () => {
    (api.get as jest.Mock).mockResolvedValue({ data: { products: [], total: 21, skip: 10, limit: 10 } });

    await getProducts({ query: 'blue phone', pageParam: 10, sortBy: 'rating', order: 'desc' });

    expect(api.get).toHaveBeenCalledWith('/products/search?q=blue%20phone&limit=10&skip=10&sortBy=rating&order=desc');
  });
});
