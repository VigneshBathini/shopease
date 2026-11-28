import { StyleSheet, View } from 'react-native';
import { colors } from '../../core/theme';
import { SkeletonPulse } from './SkeletonPulse';

export function ProductDetailsSkeleton() {
  return <View style={styles.container}>
    <SkeletonPulse style={styles.topRow}>
      <View style={styles.circle} /><View style={styles.topLabel} /><View style={styles.circle} />
    </SkeletonPulse>
    <SkeletonPulse style={styles.hero} />
    <View style={styles.body}>
      <SkeletonPulse style={styles.category} />
      <SkeletonPulse style={styles.title} />
      <SkeletonPulse style={styles.rating} />
      <SkeletonPulse style={styles.price} />
      <SkeletonPulse style={styles.sectionTitle} />
      <SkeletonPulse style={styles.description} />
      <SkeletonPulse style={styles.descriptionShort} />
      <SkeletonPulse style={styles.specs} />
    </View>
    <View style={styles.bottom}><SkeletonPulse style={styles.addButton} /><SkeletonPulse style={styles.cartButton} /></View>
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  topRow: { height: 52, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  circle: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#EAE6F0' },
  topLabel: { width: 108, height: 9, borderRadius: 5, backgroundColor: '#EAE6F0' },
  hero: { height: 300, margin: 16, borderRadius: 24, backgroundColor: '#F0EDF5' },
  body: { paddingHorizontal: 21 },
  category: { width: 75, height: 9, borderRadius: 5, backgroundColor: '#EAE6F0' },
  title: { width: '88%', height: 22, marginTop: 10, borderRadius: 7, backgroundColor: '#EAE6F0' },
  rating: { width: 110, height: 12, marginTop: 12, borderRadius: 6, backgroundColor: '#EAE6F0' },
  price: { width: 125, height: 24, marginTop: 17, marginBottom: 22, borderRadius: 7, backgroundColor: '#EAE6F0' },
  sectionTitle: { width: 125, height: 14, marginBottom: 10, borderRadius: 6, backgroundColor: '#EAE6F0' },
  description: { height: 11, marginBottom: 8, borderRadius: 5, backgroundColor: '#EAE6F0' },
  descriptionShort: { width: '68%', height: 11, borderRadius: 5, backgroundColor: '#EAE6F0' },
  specs: { height: 100, marginTop: 20, borderRadius: 17, backgroundColor: '#F0EDF5' },
  bottom: { marginTop: 'auto', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10, backgroundColor: '#fff', flexDirection: 'row', gap: 10, alignItems: 'center' },
  addButton: { flex: 1, height: 48, borderRadius: 14, backgroundColor: '#EAE6F0' },
  cartButton: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#F0EDF5' },
});
