import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton, Card, Icon, Pill, Screen, SectionHeader } from '@/components/edufileflow/ui';
import { Layout, Palette, Space, Type } from '@/constants/design';
import { useDocuments } from '@/context/documents';
import { RequestStatus } from '@/data/documents';
import { relativeTime } from '@/utils/documents';

const statusTone: Record<RequestStatus, 'gold' | 'transit' | 'primary' | 'success'> = {
  Pending: 'gold',
  'In review': 'transit',
  Ready: 'primary',
  Released: 'success',
};

const statusNote: Record<RequestStatus, string> = {
  Pending: 'Waiting for registry review.',
  'In review': 'The registry is preparing your document.',
  Ready: 'Ready for collection with your original student ID.',
  Released: 'Released to you at Registry Counter 2.',
};

export default function StudentRequestsScreen() {
  const { requests } = useDocuments();
  const [expanded, setExpanded] = useState<string | null>(null);

  const mine = requests.filter((request) => request.source === 'Student portal');

  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.heading}>
        <Text style={Type.headlineLG}>My requests</Text>
        <Text style={[Type.bodySM, styles.subtitle]}>
          Requests sent from this app update as the administration reviews them.
        </Text>
      </View>

      <ActionButton
        label="Make a new request"
        icon="add"
        variant="primary"
        onPress={() => router.push('/student')}
      />

      <SectionHeader
        title="Request history"
        subtitle={`${mine.length} ${mine.length === 1 ? 'request' : 'requests'} submitted`}
      />

      <View style={styles.list}>
        {mine.map((request) => {
          const open = expanded === request.id;
          return (
            <Card key={request.id} style={styles.card}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                onPress={() => setExpanded(open ? null : request.id)}
                style={styles.cardHead}>
                <View style={styles.cardTop}>
                  <Text style={Type.codeSmall}>{request.reference}</Text>
                  <Pill label={request.status} tone={statusTone[request.status]} small uppercase={false} />
                </View>
                <Text style={[Type.headlineXS, styles.title]}>{request.document}</Text>
                <Text style={[Type.bodySM, styles.muted]}>
                  {request.student} · {request.matricule}
                </Text>
                <Text style={[Type.bodyXS, styles.muted]}>
                  Submitted {relativeTime(request.createdAt)}
                </Text>
              </Pressable>

              {open ? (
                <View style={styles.detail}>
                  <View style={styles.noteBox}>
                    <Icon name="info-outline" size={16} color={Palette.primary} />
                    <Text style={[Type.bodySM, styles.noteText]}>{statusNote[request.status]}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[Type.labelSM, styles.muted]}>Faculty</Text>
                    <Text style={[Type.bodySM, styles.detailText]}>{request.faculty || 'Not recorded'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[Type.labelSM, styles.muted]}>Reason</Text>
                    <Text style={[Type.bodySM, styles.detailText]}>{request.reason}</Text>
                  </View>
                  {request.adminDocumentId ? (
                    <View style={styles.receiptBox}>
                      <Text style={[Type.labelSM, styles.muted]}>Registry tracking reference</Text>
                      <Text style={Type.codeSmall}>{request.adminDocumentId}</Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </Card>
          );
        })}

        {mine.length === 0 ? (
          <Card style={styles.empty}>
            <Icon name="description" size={24} color={Palette.secondary} />
            <Text style={[Type.bodySM, styles.muted]}>You have not sent a request yet.</Text>
          </Card>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: Space.sm },
  subtitle: { color: Palette.onSurfaceVariant },
  list: { gap: Space.md },
  card: { gap: Space.md },
  cardHead: { gap: Space.xs },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  title: { color: Palette.primaryDeep },
  muted: { color: Palette.onSurfaceVariant },
  detail: { gap: Space.md, paddingTop: Space.md, borderTopWidth: 1, borderTopColor: Palette.divider },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.sm,
    padding: Space.md,
    borderRadius: Layout.radiusCard,
    backgroundColor: Palette.secondaryContainerSoft,
  },
  noteText: { flex: 1, color: Palette.onSecondaryContainer, lineHeight: 20 },
  detailRow: { gap: Space.xs },
  detailText: { color: Palette.onSurface },
  receiptBox: { gap: Space.xs, padding: Space.md, borderRadius: Layout.radiusCard, backgroundColor: Palette.surfaceLow },
  empty: { alignItems: 'center', gap: Space.sm, paddingVertical: Space.xxl },
});
