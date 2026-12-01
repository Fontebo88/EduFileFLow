import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';

import { useToast } from '@/components/edufileflow/toast';
import {
  ActionButton,
  Barcode,
  Card,
  Icon,
  Pill,
  Screen,
  SegmentedProgress,
  SectionHeader,
} from '@/components/edufileflow/ui';
import { useDocuments } from '@/context/documents';
import { documentStatus, NewDocument, stages } from '@/data/documents';
import { Layout, Palette, Space, Type } from '@/constants/design';
import { documentMatches, relativeTime } from '@/utils/documents';

const filters = ['All', 'In progress', 'Delayed', 'Ready', 'Collected'] as const;
type Filter = (typeof filters)[number];

const statusTone = {
  Collected: 'success',
  Ready: 'transit',
  Delayed: 'error',
  'In progress': 'gold',
} as const;

const emptyDraft: NewDocument = {
  reference: '',
  title: '',
  student: '',
  matricule: '',
  faculty: '',
  type: 'Transcript',
};

function Field({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={[Type.labelSM, styles.fieldLabel]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Palette.outline}
        style={styles.input}
      />
    </View>
  );
}

export default function TrackingScreen() {
  const { documents, addDocument, recordHandoff, markCollected, resetDocuments } = useDocuments();
  const { showToast } = useToast();
  const params = useLocalSearchParams<{ document?: string; q?: string; focus?: string }>();
  const requestedId = typeof params.document === 'string' ? params.document : undefined;
  const requestedQuery = typeof params.q === 'string' ? params.q : undefined;
  const focusRequest = typeof params.focus === 'string' ? params.focus : undefined;
  const searchRef = useRef<TextInputInstance>(null);

  const [query, setQuery] = useState(requestedQuery ?? '');
  const [filter, setFilter] = useState<Filter>('All');
  const [expandedOverride, setExpandedOverride] = useState<{ request: string; value: string | null } | null>(null);
  const expandedId = expandedOverride?.request === (requestedId ?? '')
    ? expandedOverride.value
    : requestedId ?? null;

  const setExpanded = (value: string | null) =>
    setExpandedOverride({ request: requestedId ?? '', value });
  const [showAddForm, setShowAddForm] = useState(false);
  const [draft, setDraft] = useState<NewDocument>(emptyDraft);
  const [handoff, setHandoff] = useState({ place: '', by: '', note: '' });

  useEffect(() => {
    if (focusRequest) searchRef.current?.focus();
  }, [focusRequest]);

  const visible = useMemo(
    () =>
      documents.filter((document) => {
        const matchesFilter = filter === 'All' || documentStatus(document) === filter;
        return matchesFilter && documentMatches(document, query);
      }),
    [documents, filter, query],
  );

  const updateDraft = (key: keyof NewDocument, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const submitNewDocument = () => {
    if (!draft.title.trim() || !draft.student.trim()) {
      showToast('Add a document title and student name to continue');
      return;
    }
    const created = addDocument(draft);
    setExpanded(created.id);
    setDraft(emptyDraft);
    setShowAddForm(false);
    setFilter('All');
    setQuery('');
    showToast(`${created.reference} is now being tracked`);
  };

  const submitHandoff = (id: string) => {
    if (!handoff.place.trim() || !handoff.by.trim()) {
      showToast('Enter the receiving desk and the officer’s name');
      return;
    }
    recordHandoff(id, handoff);
    setHandoff({ place: '', by: '', note: '' });
    showToast('Custody handoff recorded in the document trail');
  };

  const restoreSamples = () => {
    resetDocuments();
    setQuery('');
    setFilter('All');
    setExpanded(null);
    setHandoff({ place: '', by: '', note: '' });
    showToast('Sample records restored');
  };

  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.heading}>
        <Text style={Type.headlineLG}>Document tracking</Text>
        <Text style={[Type.bodySM, styles.subtitle]}>
          Follow every file from the registry desk to the student’s hand.
        </Text>
      </View>

      <ActionButton
        label={showAddForm ? 'Close new document form' : 'Track a new document'}
        icon={showAddForm ? 'close' : 'add'}
        variant={showAddForm ? 'secondary' : 'primary'}
        onPress={() => setShowAddForm((open) => !open)}
      />

      {showAddForm ? (
        <Card style={styles.formCard}>
          <Text style={Type.headlineXS}>Register a document</Text>
          <Field label="Reference (optional)" value={draft.reference} onChangeText={(v) => updateDraft('reference', v)} placeholder="CAT-2026-FST-9001" />
          <Field label="Document" value={draft.title} onChangeText={(v) => updateDraft('title', v)} placeholder="Official academic transcript" />
          <Field label="Student" value={draft.student} onChangeText={(v) => updateDraft('student', v)} placeholder="Full name" />
          <Field label="Matricule" value={draft.matricule} onChangeText={(v) => updateDraft('matricule', v)} placeholder="CAT-22U-0492" />
          <Field label="Faculty or desk" value={draft.faculty} onChangeText={(v) => updateDraft('faculty', v)} placeholder="Faculty of Science & Technology" />
          <Field label="Document type" value={draft.type} onChangeText={(v) => updateDraft('type', v)} placeholder="Transcript" />
          <ActionButton label="Start tracking" icon="check" variant="primary" onPress={submitNewDocument} />
        </Card>
      ) : null}

      <View style={styles.controls}>
        <View style={styles.searchBox}>
          <Icon name="search" size={19} color={Palette.secondary} style={styles.searchIcon} />
          <TextInput
            ref={searchRef}
            value={query}
            onChangeText={setQuery}
            placeholder="Search reference, student or matricule"
            placeholderTextColor={Palette.outline}
            style={styles.searchInput}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          {filters.map((item) => (
            <Pill
              key={item}
              label={item}
              tone={filter === item ? 'primary' : 'neutral'}
              uppercase={false}
              onPress={() => setFilter(item)}
            />
          ))}
        </ScrollView>
      </View>

      <SectionHeader
        title="Tracked documents"
        subtitle={`${visible.length} of ${documents.length} records shown`}
      />

      <View style={styles.list}>
        {visible.map((document) => {
          const status = documentStatus(document);
          const expanded = expandedId === document.id;
          const stage = stages[Math.min(document.stage, stages.length - 1)];

          return (
            <Card key={document.id} style={styles.documentCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => {
                  setExpanded(expanded ? null : document.id);
                  setHandoff({ place: '', by: '', note: '' });
                }}
                style={styles.cardHead}>
                <View style={styles.cardTop}>
                  <Text style={Type.codeSmall}>{document.reference}</Text>
                  <Pill label={status} tone={statusTone[status]} small uppercase={false} />
                </View>
                <Text style={Type.headlineXS}>{document.title}</Text>
                <Text style={[Type.bodySM, styles.student]}>
                  {document.student} · {document.matricule}
                </Text>
                <View style={styles.stageRow}>
                  <Text style={[Type.labelSM, styles.stageLabel]}>
                    {document.collected ? 'Collected' : stage.title}
                  </Text>
                  <Text style={Type.labelSM}>
                    Stage {Math.min(document.stage + 1, stages.length)} of {stages.length}
                  </Text>
                </View>
                <SegmentedProgress
                  total={stages.length}
                  current={document.stage}
                  collected={document.collected}
                />
              </Pressable>

              {expanded ? (
                <View style={styles.detail}>
                  <View style={styles.detailMeta}>
                    <View style={styles.metaLine}>
                      <Icon name="apartment" size={15} color={Palette.secondary} />
                      <Text style={[Type.bodySM, styles.metaText]}>{document.faculty || 'Registry'}</Text>
                    </View>
                    <View style={styles.metaLine}>
                      <Icon name="schedule" size={15} color={Palette.secondary} />
                      <Text style={[Type.bodySM, styles.metaText]}>
                        Last update {relativeTime(document.updatedAt)}
                      </Text>
                    </View>
                  </View>

                  <Text style={[Type.labelMD, styles.detailTitle]}>Custody trail</Text>
                  <View style={styles.timeline}>
                    {document.events.map((entry, index) => (
                      <View key={entry.id} style={styles.eventRow}>
                        <View style={styles.eventRail}>
                          <View style={[styles.eventNode, index === 0 && styles.eventNodeCurrent]} />
                          {index < document.events.length - 1 ? <View style={styles.eventLine} /> : null}
                        </View>
                        <View style={styles.eventBody}>
                          <View style={styles.eventTop}>
                            <Text style={[Type.labelMD, styles.eventTitle]}>{entry.title}</Text>
                            <Text style={Type.bodyXS}>{relativeTime(entry.at)}</Text>
                          </View>
                          <Text style={[Type.bodySM, styles.eventPlace]}>{entry.place}</Text>
                          <Text style={[Type.bodyXS, styles.eventBy]}>Handled by {entry.by}</Text>
                          {entry.note ? <Text style={[Type.bodySM, styles.eventNote]}>{entry.note}</Text> : null}
                        </View>
                      </View>
                    ))}
                  </View>

                  {!document.collected && document.stage < stages.length - 1 ? (
                    <View style={styles.handoffBox}>
                      <Text style={[Type.labelMD, styles.detailTitle]}>Record a handoff</Text>
                      <Field
                        label="Receiving desk"
                        value={handoff.place}
                        onChangeText={(value) => setHandoff((current) => ({ ...current, place: value }))}
                        placeholder="Dean's Office, Science Complex"
                      />
                      <Field
                        label="Officer receiving"
                        value={handoff.by}
                        onChangeText={(value) => setHandoff((current) => ({ ...current, by: value }))}
                        placeholder="Name and role"
                      />
                      <Field
                        label="Note (optional)"
                        value={handoff.note}
                        onChangeText={(value) => setHandoff((current) => ({ ...current, note: value }))}
                        placeholder="Seal applied, receipt attached..."
                      />
                      <ActionButton
                        label="Log handoff and advance"
                        icon="swap-horiz"
                        variant="primary"
                        onPress={() => submitHandoff(document.id)}
                      />
                    </View>
                  ) : null}

                  {!document.collected && document.stage >= stages.length - 1 ? (
                    <ActionButton
                      label="Mark as collected"
                      icon="check-circle"
                      variant="primary"
                      onPress={() => {
                        markCollected(document.id);
                        showToast(`${document.reference} marked as collected`);
                      }}
                    />
                  ) : null}
                </View>
              ) : null}
            </Card>
          );
        })}

        {visible.length === 0 ? (
          <Card style={styles.empty}>
            <Icon name="search-off" size={24} color={Palette.secondary} />
            <Text style={[Type.bodySM, styles.emptyText]}>No documents match this search or filter.</Text>
          </Card>
        ) : null}
      </View>

      <Card style={styles.slipCard}>
        <View style={styles.slipHead}>
          <Text style={Type.headlineXS}>Dispatch slip</Text>
          <Text style={Type.codeSmall}>{documents[0]?.reference ?? 'CATUC-REGISTRY'}</Text>
        </View>
        <Barcode />
        <Text style={[Type.bodyXS, styles.slipNote]}>
          Present the slip and the original student ID at Registry Counter 2, Big Mankon.
        </Text>
      </Card>

      <Pressable accessibilityRole="button" onPress={restoreSamples} style={styles.reset}>
        <Text style={[Type.bodyXS, styles.resetText]}>Restore sample records</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: Space.sm },
  subtitle: { color: Palette.onSurfaceVariant },
  formCard: { gap: Space.md },
  controls: { gap: Space.md },
  searchBox: { position: 'relative', justifyContent: 'center' },
  searchIcon: { position: 'absolute', left: Space.lg, zIndex: 1 },
  searchInput: {
    height: 48,
    paddingLeft: 44,
    paddingRight: Space.lg,
    borderRadius: Layout.radiusSm,
    backgroundColor: Palette.surfaceLowest,
    borderWidth: 1,
    borderColor: Palette.hairline,
    fontFamily: Type.bodySM.fontFamily,
    fontSize: 14,
    color: Palette.onSurface,
  },
  filterRow: { gap: Space.sm, paddingRight: Layout.gutter },
  list: { gap: Space.md },
  documentCard: { gap: Space.md },
  cardHead: { gap: Space.sm },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  student: { color: Palette.onSurfaceVariant },
  stageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  stageLabel: { color: Palette.primary, fontWeight: '600' },
  detail: { gap: Space.md, paddingTop: Space.md, borderTopWidth: 1, borderTopColor: Palette.divider },
  detailMeta: { gap: Space.sm },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  metaText: { color: Palette.onSurfaceVariant },
  detailTitle: { color: Palette.primaryDeep },
  timeline: { gap: Space.md },
  eventRow: { flexDirection: 'row', gap: Space.md },
  eventRail: { width: 12, alignItems: 'center' },
  eventNode: { width: 9, height: 9, borderRadius: 5, backgroundColor: Palette.outlineVariant },
  eventNodeCurrent: { backgroundColor: Palette.primary },
  eventLine: { flex: 1, width: 1, backgroundColor: Palette.hairline, marginTop: Space.xs },
  eventBody: { flex: 1, minWidth: 0, gap: 2 },
  eventTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: Space.sm },
  eventTitle: { flexShrink: 1, color: Palette.onSurface },
  eventPlace: { color: Palette.onSurfaceVariant },
  eventBy: { color: Palette.secondary },
  eventNote: { marginTop: Space.xs, padding: Space.sm, borderRadius: Layout.radiusSm, backgroundColor: Palette.surfaceLow },
  handoffBox: { gap: Space.md, padding: Space.md, borderRadius: Layout.radiusCard, backgroundColor: Palette.surfaceLow },
  field: { gap: Space.xs },
  fieldLabel: { color: Palette.onSurfaceVariant },
  input: {
    minHeight: 44,
    paddingHorizontal: Space.md,
    borderRadius: Layout.radiusSm,
    backgroundColor: Palette.surfaceLowest,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    fontFamily: Type.bodySM.fontFamily,
    fontSize: 14,
    color: Palette.onSurface,
  },
  empty: { alignItems: 'center', gap: Space.sm, paddingVertical: Space.xxl },
  emptyText: { color: Palette.onSurfaceVariant, textAlign: 'center' },
  slipCard: { gap: Space.md, alignItems: 'center' },
  slipHead: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  slipNote: { textAlign: 'center', color: Palette.onSurfaceVariant },
  reset: { alignSelf: 'center', paddingVertical: Space.sm },
  resetText: { color: Palette.secondary },
});
