import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/edufileflow/ui';
import { Layout, Palette, Space, Type } from '@/constants/design';

export function AppHeader() {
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
              CATUC Bamenda · Big Mankon
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search records"
            onPress={() => router.push({ pathname: '/admin/tracking', params: { focus: String(Date.now()) } })}
            style={styles.iconButton}>
            <Icon name="search" size={21} color={Palette.secondary} />
          </Pressable>
          <View style={styles.profile} accessible accessibilityLabel="Registry staff account">
            <Text style={styles.profileText}>RK</Text>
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
