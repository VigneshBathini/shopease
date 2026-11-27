import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCartStore,cartUnits } from '../../features/cart/store';
import { useFavouriteStore } from '../../features/favourites/store';
import { colors } from '../../core/theme';
export default function TabLayout(){const count=useCartStore(s=>cartUnits(s.items));const fav=useFavouriteStore(s=>s.items.length);return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:colors.purple,tabBarInactiveTintColor:'#A6A1AD',tabBarStyle:{height:78,paddingTop:10,paddingBottom:12,borderTopColor:'#F0EDF4',backgroundColor:'#fff'},tabBarLabelStyle:{fontSize:11,fontWeight:'700'}}}><Tabs.Screen name="index" options={{title:'Discover',tabBarIcon:({color,size})=><Ionicons name="compass-outline" size={size} color={String(color)}/>}}/><Tabs.Screen name="cart" options={{title:'Cart',tabBarBadge:count||undefined,tabBarIcon:({color,size})=><Ionicons name="bag-outline" size={size} color={String(color)}/>}}/><Tabs.Screen name="favourites" options={{title:'Saved',tabBarBadge:fav||undefined,tabBarIcon:({color,size})=><Ionicons name="heart-outline" size={size} color={String(color)}/>}}/></Tabs>;}
