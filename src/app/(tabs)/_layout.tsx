import { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { BottomTabBar } from 'expo-router/tabs';
import { Ionicons } from '@expo/vector-icons';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCartStore, cartUnits } from '../../features/cart/store';
import { useFavouriteStore } from '../../features/favourites/store';
import { colors } from '../../core/theme';
import { useChromeStore } from '../../shared/store/chrome';

export default function TabLayout() {
  const { bottom: bottomInset } = useSafeAreaInsets();
  const tabBarHeight = 78 + bottomInset;
  const count = useCartStore((state) => cartUnits(state.items));
  const favouritesCount = useFavouriteStore((state) => state.items.length);
  const tabBarHidden = useChromeStore((state) => state.tabBarHidden);
  const tabBarProgress = useSharedValue(0);

  useEffect(() => {
    tabBarProgress.value = withTiming(tabBarHidden ? 1 : 0, {
      duration: 240,
      easing: Easing.out(Easing.cubic),
    });
  }, [tabBarHidden, tabBarProgress]);

  const animatedTabBarStyle = useAnimatedStyle(() => ({
    height: interpolate(tabBarProgress.value, [0, 1], [tabBarHeight, 0]),
    backgroundColor: '#fff',
    opacity: 1 - tabBarProgress.value,
    overflow: 'hidden',
    transform: [{ translateY: interpolate(tabBarProgress.value, [0, 1], [0, 18]) }],
  }));

  return (
    <Tabs
      tabBar={(props) => (
        <Animated.View pointerEvents={tabBarHidden ? 'none' : 'auto'} style={animatedTabBarStyle}>
          <BottomTabBar {...props} />
        </Animated.View>
      )}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.purple,
        tabBarInactiveTintColor: '#A6A1AD',
        tabBarStyle: {
          height: tabBarHeight,
          paddingTop: 10,
          paddingBottom: 12 + bottomInset,
          borderTopColor: '#F0EDF4',
          backgroundColor: '#fff',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Discover', tabBarIcon: ({ color, size }) => <Ionicons name="compass-outline" size={size} color={String(color)} /> }} />
      <Tabs.Screen name="cart" options={{ title: 'Cart', tabBarBadge: count || undefined, tabBarIcon: ({ color, size }) => <Ionicons name="bag-outline" size={size} color={String(color)} /> }} />
      <Tabs.Screen name="favourites" options={{ title: 'Saved', tabBarBadge: favouritesCount || undefined, tabBarIcon: ({ color, size }) => <Ionicons name="heart-outline" size={size} color={String(color)} /> }} />
    </Tabs>
  );
}
