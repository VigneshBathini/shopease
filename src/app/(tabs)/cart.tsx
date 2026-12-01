import React, { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  cartDiscount,
  cartOriginal,
  cartSubtotal,
  cartUnits,
  useCartStore,
} from '../../features/cart/store';
import { useFavouriteStore } from '../../features/favourites/store';
import { minimumQuantity } from '../../features/cart/utils/validation';
import { CartLoadingSkeleton } from '../../features/cart/components/CartLoadingSkeleton';
import { Button, EmptyState, PriceDisplay } from '../../shared/components/ui';
import { colors } from '../../core/theme';

export default function CartScreen() {
  const items = useCartStore((state) => state.items);
  const remove = useCartStore((state) => state.remove);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const move = useCartStore((state) => state.move);
  const addFavourite = useFavouriteStore((state) => state.add);
  const favouriteCount = useFavouriteStore((state) => state.items.length);
  const hydrated = useCartStore((state) => state.hydrated);
  const [message, setMessage] = useState('');

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.head}>
        <View>
          <Text style={s.kicker}>YOUR PICKS</Text>
          <Text style={s.title}>
            My Cart <Text style={s.count}>{hydrated ? `(${cartUnits(items)})` : ''}</Text>
          </Text>
          <Text style={s.savedHint}>{hydrated ? `${favouriteCount} favourites saved` : ''}</Text>
        </View>
        <View style={s.bag}>
          <Ionicons name="bag" size={18} color={colors.purple} />
        </View>
      </View>

      {!hydrated ? (
        <CartLoadingSkeleton />
      ) : items.length === 0 ? (
        <EmptyState title="Your cart is taking a nap" body="Add something you love and it'll show up here." />
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => String(item.product.id)}
            contentContainerStyle={s.listContent}
            ItemSeparatorComponent={() => <View style={s.separator} />}
            renderItem={({ item }) => {
              const product = item.product;
              const minQuantity = minimumQuantity(product);
              const atMinimum = item.quantity <= minQuantity;
              const atStockLimit = item.quantity >= product.stock;

              return (
                <View style={s.row}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`View ${product.title}`}
                    onPress={() => router.push(`/product/${product.id}`)}
                  >
                    <Image source={{ uri: product.thumbnail }} style={s.image} />
                  </Pressable>
                  <View style={s.info}>
                    <Text numberOfLines={2} style={s.name}>{product.title}</Text>
                    <PriceDisplay price={product.price} discount={product.discountPercentage} />
                    <View style={s.line}>
                      <View style={s.qty}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Decrease ${product.title} quantity`}
                          disabled={atMinimum}
                          onPress={() => setMessage(setQuantity(product.id, item.quantity - 1) || '')}
                          style={({ pressed }) => [s.qtyBtn, atMinimum && s.disabled, pressed && s.pressed]}
                        >
                          <Ionicons name="remove" size={15} color={colors.ink} />
                        </Pressable>
                        <Text style={s.qtyNum}>{item.quantity}</Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Increase ${product.title} quantity`}
                          disabled={atStockLimit}
                          onPress={() => {
                            const error = setQuantity(product.id, item.quantity + 1);
                            setMessage(error || '');
                          }}
                          style={({ pressed }) => [s.qtyBtn, atStockLimit && s.disabled, pressed && s.pressed]}
                        >
                          <Ionicons name="add" size={15} color={colors.ink} />
                        </Pressable>
                      </View>
                      <View style={s.actions}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Move ${product.title} to favourites`}
                          style={({ pressed }) => [s.actionBtn, pressed && s.pressed]}
                          onPress={() => {
                            addFavourite(product);
                            move(item);
                          }}
                        >
                          <Ionicons name="heart-outline" size={18} color={colors.purple} />
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${product.title} from cart`}
                          style={({ pressed }) => [s.actionBtn, pressed && s.pressed]}
                          onPress={() => remove(product.id)}
                        >
                          <Ionicons name="trash-outline" size={18} color={colors.muted} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              );
            }}
          />

          {!!message && <Text style={s.validation}>{message}</Text>}

          <View style={s.summary}>
            <Text style={s.summaryTitle}>Price summary</Text>
            <View style={s.sumLine}>
              <Text style={s.label}>Total units</Text>
              <Text style={s.value}>{cartUnits(items)}</Text>
            </View>
            <View style={s.sumLine}>
              <Text style={s.label}>Original price</Text>
              <Text style={s.value}>${cartOriginal(items).toFixed(2)}</Text>
            </View>
            <View style={s.sumLine}>
              <Text style={s.label}>Discount</Text>
              <Text style={[s.value, { color: colors.green }]}>-${cartDiscount(items).toFixed(2)}</Text>
            </View>
            <View style={s.divider} />
            <View style={s.sumLine}>
              <Text style={s.totalLabel}>Subtotal</Text>
              <Text style={s.totalValue}>${cartSubtotal(items).toFixed(2)}</Text>
            </View>
            <Button label="Continue shopping" secondary onPress={() => router.navigate('/(tabs)')} />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  head: { paddingHorizontal: 20, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { fontSize: 9, fontWeight: '800', letterSpacing: 1.5, color: colors.purple },
  title: { fontSize: 27, fontWeight: '900', color: colors.ink, marginTop: 3 },
  count: { fontSize: 16, color: colors.muted },
  savedHint: { fontSize: 11, color: colors.muted, marginTop: 3 },
  bag: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.pale, alignItems: 'center', justifyContent: 'center' },
  listContent: { padding: 18, paddingBottom: 12 },
  separator: { height: 12 },
  row: { backgroundColor: '#fff', borderRadius: 18, padding: 10, flexDirection: 'row', gap: 10 },
  image: { width: 82, height: 104, borderRadius: 13, backgroundColor: '#F7F6F9' },
  info: { flex: 1, minWidth: 0, justifyContent: 'space-between', paddingVertical: 2 },
  name: { fontSize: 14, fontWeight: '700', color: colors.ink, lineHeight: 18 },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  qty: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F3F7', borderRadius: 10, padding: 3, gap: 3 },
  qtyBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  qtyNum: { minWidth: 18, textAlign: 'center', fontWeight: '800', fontSize: 13, color: colors.ink },
  actions: { flexDirection: 'row', gap: 2, marginRight: 0 },
  actionBtn: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: .38 },
  pressed: { opacity: .65 },
  summary: { backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 17, paddingBottom: 13, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  summaryTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 10 },
  sumLine: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  label: { fontSize: 12, color: colors.muted },
  value: { fontSize: 12, fontWeight: '700', color: colors.ink },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 9 },
  totalLabel: { fontSize: 14, fontWeight: '800', color: colors.ink },
  totalValue: { fontSize: 18, fontWeight: '900', color: colors.purple },
  validation: { color: colors.red, fontSize: 12, paddingHorizontal: 18, paddingBottom: 8 },
});
