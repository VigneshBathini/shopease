import { useEffect, useState, type ReactNode } from 'react';
import { Animated, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

export function SkeletonPulse({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const [opacity] = useState(() => new Animated.Value(0.55));

  useEffect(() => {
    const pulse = Animated.loop(Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 750, useNativeDriver: true, isInteraction: false }),
      Animated.timing(opacity, { toValue: 0.55, duration: 750, useNativeDriver: true, isInteraction: false }),
    ]));
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return <Animated.View accessible={false} style={[styles.pulse, style, { opacity }]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({ pulse: { flexShrink: 0 } });
