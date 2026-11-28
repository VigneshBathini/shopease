import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

export function LaunchIntro() {
  const [visible, setVisible] = useState(true);
  const [progress] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(1));
  const [scale] = useState(() => new Animated.Value(0.82));
  const [wordmark] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.spring(scale, { toValue: 1, damping: 12, stiffness: 150, mass: 0.8, useNativeDriver: true }),
      Animated.timing(wordmark, { toValue: 1, duration: 520, delay: 120, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(progress, { toValue: 1, duration: 1050, delay: 180, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
    ]);

    entrance.start(() => {
      const timer = setTimeout(() => {
        Animated.timing(fade, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => setVisible(false));
      }, 220);
      return () => clearTimeout(timer);
    });
    return () => entrance.stop();
  }, [fade, progress, scale, wordmark]);

  if (!visible) return null;

  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Animated.View pointerEvents="none" style={[styles.overlay, { opacity: fade }]}>
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />
      <View style={styles.brand}>
        <Animated.Image
          source={require('../../../assets/icon.png')}
          resizeMode="contain"
          style={[styles.mark, { transform: [{ scale }] }]}
        />
        <Animated.View style={{ opacity: wordmark, transform: [{ translateY: wordmark.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
          <Text style={styles.name}>ShopEase</Text>
          <Text style={styles.tagline}>A little joy in every order</Text>
        </Animated.View>
      </View>
      <View style={styles.loadingTrack}><Animated.View style={[styles.loadingBar, { width: barWidth }]} /></View>
      <Text style={styles.footer}>MADE FOR YOUR EVERYDAY</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 20, elevation: 20, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#7651D6' },
  glowTop: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: '#9275E5', opacity: 0.36, top: -150, right: -100 },
  glowBottom: { position: 'absolute', width: 360, height: 360, borderRadius: 180, backgroundColor: '#5D3FBB', opacity: 0.32, bottom: -220, left: -110 },
  brand: { alignItems: 'center', marginTop: -20 },
  mark: { width: 94, height: 94, borderRadius: 22, marginBottom: 25, shadowColor: '#392477', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  name: { color: '#FFFFFF', fontSize: 36, fontWeight: '800', letterSpacing: -1.2, textAlign: 'center' },
  tagline: { color: '#E9E1FF', fontSize: 14, letterSpacing: 0.2, textAlign: 'center', marginTop: 8 },
  loadingTrack: { position: 'absolute', bottom: 83, width: 106, height: 3, backgroundColor: '#9B83E2', borderRadius: 3, overflow: 'hidden' },
  loadingBar: { height: 3, backgroundColor: '#FFFFFF', borderRadius: 3 },
  footer: { position: 'absolute', bottom: 48, color: '#D7CAFF', fontSize: 9, fontWeight: '700', letterSpacing: 2.1 },
});
