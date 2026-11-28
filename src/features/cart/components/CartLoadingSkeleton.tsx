import { StyleSheet, View } from 'react-native';
import { colors } from '../../../core/theme';
import { SkeletonPulse } from '../../../shared/components/SkeletonPulse';

export function CartLoadingSkeleton() {
  return <View style={styles.container}>
    <View style={styles.items}>
      {[0, 1, 2].map((key) => <SkeletonPulse key={key} style={styles.row}>
        <View style={styles.image} />
        <View style={styles.info}>
          <View style={styles.title} /><View style={styles.titleShort} />
          <View style={styles.price} />
          <View style={styles.actions}><View style={styles.quantity} /><View style={styles.icon} /><View style={styles.icon} /></View>
        </View>
      </SkeletonPulse>)}
    </View>
    <View style={styles.summary}>
      <SkeletonPulse style={styles.summaryTitle} />
      {[0, 1, 2].map((key) => <View key={key} style={styles.summaryLine}><SkeletonPulse style={styles.summaryLabel} /><SkeletonPulse style={styles.summaryValue} /></View>)}
      <SkeletonPulse style={styles.total} />
      <SkeletonPulse style={styles.button} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1 }, items: { flex: 1, padding: 18, gap: 12 },
  row: { backgroundColor: '#fff', borderRadius: 18, padding: 10, flexDirection: 'row', gap: 10 },
  image: { width: 82, height: 104, borderRadius: 13, backgroundColor: '#F0EDF5' },
  info: { flex: 1, justifyContent: 'space-between', paddingVertical: 4 },
  title: { width: '88%', height: 12, borderRadius: 6, backgroundColor: '#EAE6F0' },
  titleShort: { width: '58%', height: 12, marginTop: 7, borderRadius: 6, backgroundColor: '#EAE6F0' },
  price: { width: 66, height: 13, marginTop: 8, borderRadius: 6, backgroundColor: '#EAE6F0' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  quantity: { width: 92, height: 34, borderRadius: 10, backgroundColor: '#F0EDF5' },
  icon: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#F0EDF5' },
  summary: { backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 17, paddingBottom: 13, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  summaryTitle: { width: 112, height: 16, marginBottom: 12, borderRadius: 6, backgroundColor: '#EAE6F0' },
  summaryLine: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  summaryLabel: { width: 80, height: 10, borderRadius: 5, backgroundColor: '#EAE6F0' },
  summaryValue: { width: 52, height: 10, borderRadius: 5, backgroundColor: '#EAE6F0' },
  total: { height: 1, marginTop: 12, marginBottom: 16, backgroundColor: colors.border },
  button: { height: 46, marginTop: 14, borderRadius: 14, backgroundColor: '#EAE6F0' },
});
