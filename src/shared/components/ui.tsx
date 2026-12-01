import React from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../core/theme';

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search products',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={s.search}>
      <Ionicons name="search" size={19} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={s.input}
      />
      {!!value && (
        <Pressable onPress={() => onChange('')}>
          <Ionicons name="close-circle" size={18} color={colors.muted} />
        </Pressable>
      )}
    </View>
  );
}

export function PriceDisplay({ price, discount }: { price: number; discount: number }) {
  const currentPrice = price * (1 - Math.max(0, discount || 0) / 100);

  return (
    <View style={s.prices}>
      <Text style={s.current}>${currentPrice.toFixed(2)}</Text>
      <Text style={s.old}>${price.toFixed(2)}</Text>
      <Text style={s.percent}>{Math.round(discount)}% off</Text>
    </View>
  );
}

export function EmptyState({
  title,
  body,
  icon = 'bag-outline',
}: {
  title: string;
  body: string;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
}) {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}>
        <Ionicons name={icon} size={28} color={colors.purple} />
      </View>
      <Text style={s.emptyTitle}>{title}</Text>
      <Text style={s.emptyBody}>{body}</Text>
    </View>
  );
}

export function LoadingState() {
  return (
    <View style={s.loading}>
      <ActivityIndicator color={colors.purple} />
      <Text style={s.emptyBody}>Loading your finds...</Text>
    </View>
  );
}

export function ListLoadingFooter({ label = 'Loading more...' }: { label?: string }) {
  return (
    <View accessibilityRole="progressbar" style={s.listFooter}>
      <ActivityIndicator size="small" color={colors.purple} />
      <Text style={s.listFooterText}>{label}</Text>
    </View>
  );
}

export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.button, secondary && s.secondary, disabled && s.disabled, pressed && s.pressed]}
    >
      <Text style={[s.buttonText, secondary && s.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

export function AlertDialog({
  visible,
  title,
  message,
  variant = 'success',
  onClose,
}: {
  visible: boolean;
  title: string;
  message: string;
  variant?: 'success' | 'error';
  onClose: () => void;
}) {
  const success = variant === 'success';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={s.modalRoot}>
        <Pressable accessibilityLabel="Dismiss dialog" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View accessibilityRole="alert" style={s.dialog}>
          <View style={[s.dialogIcon, success ? s.successIcon : s.errorIcon]}>
            <Ionicons name={success ? 'checkmark' : 'alert-circle'} size={26} color={success ? colors.green : colors.red} />
          </View>
          <Text style={s.dialogTitle}>{title}</Text>
          <Text style={s.dialogMessage}>{message}</Text>
          <Pressable onPress={onClose} style={s.dialogButton}>
            <Text style={s.dialogButtonText}>Got it</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  search: { height: 48, backgroundColor: '#F3F1F6', borderRadius: 15, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 9 },
  input: { flex: 1, color: colors.ink, fontSize: 14 },
  prices: { flexShrink: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
  current: { flexShrink: 1, fontSize: 15, fontWeight: '800', color: colors.ink },
  old: { fontSize: 11, color: colors.muted, textDecorationLine: 'line-through' },
  percent: { fontSize: 10, fontWeight: '700', color: colors.green, backgroundColor: '#E7F5EE', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  empty: { flex: 1, minHeight: 260, alignItems: 'center', justifyContent: 'center', padding: 28 },
  emptyIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: colors.pale, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  emptyBody: { marginTop: 7, color: colors.muted, textAlign: 'center', lineHeight: 20 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  listFooter: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginHorizontal: 36, marginTop: 12, marginBottom: 24, paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#EEEAF4' },
  listFooterText: { fontSize: 13, color: colors.ink, fontWeight: '700' },
  button: { backgroundColor: colors.purple, borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  secondary: { backgroundColor: colors.pale },
  disabled: { opacity: .45 },
  pressed: { opacity: .8 },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  secondaryText: { color: colors.purple },
  modalRoot: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 26, backgroundColor: 'rgba(28,21,42,0.42)' },
  dialog: { width: '100%', maxWidth: 360, backgroundColor: '#fff', borderRadius: 24, alignItems: 'center', padding: 24, shadowColor: '#171020', shadowOpacity: .16, shadowRadius: 24, elevation: 12 },
  dialogIcon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  successIcon: { backgroundColor: '#E8F6EE' },
  errorIcon: { backgroundColor: '#FDECEF' },
  dialogTitle: { fontSize: 19, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  dialogMessage: { fontSize: 14, lineHeight: 21, color: colors.muted, textAlign: 'center', marginTop: 8 },
  dialogButton: { alignSelf: 'stretch', marginTop: 22, backgroundColor: colors.purple, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  dialogButtonText: { fontSize: 14, fontWeight: '800', color: '#fff' },
});
