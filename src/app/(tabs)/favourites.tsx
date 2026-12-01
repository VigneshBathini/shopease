import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ProductCard } from '../../features/products/components/ProductCard';
import { ProductCardSkeleton } from '../../features/products/components/ProductCardSkeleton';
import { useFavouriteStore } from '../../features/favourites/store';
import { useCartStore } from '../../features/cart/store';
import { SearchBar, EmptyState, AlertDialog, ListLoadingFooter } from '../../shared/components/ui';
import { colors } from '../../core/theme';

const skeletonItems = [0, 1, 2, 3, 4, 5];

export default function FavouritesScreen() {
  const saved = useFavouriteStore((state) => state.items);
  const remove = useFavouriteStore((state) => state.remove);
  const addCart = useCartStore((state) => state.add);
  const hydrated = useFavouriteStore((state) => state.hydrated);
  const [dialog, setDialog] = useState<{ title: string; message: string; variant: 'success' | 'error' } | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(0);
  const [visible, setVisible] = useState(10);
  const sorts = ['Recent', 'Price low', 'Price high', 'Rating'];
  const data = useMemo(() => {
    const filtered = saved.filter((product) => product.title.toLowerCase().includes(query.toLowerCase()));
    if (sort === 1) filtered.sort((a, b) => a.price - b.price);
    if (sort === 2) filtered.sort((a, b) => b.price - a.price);
    if (sort === 3) filtered.sort((a, b) => b.rating - a.rating);
    return filtered.slice(0, visible);
  }, [saved, query, sort, visible]);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <View>
          <Text style={s.kicker}>THE GOOD STUFF</Text>
          <Text style={s.title}>
            Saved <Text style={s.count}>{hydrated ? `(${saved.length})` : ''}</Text>
          </Text>
        </View>
      </View>
      <View style={s.search}>
        <SearchBar
          value={query}
          onChange={(value) => {
            setQuery(value);
            setVisible(10);
          }}
          placeholder="Search saved items"
        />
      </View>
      <View style={s.sub}>
        <Text style={s.subTitle}>Your favourites</Text>
        <Text
          onPress={() => {
            setSort((sort + 1) % sorts.length);
            setVisible(10);
          }}
          style={s.sort}
        >
          Sort: {sorts[sort]}
        </Text>
      </View>

      {!hydrated ? (
        <FlatList
          data={skeletonItems}
          numColumns={2}
          keyExtractor={(item) => `saved-skeleton-${item}`}
          contentContainerStyle={s.grid}
          columnWrapperStyle={s.columns}
          renderItem={() => <ProductCardSkeleton />}
          showsVerticalScrollIndicator={false}
        />
      ) : saved.length === 0 ? (
        <EmptyState title="No favourites yet" body="Tap the heart on a product to save it for later." icon="heart-outline" />
      ) : data.length === 0 ? (
        <EmptyState title="No matches" body="Try a different search term." icon="search-outline" />
      ) : (
        <FlatList
          data={data}
          numColumns={2}
          keyExtractor={(product) => String(product.id)}
          contentContainerStyle={s.grid}
          columnWrapperStyle={s.columns}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() => router.push(`/product/${item.id}`)}
              favourite
              onFavourite={() => remove(item.id)}
              onAddToCart={() => {
                const error = addCart(item);
                setDialog(error
                  ? { title: 'Unable to add item', message: error, variant: 'error' }
                  : { title: 'Added to cart', message: item.title, variant: 'success' });
              }}
            />
          )}
          onEndReached={() => setVisible((count) => Math.min(count + 10, saved.length))}
          onEndReachedThreshold={0.4}
          ListFooterComponent={visible < saved.length
            ? <ListLoadingFooter label="Loading more saved items..." />
            : undefined}
        />
      )}

      {hydrated && (
        <View style={s.footerAction}>
          <Text style={s.footerCount}>
            {saved.length} item{saved.length === 1 ? '' : 's'} saved
          </Text>
        </View>
      )}
      <AlertDialog
        visible={dialog !== null}
        title={dialog?.title ?? ''}
        message={dialog?.message ?? ''}
        variant={dialog?.variant ?? 'success'}
        onClose={() => setDialog(null)}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  kicker: { fontSize: 9, fontWeight: '800', letterSpacing: 1.5, color: colors.purple },
  title: { fontSize: 28, fontWeight: '900', color: colors.ink, marginTop: 4 },
  count: { fontSize: 16, color: colors.muted },
  search: { paddingHorizontal: 20, marginBottom: 18 },
  sub: { paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  subTitle: { fontSize: 16, fontWeight: '800', color: colors.ink },
  sort: { color: colors.purple, fontWeight: '700', fontSize: 12, backgroundColor: colors.pale, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 10 },
  grid: { paddingHorizontal: 16, paddingBottom: 12 },
  columns: { gap: 12 },
  footerAction: { paddingHorizontal: 20, paddingBottom: 6 },
  footerCount: { textAlign: 'center', fontSize: 11, color: colors.muted },
});
