import { type Href, usePathname } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger } from 'expo-router/ui';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, IconName } from '@/components/edufileflow/ui';
import { Layout, Palette, Space, Type } from '@/constants/design';

export type RoleTab = {
  name: string;
  href: Href;
  icon: IconName;
  label: string;
  startsWith?: boolean;
};

function TabItem({ icon, label, active }: { icon: IconName; label: string; active: boolean }) {
  return (
    <View style={styles.tabItem}>
      <Icon name={icon} size={21} color={active ? Palette.primary : Palette.secondary} />
      <Text style={[Type.labelSM, styles.tabLabel, active ? styles.tabLabelActive : styles.tabLabelInactive]}>
        {label}
      </Text>
    </View>
  );
}

export function RoleTabsLayout({
  header,
  tabs,
}: {
  header: React.ReactNode;
  tabs: RoleTab[];
}) {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const isActive = (tab: RoleTab) => {
    const href = typeof tab.href === 'string' ? tab.href : tab.href.pathname;
    return tab.startsWith ? pathname.startsWith(href) : pathname === href;
  };

  return (
    <View style={styles.screen}>
      {header}
      <Tabs style={styles.tabs}>
        <TabSlot style={styles.slot} />
        <TabList style={[styles.tabBar, { paddingBottom: insets.bottom }]}>
          {tabs.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} style={styles.trigger}>
              <TabItem icon={tab.icon} label={tab.label} active={isActive(tab)} />
            </TabTrigger>
          ))}
        </TabList>
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, minHeight: 0, backgroundColor: Palette.surface },
  tabs: { flex: 1, minHeight: 0, backgroundColor: Palette.surface },
  slot: { flex: 1, minHeight: 0, overflow: 'hidden' },
  tabBar: {
    backgroundColor: Palette.surfaceLowest,
    borderTopWidth: 1,
    borderTopColor: Palette.hairline,
    zIndex: 20,
  },
  trigger: { flex: 1, height: Layout.tabBarHeight, alignItems: 'center', justifyContent: 'center' },
  tabItem: { minWidth: 72, alignItems: 'center', justifyContent: 'center', gap: Space.xs },
  tabLabel: { fontSize: 11 },
  tabLabelActive: { color: Palette.primary, fontWeight: '700' },
  tabLabelInactive: { color: Palette.secondary, fontWeight: '500' },
});
