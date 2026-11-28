import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

export function ProductCardSkeleton() {
  const [opacity] = useState(() => new Animated.Value(0.55));

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 750, useNativeDriver: true, isInteraction: false }),
        Animated.timing(opacity, { toValue: 0.55, duration: 750, useNativeDriver: true, isInteraction: false }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <View accessible={false} style={styles.card}>
      <Animated.View style={[styles.image, { opacity }]} />
      <Animated.View style={[styles.title, { opacity }]} />
      <Animated.View style={[styles.titleShort, { opacity }]} />
      <View style={styles.bottom}>
        <View style={styles.priceGroup}>
          <Animated.View style={[styles.price, { opacity }]} />
          <Animated.View style={[styles.discount, { opacity }]} />
        </View>
        <Animated.View style={[styles.addButton, { opacity }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    marginBottom: 12,
    padding: 10,
    borderRadius: 18,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#1B1330',
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  image: { height: 130, marginBottom: 10, borderRadius: 13, backgroundColor: '#F0EDF5' },
  title: { width: '88%', height: 12, marginBottom: 7, borderRadius: 6, backgroundColor: '#EAE6F0' },
  titleShort: { width: '60%', height: 12, marginBottom: 10, borderRadius: 6, backgroundColor: '#EAE6F0' },
  bottom: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  priceGroup: { flex: 1, gap: 5 },
  price: { width: 54, height: 12, borderRadius: 6, backgroundColor: '#EAE6F0' },
  discount: { width: 38, height: 8, borderRadius: 4, backgroundColor: '#F0EDF5' },
  addButton: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#EAE6F0' },
});
