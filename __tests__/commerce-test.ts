import { discountedPrice,minimumQuantity,validateQuantity } from '../src/features/cart/utils/validation';
import { cartDiscount,cartOriginal,cartSubtotal,cartUnits,useCartStore } from '../src/features/cart/store';
import { useFavouriteStore } from '../src/features/favourites/store';
import { Product } from '../src/features/products/types';

const product:Product={id:41,title:'Canvas tote',description:'',category:'bags',price:80,discountPercentage:25,rating:4.7,stock:8,thumbnail:'https://example.test/tote.png',images:[],minimumOrderQuantity:2};
beforeEach(async()=>{await AsyncStorage.clear();useCartStore.setState({items:[],hydrated:true});useFavouriteStore.setState({items:[],hydrated:true});});

describe('commerce rules',()=>{
 test('calculates a discounted price',()=>expect(discountedPrice(product)).toBe(60));
 test('calculates cart units, original, discount and subtotal',()=>{const lines=[{product,quantity:2}];expect(cartUnits(lines)).toBe(2);expect(cartOriginal(lines)).toBe(160);expect(cartDiscount(lines)).toBe(40);expect(cartSubtotal(lines)).toBe(120);});
 test('starts at minimum order quantity and safely updates quantities',()=>{expect(useCartStore.getState().add(product)).toBeNull();expect(useCartStore.getState().items[0].quantity).toBe(2);expect(useCartStore.getState().setQuantity(product.id,3)).toBeNull();expect(useCartStore.getState().items[0].quantity).toBe(3);});
 test('rejects stock below minimum order quantity',()=>{expect(validateQuantity({...product,stock:1},1)).toMatch(/minimum order/i);expect(useCartStore.getState().add({...product,stock:1})).toMatch(/minimum order/i);expect(useCartStore.getState().items).toHaveLength(0);});
 test('enforces MOQ and stock limits',()=>{expect(minimumQuantity(product)).toBe(2);useCartStore.getState().add(product);expect(useCartStore.getState().setQuantity(product.id,1)).toMatch(/minimum order/i);expect(useCartStore.getState().setQuantity(product.id,9)).toMatch(/stock/i);expect(useCartStore.getState().items[0].quantity).toBe(2);});
 test('validates repeated adds against available stock',()=>{const lowStock={...product,stock:3};expect(useCartStore.getState().add(lowStock)).toBeNull();expect(useCartStore.getState().add(lowStock)).toMatch(/stock/i);expect(useCartStore.getState().items[0].quantity).toBe(2);});
 test('prevents duplicate favourites and removes a favourite',()=>{useFavouriteStore.getState().add(product);useFavouriteStore.getState().add(product);expect(useFavouriteStore.getState().items).toHaveLength(1);useFavouriteStore.getState().remove(product.id);expect(useFavouriteStore.getState().items).toHaveLength(0);});
 test('saved-product add-to-cart uses MOQ and stock validation',()=>{useFavouriteStore.getState().add({...product,stock:1});const saved=useFavouriteStore.getState().items[0];expect(useCartStore.getState().add(saved)).toMatch(/minimum order/i);expect(useCartStore.getState().items).toHaveLength(0);});
 test('moves a cart product to favourites without duplicates',()=>{useCartStore.getState().add(product);const line=useCartStore.getState().items[0];useFavouriteStore.getState().add(line.product);useFavouriteStore.getState().add(line.product);useCartStore.getState().move(line);expect(useCartStore.getState().items).toHaveLength(0);expect(useFavouriteStore.getState().items).toHaveLength(1);});
 test('restores cart and favourites from persisted storage after a simulated restart',async()=>{
  useCartStore.getState().add(product);
  useFavouriteStore.getState().add(product);
  const storedCart=await AsyncStorage.getItem('shopease-cart-v1');
  const storedFavourites=await AsyncStorage.getItem('shopease-favourites-v1');
  expect(storedCart).toContain('Canvas tote');
  expect(storedFavourites).toContain('Canvas tote');

  useCartStore.setState({items:[]});
  useFavouriteStore.setState({items:[]});
  await AsyncStorage.setItem('shopease-cart-v1',storedCart!);
  await AsyncStorage.setItem('shopease-favourites-v1',storedFavourites!);
  await useCartStore.persist.rehydrate();
  await useFavouriteStore.persist.rehydrate();

  expect(useCartStore.getState().items[0]).toMatchObject({product:{id:product.id},quantity:2});
  expect(useFavouriteStore.getState().items[0]).toMatchObject({id:product.id,title:product.title});
 });
});
import AsyncStorage from '@react-native-async-storage/async-storage';
