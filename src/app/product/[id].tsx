import React, { useMemo, useRef, useState } from 'react';
import { Dimensions, Image, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useProduct } from '../../features/products/hooks/useProducts';
import { useCartStore } from '../../features/cart/store';
import { useFavouriteStore } from '../../features/favourites/store';
import { AlertDialog, Button, EmptyState, PriceDisplay } from '../../shared/components/ui';
import { ProductDetailsSkeleton } from '../../shared/components/ProductDetailsSkeleton';
import { colors } from '../../core/theme';

const width = Dimensions.get('window').width;

export default function ProductDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pid = Number(id);
  const { data: product, isLoading, isError, error, refetch } = useProduct(pid);
  const add = useCartStore((state) => state.add);
  const toggle = useFavouriteStore((state) => state.toggle);
  const favouriteItems = useFavouriteStore((state) => state.items);
  const [more, setMore] = useState(false);
  const [image, setImage] = useState(0);
  const [dialog, setDialog] = useState<{ title: string; message: string; variant: 'success' | 'error' } | null>(null);
  const carousel = useRef<ScrollViewInstance>(null);
  const images = useMemo(() => product?.images?.length ? product.images : [product?.thumbnail ?? ''], [product]);

  if (isLoading) return <SafeAreaView style={s.safe} edges={['top', 'bottom']}><ProductDetailsSkeleton /></SafeAreaView>;
  if (isError || !product) return <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
    <EmptyState title="Product unavailable" body={getProductErrorMessage(error)} icon="cloud-offline-outline" />
    <View style={s.retry}><Button label="Try again" onPress={() => void refetch()} /></View>
  </SafeAreaView>;

  const isFavourite = favouriteItems.some((item) => item.id === product.id);
  const goToImage = (next: number) => {
    const index = (next + images.length) % images.length;
    setImage(index);
    carousel.current?.scrollTo({ x: index * (width - 32), animated: true });
  };
  const addToCart = () => {
    const error = add(product);
    setDialog(error
      ? { title: 'Unable to add item', message: error, variant: 'error' }
      : { title: 'Added to cart', message: `${product.title} is in your cart.`, variant: 'success' });
  };

  return <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
    <View style={s.top}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={s.circle}><Ionicons name="arrow-back" size={19} color={colors.ink} /></Pressable>
      <Text style={s.topLabel}>PRODUCT DETAILS</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'} onPress={() => toggle(product)} style={({ pressed }) => [s.circle, pressed && s.pressed]}><Ionicons name={isFavourite ? 'heart' : 'heart-outline'} size={19} color={isFavourite ? colors.red : colors.ink} /></Pressable>
    </View>
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <View style={s.hero}>
        <ScrollView ref={carousel} horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={s.carousel} onMomentumScrollEnd={(event) => setImage(Math.round(event.nativeEvent.contentOffset.x / (width - 32)))}>
          {images.map((uri, index) => <View key={`${index}-${uri}`} style={[s.heroPage, { width: width - 32 }]}><Image source={{ uri }} style={s.heroImg} resizeMode="contain" /></View>)}
        </ScrollView>
        <View pointerEvents="none" style={s.imageCount}><Text style={s.imageCountText}>{image + 1} / {images.length}</Text></View>
        {images.length > 1 && <View style={s.imageNav}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous product image" onPress={() => goToImage(image - 1)} style={({ pressed }) => [s.circle, pressed && s.pressed]}><Ionicons name="chevron-back" size={17} color={colors.ink} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next product image" onPress={() => goToImage(image + 1)} style={({ pressed }) => [s.circle, pressed && s.pressed]}><Ionicons name="chevron-forward" size={17} color={colors.ink} /></Pressable>
        </View>}
      </View>
      <View style={s.body}>
        <Text style={s.category}>{product.category.toUpperCase()}</Text>
        <Text style={s.title}>{product.title}</Text>
        <View style={s.ratingLine}><Ionicons name="star" size={15} color="#E9A52A" /><Text style={s.rating}>{product.rating.toFixed(1)}</Text><Text style={[s.stock, product.stock <= 0 && s.outOfStock]}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</Text></View>
        <View style={s.price}><PriceDisplay price={product.price} discount={product.discountPercentage} /></View>
        <Text style={s.heading}>About this item</Text>
        <Text numberOfLines={more ? undefined : 3} style={s.description}>{product.description}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={more ? 'Read less about this product' : 'Read more about this product'} onPress={() => setMore(!more)} hitSlop={8}><Text style={s.read}>{more ? 'Read less' : 'Read more'}</Text></Pressable>
        <View style={s.specs}><Spec label="Brand" value={product.brand || '—'} /><Spec label="Warranty" value={product.warrantyInformation || '—'} /><Spec label="Returns" value={product.returnPolicy || '—'} /><Spec label="Min. order" value={String(product.minimumOrderQuantity ?? 1)} /></View>
        <Text style={s.heading}>Customer reviews</Text>
        {product.reviews?.length ? product.reviews.map((review, index) => <View style={s.review} key={`${index}-${review.reviewerName}`}>
          <View style={s.reviewTop}><Text style={s.reviewer}>{review.reviewerName}</Text><Text style={s.reviewRating}>★ {review.rating}</Text></View>
          <Text style={s.reviewText}>{review.comment}</Text>
        </View>) : <Text style={s.description}>No reviews yet.</Text>}
      </View>
    </ScrollView>
    <View style={s.bottom}>
      <View style={s.addButtonWrap}><Button label="Add to cart" onPress={addToCart} disabled={product.stock < (product.minimumOrderQuantity ?? 1)} /></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Open cart" style={({ pressed }) => [s.cartIcon, pressed && s.pressed]} onPress={() => router.push('/(tabs)/cart')}><Ionicons name="bag-outline" size={21} color={colors.purple} /></Pressable>
    </View>
    <AlertDialog visible={dialog !== null} title={dialog?.title ?? ''} message={dialog?.message ?? ''} variant={dialog?.variant ?? 'success'} onClose={() => setDialog(null)} />
  </SafeAreaView>;
}

function Spec({ label, value }: { label: string; value: string }) {
  return <View style={s.spec}><Text style={s.specLabel}>{label}</Text><Text numberOfLines={2} style={s.specValue}>{value}</Text></View>;
}

function getProductErrorMessage(error: unknown) {
  const status = (error as { response?: { status?: number } } | null)?.response?.status;
  if (status === 404) return 'This product is no longer available.';
  if (status && status >= 500) return 'The product service is temporarily unavailable. Please try again.';
  if (!status) return 'We could not reach the product service. Check your connection and try again.';
  return 'Something went wrong while loading this product. Please try again.';
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg }, top: { height: 52, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  circle: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }, topLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.3, color: colors.muted },
  content: { paddingBottom: 24 }, hero: { height: Math.min(width * .82, 350), margin: 16, backgroundColor: '#F3F1F6', borderRadius: 24, overflow: 'hidden' },
  carousel: { ...StyleSheet.absoluteFill }, heroPage: { height: '100%', alignItems: 'center', justifyContent: 'center' }, heroImg: { width: '83%', height: '83%' },
  imageCount: { position: 'absolute', bottom: 12, alignSelf: 'center', backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 }, imageCountText: { fontSize: 10, color: colors.muted, fontWeight: '700' },
  imageNav: { position: 'absolute', left: 10, right: 10, top: '45%', flexDirection: 'row', justifyContent: 'space-between' }, body: { paddingHorizontal: 21 }, category: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, color: colors.purple },
  title: { fontSize: 25, fontWeight: '900', letterSpacing: -.4, color: colors.ink, marginTop: 5 }, ratingLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 9 }, rating: { fontSize: 12, fontWeight: '800', color: colors.ink },
  stock: { fontSize: 11, color: colors.green, marginLeft: 6 }, outOfStock: { color: colors.red }, price: { marginTop: 15, marginBottom: 21 }, heading: { fontSize: 15, fontWeight: '900', color: colors.ink, marginBottom: 7 },
  description: { fontSize: 13, lineHeight: 20, color: '#77717F' }, read: { fontSize: 12, fontWeight: '800', color: colors.purple, marginTop: 7 }, specs: { marginVertical: 20, backgroundColor: '#fff', borderRadius: 17, paddingHorizontal: 14 },
  spec: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', gap: 14 }, specLabel: { fontSize: 11, color: colors.muted, width: 85 },
  specValue: { fontSize: 11, color: colors.ink, fontWeight: '700', flex: 1, textAlign: 'right' }, review: { backgroundColor: '#fff', padding: 13, borderRadius: 14, marginTop: 8 },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between' }, reviewer: { fontSize: 12, fontWeight: '800', color: colors.ink }, reviewRating: { fontSize: 11, fontWeight: '700', color: '#B67A0A' }, reviewText: { fontSize: 12, color: colors.muted, marginTop: 6 },
  bottom: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10, backgroundColor: '#fff', flexDirection: 'row', gap: 10, alignItems: 'center' }, addButtonWrap: { flex: 1, minWidth: 0 }, retry: { paddingHorizontal: 28, paddingBottom: 24 },
  cartIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.pale, alignItems: 'center', justifyContent: 'center' }, pressed: { opacity: .72, transform: [{ scale: .97 }] },
});
