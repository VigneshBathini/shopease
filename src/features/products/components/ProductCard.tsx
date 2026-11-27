import React from 'react';
import { Image,Pressable,StyleSheet,Text,View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types';
import { PriceDisplay } from '../../../shared/components/ui';
import { colors } from '../../../core/theme';

export function ProductCard({product,onPress,favourite,onFavourite,onAddToCart}:{product:Product;onPress:()=>void;favourite?:boolean;onFavourite?:()=>void;onAddToCart?:()=>void}) {
 return <View style={s.card}>
  <View style={s.imageWrap}>
   <Pressable accessibilityRole="button" accessibilityLabel={`View ${product.title}`} onPress={onPress} style={s.imagePress}>
    <Image source={{uri:product.thumbnail}} style={s.image} resizeMode="contain"/>
    <View style={s.rating}><Ionicons name="star" size={11} color="#E9A52A"/><Text style={s.ratingText}>{product.rating.toFixed(1)}</Text></View>
   </Pressable>
   {onFavourite&&<Pressable accessibilityRole="button" accessibilityLabel={favourite?'Remove from favourites':'Add to favourites'} onPress={onFavourite} hitSlop={8} style={s.heart}><Ionicons name={favourite?'heart':'heart-outline'} size={19} color={favourite?colors.red:colors.ink}/></Pressable>}
  </View>
  <Pressable accessibilityRole="button" accessibilityLabel={`View ${product.title}`} onPress={onPress}>
   <Text numberOfLines={2} style={s.title}>{product.title}</Text>
  </Pressable>
  <View style={s.bottom}><View style={s.priceWrap}><PriceDisplay price={product.price} discount={product.discountPercentage}/></View>{onAddToCart&&<Pressable accessibilityRole="button" accessibilityLabel="Add to cart" onPress={onAddToCart} style={s.add}><Ionicons name="add" size={18} color="#fff"/></Pressable>}</View>
 </View>;
}

const s=StyleSheet.create({card:{flex:1,minWidth:0,backgroundColor:'#fff',borderRadius:18,padding:10,marginBottom:12,shadowColor:'#1B1330',shadowOpacity:.05,shadowRadius:10,elevation:2},imageWrap:{height:130,backgroundColor:'#F8F7FA',borderRadius:13,marginBottom:10,overflow:'hidden'},imagePress:{flex:1,alignItems:'center',justifyContent:'center'},image:{width:'90%',height:'90%'},rating:{position:'absolute',bottom:7,left:7,flexDirection:'row',alignItems:'center',gap:3,backgroundColor:'#fff',paddingHorizontal:6,paddingVertical:3,borderRadius:8},ratingText:{fontSize:10,fontWeight:'700',color:colors.ink},heart:{position:'absolute',right:7,top:7,width:32,height:32,borderRadius:11,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',elevation:2},title:{fontSize:13,fontWeight:'700',color:colors.ink,minHeight:36,marginBottom:7,lineHeight:17},bottom:{flexDirection:'row',alignItems:'center',gap:6},priceWrap:{flex:1,minWidth:0,overflow:'hidden'},add:{flexShrink:0,width:30,height:30,borderRadius:10,backgroundColor:colors.purple,alignItems:'center',justifyContent:'center'}});
