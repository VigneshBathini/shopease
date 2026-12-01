import React, { useEffect, useState } from 'react';
import { FlatList, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { Easing, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { runOnJS } from 'react-native-worklets';
import { useCategories, useProducts } from '../../features/products/hooks/useProducts';
import { ProductSortField, ProductSortOrder } from '../../features/products/api';
import { ProductCard } from '../../features/products/components/ProductCard';
import { ProductCardSkeleton } from '../../features/products/components/ProductCardSkeleton';
import { Button, EmptyState, ListLoadingFooter, SearchBar } from '../../shared/components/ui';
import { useFavouriteStore } from '../../features/favourites/store';
import { useChromeStore } from '../../shared/store/chrome';
import { colors } from '../../core/theme';

const sortOptions: { label: string; sortBy?: ProductSortField; order?: ProductSortOrder }[] = [
  { label: 'Featured' },
  { label: 'Price low', sortBy: 'price', order: 'asc' },
  { label: 'Price high', sortBy: 'price', order: 'desc' },
  { label: 'Rating', sortBy: 'rating', order: 'desc' },
  { label: 'Title A-Z', sortBy: 'title', order: 'asc' },
];
const loadingCards = [0, 1, 2, 3, 4, 5];

export default function ProductsScreen() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sortIndex, setSortIndex] = useState(0);
  const lastScrollOffset = useSharedValue(0);
  const hasReceivedScroll = useSharedValue(false);
  const scrollDirection = useSharedValue(0);
  const scrollMovement = useSharedValue(0);
  const filtersHidden = useSharedValue(false);
  const filtersHeight = useSharedValue(0);
  const setTabBarHidden = useChromeStore((state) => state.setTabBarHidden);
  const { data: categories = [] } = useCategories();
  const selectedSort = sortOptions[sortIndex];
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } = useProducts(query, category, selectedSort.sortBy, selectedSort.order);
  const toggle = useFavouriteStore((state) => state.toggle);
  const favourites = useFavouriteStore((state) => state.items);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useFocusEffect(React.useCallback(() => {
    // Reanimated shared values are intentionally mutable across focus transitions.
    // eslint-disable-next-line react-hooks/immutability
    filtersHidden.value = false;
    // eslint-disable-next-line react-hooks/immutability
    lastScrollOffset.value = 0;
    // Ignore the list's initial/restored offset so filters stay visible on entry.
    // eslint-disable-next-line react-hooks/immutability
    hasReceivedScroll.value = false;
    // eslint-disable-next-line react-hooks/immutability
    scrollDirection.value = 0;
    // eslint-disable-next-line react-hooks/immutability
    scrollMovement.value = 0;
    setTabBarHidden(false);
    return () => setTabBarHidden(false);
  }, [filtersHidden, hasReceivedScroll, lastScrollOffset, scrollDirection, scrollMovement, setTabBarHidden]));

  const products = data?.pages.flatMap((page) => page.products) ?? [];
  const totalProducts = data?.pages[0]?.total ?? 0;
  const errorMessage = getProductErrorMessage(error);

  const filtersAnimatedStyle = useAnimatedStyle(() => ({
    height: filtersHeight.value > 0
      ? withTiming(filtersHidden.value ? 0 : filtersHeight.value, { duration: 240, easing: Easing.out(Easing.cubic) })
      : undefined,
    opacity: withTiming(filtersHidden.value ? 0 : 1, { duration: 180, easing: Easing.out(Easing.cubic) }),
    transform: [{ translateY: withTiming(filtersHidden.value ? -10 : 0, { duration: 240, easing: Easing.out(Easing.cubic) }) }],
  }));

  const handleProductsScroll = useAnimatedScrollHandler({
    onBeginDrag: (event) => {
      const offset = Math.max(0, event.contentOffset.y);
      // Start direction tracking from the drag itself so the first movement is
      // not consumed as an initialization event.
      // eslint-disable-next-line react-hooks/immutability
      lastScrollOffset.value = offset;
      // eslint-disable-next-line react-hooks/immutability
      hasReceivedScroll.value = true;
      // eslint-disable-next-line react-hooks/immutability
      scrollDirection.value = 0;
      // eslint-disable-next-line react-hooks/immutability
      scrollMovement.value = 0;
    },
    onScroll: (event) => {
      const offset = Math.max(0, event.contentOffset.y);
      if (!hasReceivedScroll.value) {
        // Seed direction tracking without interpreting a restored offset as a swipe.
        // eslint-disable-next-line react-hooks/immutability
        hasReceivedScroll.value = true;
        // eslint-disable-next-line react-hooks/immutability
        lastScrollOffset.value = offset;
        return;
      }

      const movement = offset - lastScrollOffset.value;
      const direction = Math.sign(movement);
      if (direction !== 0) {
        if (direction !== scrollDirection.value) {
          // Start a fresh gesture distance when the user reverses scroll direction.
          // eslint-disable-next-line react-hooks/immutability
          scrollDirection.value = direction;
          // eslint-disable-next-line react-hooks/immutability
          scrollMovement.value = movement;
        } else {
          scrollMovement.value += movement;
        }
      }

      // Reveal on the first upward movement. Downward movement has a short
      // threshold to avoid hiding the controls from small touch jitter.
      const shouldShow = offset <= 48 || direction < 0;
      const shouldHide = offset > 48 && scrollDirection.value > 0 && scrollMovement.value > 8;
      const nextHidden = shouldHide ? true : shouldShow ? false : filtersHidden.value;

      if (nextHidden !== filtersHidden.value) {
        // Reanimated shared values are intentionally mutable inside UI worklets.
        // eslint-disable-next-line react-hooks/immutability
        filtersHidden.value = nextHidden;
        runOnJS(setTabBarHidden)(nextHidden);
        scrollMovement.value = 0;
      }
      lastScrollOffset.value = offset;
    },
  });

  const onFiltersLayout = (event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height;
    if (height > 0) filtersHeight.value = height;
  };

  return <SafeAreaView style={s.safe} edges={['top']}>
    <View style={s.header}>
      <View><Text style={s.kicker}>GOOD FINDS, EVERY DAY</Text><Text style={s.title}>Discover</Text></View>
      <View style={s.logo}><Ionicons name="bag-handle" size={19} color="#fff" /></View>
    </View>
    <View style={s.search}><SearchBar value={search} onChange={setSearch} /></View>
    <Animated.View style={[s.collapsibleFilters, filtersAnimatedStyle]}>
      <View onLayout={onFiltersLayout}>
        <View style={s.catHead}><Text style={s.section}>Categories</Text><Text style={s.hint}>Explore your style</Text></View>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={['All', ...categories]}
          keyExtractor={(item) => item}
          style={s.catList}
          contentContainerStyle={s.categoryContent}
          renderItem={({ item }) => {
            const selected = category === '' ? item === 'All' : item === category;
            return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setCategory(item === 'All' ? '' : item)} style={[s.chip, selected && s.chipOn]}>
              <Text numberOfLines={1} style={[s.chipText, selected && s.chipTextOn]}>{item.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')}</Text>
            </Pressable>;
          }}
        />
        <View style={s.productsHeader}>
          <Text style={s.section}>For you <Text style={s.number}>{totalProducts}</Text></Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Sort products. Current sort: ${selectedSort.label}`} onPress={() => setSortIndex((index) => (index + 1) % sortOptions.length)} style={s.sort}>
            <Ionicons name="swap-vertical" size={14} color={colors.purple} /><Text style={s.sortText}>{selectedSort.label}</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
    {isLoading ? <Animated.FlatList
      data={loadingCards}
      numColumns={2}
      keyExtractor={(item) => `loading-${item}`}
      contentContainerStyle={s.grid}
      columnWrapperStyle={s.columns}
      renderItem={() => <ProductCardSkeleton />}
      onScroll={handleProductsScroll}
      scrollEventThrottle={16}
      accessibilityLabel="Loading products"
    /> : isError ? <View style={s.errorState}>
      <EmptyState title="Couldn't load products" body={errorMessage} icon="cloud-offline-outline" />
      <View style={s.retry}><Button label="Try again" onPress={() => void refetch()} /></View>
    </View> : products.length === 0 ? <EmptyState title="No products found" body="Try another search or category." icon="search-outline" /> : <Animated.FlatList
      data={products}
      numColumns={2}
      keyExtractor={(product) => String(product.id)}
      contentContainerStyle={s.grid}
      columnWrapperStyle={s.columns}
      renderItem={({ item }) => <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} favourite={favourites.some((saved) => saved.id === item.id)} onFavourite={() => toggle(item)} />}
      onEndReached={() => { if (hasNextPage && !isFetchingNextPage) void fetchNextPage(); }}
      onEndReachedThreshold={0.55}
      onScroll={handleProductsScroll}
      scrollEventThrottle={16}
      ListFooterComponent={isFetchingNextPage ? <ListLoadingFooter label="Loading more products..." /> : undefined}
      refreshing={false}
      onRefresh={() => void refetch()}
    />}
  </SafeAreaView>;
}

function getProductErrorMessage(error: unknown) {
  const status = (error as { response?: { status?: number } } | null)?.response?.status;
  if (status === 404) return 'These products are no longer available. Try another search or category.';
  if (status && status >= 500) return 'The product service is temporarily unavailable. Please try again.';
  if (!status) return 'We could not reach the product service. Check your connection and try again.';
  return 'Something went wrong while loading products. Please try again.';
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg }, header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 17, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { fontSize: 9, letterSpacing: 1.7, fontWeight: '800', color: colors.purple, marginBottom: 4 }, title: { fontSize: 29, fontWeight: '900', color: colors.ink, letterSpacing: -.7 },
  logo: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center' }, search: { paddingHorizontal: 20, marginBottom: 18 },
  collapsibleFilters: { overflow: 'hidden' },
  catHead: { paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, section: { fontSize: 17, fontWeight: '800', color: colors.ink }, hint: { fontSize: 11, color: colors.muted },
  catList: { height: 54, marginTop: 9, marginBottom: 2, flexGrow: 0, flexShrink: 0, overflow: 'visible' }, categoryContent: { paddingHorizontal: 20, alignItems: 'center' },
  chip: { paddingHorizontal: 15, paddingVertical: 9, backgroundColor: '#F0EDF5', borderRadius: 20, marginRight: 8 }, chipOn: { backgroundColor: colors.purple },
  chipText: { fontSize: 12, includeFontPadding: false, color: '#706B78', fontWeight: '700' }, chipTextOn: { color: '#fff' },
  productsHeader: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  number: { fontSize: 12, color: colors.muted, fontWeight: '600' }, sort: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.pale, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10 },
  sortText: { fontSize: 11, color: colors.purple, fontWeight: '700' }, grid: { paddingHorizontal: 16, paddingBottom: 22 }, columns: { gap: 12 }, footer: { textAlign: 'center', padding: 12, color: colors.muted, fontSize: 12 },
  errorState: { flex: 1 }, retry: { paddingHorizontal: 28, paddingBottom: 24 },
});
