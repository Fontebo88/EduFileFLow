import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Icon, Pill, Screen, SectionHeader } from '@/components/edufileflow/ui';
import { Layout, Palette, Space, Type } from '@/constants/design';
import { useDocuments } from '@/context/documents';
import { relativeTime } from '@/utils/documents';

export default function StaffPassedScreen() {
  const { staffFiles } = useDocuments();
  const [expanded, setExpanded] = useState<string | null>(null);

  const passed = useMemo(
    () => staffFiles.filter((file) => file.status === 'Passed to administration'),
    [staffFiles],
  );

  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.heading}>
        <Text style={Type.headlineLG}>Passed to registry</Text>
        <Text style={[Type.bodySM, styles.subtitle]}>
          Files you have handed over and the registry reference assigned to them.
        </Text>
      </View>

      <Card style={styles.summaryCard}>
        <Icon name="fact-check" size={22} color={Palette.primary} />
        <View style={styles.summaryText}>
          <Text style={Type.headlineXS}>{passed.length} handover passed</Text>
          <Text style={[Type.bodySM, styles.muted]}>
            The registry now tracks custody of these files from Central Registry intake.
          </Text>
        </View>
      </Card>

      <SectionHeader
        title="Handover register"
        subtitle="Open a record to see its transfer details"
      />

      <View style={styles.list}>
        {passed.map((file) => {
          const open = expanded === file.id;
          return (
            <Card key={file.id} style={styles.card}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                onPress={() => setExpanded(open ? null : file.id)}
                style={styles.cardHead}>
                <View style={styles.cardTop}>
                  <Text style={Type.codeSmall}>{file.reference}</Text>
                  <Pill label="At registry" tone="transit" small uppercase={false} />
                </View>
                <Text style={[Type.headlineXS, styles.title]}>{file.title}</Text>
                <Text style={[Type.bodySM, styles.muted]}>
                  {file.owner} · {file.department}
                </Text>
              </Pressable>

              {open ? (
                <View style={styles.detail}>
                  <View style={styles.detailRow}>
                    <Icon name="schedule" size={16} color={Palette.secondary} />
                    <Text style={[Type.bodySM, styles.detailText]}>
                      Handed over {file.handedOverAt ? relativeTime(file.handedOverAt) : 'recently'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="apartment" size={16} color={Palette.secondary} />
                    <Text style={[Type.bodySM, styles.detailText]}>Central Registry, Big Mankon</Text>
                  </View>
                  <View style={styles.receiptBox}>
                    <Text style={[Type.labelSM, styles.muted]}>Registry tracking reference</Text>
                    <Text style={Type.codeSmall}>{file.adminDocumentId ?? 'Awaiting assignment'}</Text>
                  </View>
                </View>
              ) : null}
            </Card>
          );
        })}

        {passed.length === 0 ? (
          <Card style={styles.empty}>
            <Icon name="description" size={24} color={Palette.secondary} />
            <Text style={[Type.bodySM, styles.muted]}>
              No files have been passed yet. Open a stored file to hand it over.
            </Text>
          </Card>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: Space.sm },
  subtitle: { color: Palette.onSurfaceVariant },
  summaryCard: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  summaryText: { flex: 1, minWidth: 0, gap: Space.xs },
  muted: { color: Palette.onSurfaceVariant },
  list: { gap: Space.md },
  card: { gap: Space.md },
  cardHead: { gap: Space.xs },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  title: { color: Palette.primaryDeep },
  detail: { gap: Space.md, paddingTop: Space.md, borderTopWidth: 1, borderTopColor: Palette.divider },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Space.sm },
  detailText: { flex: 1, color: Palette.onSurfaceVariant },
  receiptBox: { gap: Space.xs, padding: Space.md, borderRadius: Layout.radiusCard, backgroundColor: Palette.surfaceLow },
  empty: { alignItems: 'center', gap: Space.sm, paddingVertical: Space.xxl },
});
