import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, IconName } from '@/components/edufileflow/ui';
import { Layout, Palette, Space, Type } from '@/constants/design';

export function RoleHeader({
  role,
  initials,
  actionIcon,
  actionLabel,
  onAction,
}: {
  role: string;
  initials: string;
  actionIcon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.identity}>
          <View style={styles.mark}>
            <Text style={styles.markText}>EF</Text>
          </View>
          <View style={styles.identityText}>
            <Text style={styles.brand}>EduFileFlow</Text>
            <Text style={[Type.bodyXS, styles.campus]} numberOfLines={1}>
              {role} · CATUC Bamenda
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          {actionIcon && onAction ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={actionLabel ?? 'Open action'}
              onPress={onAction}
              style={styles.iconButton}>
              <Icon name={actionIcon} size={21} color={Palette.secondary} />
            </Pressable>
          ) : null}
          <View style={styles.profile} accessible accessibilityLabel={`${role} account`}>
            <Text style={styles.profileText}>{initials}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Palette.surfaceLowest,
    borderBottomWidth: 1,
    borderBottomColor: Palette.hairline,
    zIndex: 20,
  },
  row: {
    height: Layout.headerHeight,
    paddingHorizontal: Layout.gutter,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: Space.md, flex: 1, minWidth: 0 },
  mark: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: { color: Palette.onPrimary, fontSize: 14, fontWeight: '700', letterSpacing: -0.4 },
  identityText: { flex: 1, minWidth: 0, gap: 1 },
  brand: {
    fontFamily: Type.headlineSM.fontFamily,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: Palette.primaryDeep,
  },
  campus: { color: Palette.onSurfaceVariant },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  iconButton: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  profile: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: { color: Palette.primary, fontSize: 12, fontWeight: '700' },
});
