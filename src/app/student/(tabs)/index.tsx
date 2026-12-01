import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useToast } from '@/components/edufileflow/toast';
import { ActionButton, Card, Icon, Pill, Screen, SectionHeader } from '@/components/edufileflow/ui';
import { STUDENT_PORTAL_ROUTE } from '@/constants/config';
import { Layout, Palette, Space, Type } from '@/constants/design';
import { useDocuments } from '@/context/documents';

const documentTypes = [
  { label: 'Transcript', document: 'Official academic transcript' },
  { label: 'Attestation', document: 'Bachelor degree attestation' },
  { label: 'Certificate', document: 'Higher National Diploma certificate' },
  { label: 'Clearance', document: 'Clearance quitus and library exit form' },
  { label: 'Minutes', document: 'Final deliberation minutes' },
];

const emptyDraft = {
  document: 'Official academic transcript',
  type: 'Transcript',
  student: '',
  matricule: '',
  faculty: '',
  reason: '',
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

export default function StudentRequestScreen() {
  const { addRequest } = useDocuments();
  const { showToast } = useToast();
  const [draft, setDraft] = useState(emptyDraft);
  const [lastReference, setLastReference] = useState<string | null>(null);

  const update = (key: keyof typeof emptyDraft, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const pickType = (item: (typeof documentTypes)[number]) =>
    setDraft((current) => ({ ...current, document: item.document, type: item.label }));

  const clear = () => {
    setDraft(emptyDraft);
    setLastReference(null);
    showToast('Form cleared');
  };

  const submit = () => {
    if (!draft.student.trim() || !draft.matricule.trim()) {
      showToast('Enter your full name and matricule');
      return;
    }
    const request = addRequest(draft);
    setLastReference(request.reference);
    setDraft(emptyDraft);
    showToast(`${request.reference} sent to the registry`);
  };

  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.heading}>
        <Text style={Type.headlineLG}>Request a document</Text>
        <Text style={[Type.bodySM, styles.subtitle]}>
          Ask the registry to prepare a document for collection. Your request appears in the
          administration queue immediately.
        </Text>
      </View>

      {lastReference ? (
        <Card style={styles.successCard}>
          <Icon name="check-circle" size={22} color={Palette.emerald} />
          <View style={styles.successText}>
            <Text style={[Type.headlineXS, styles.successTitle]}>{lastReference} received</Text>
            <Text style={[Type.bodySM, styles.muted]}>Track its progress under My requests.</Text>
          </View>
          <ActionButton
            compact
            label="Track"
            icon="arrow-forward"
            onPress={() => router.push('/student/requests')}
          />
        </Card>
      ) : null}

      <Card style={styles.formCard}>
        <SectionHeader
          title="Document to retrieve"
          subtitle="Choose the type, then confirm your student details."
        />

        <View style={styles.field}>
          <Text style={[Type.labelSM, styles.fieldLabel]}>Document type</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.typeRow}>
            {documentTypes.map((item) => (
              <Pill
                key={item.label}
                label={item.label}
                tone={draft.type === item.label ? 'primary' : 'neutral'}
                uppercase={false}
                onPress={() => pickType(item)}
              />
            ))}
          </ScrollView>
        </View>

        <Field
          label="Full name"
          value={draft.student}
          onChangeText={(value) => update('student', value)}
          placeholder="Achebe Chinedu"
        />
        <Field
          label="Matricule"
          value={draft.matricule}
          onChangeText={(value) => update('matricule', value)}
          placeholder="CAT-23F-0217"
        />
        <Field
          label="Faculty"
          value={draft.faculty}
          onChangeText={(value) => update('faculty', value)}
          placeholder="Faculty of Science & Technology"
        />
        <Field
          label="Reason (optional)"
          value={draft.reason}
          onChangeText={(value) => update('reason', value)}
          placeholder="Postgraduate application deadline"
        />

        <View style={styles.formActions}>
          <ActionButton label="Clear" icon="refresh" onPress={clear} />
          <ActionButton label="Send request" icon="send" variant="primary" onPress={submit} />
        </View>
      </Card>

      <Card style={styles.portalCard}>
        <Icon name="public" size={22} color={Palette.primary} />
        <View style={styles.portalText}>
          <Text style={Type.headlineXS}>Student portal simulation</Text>
          <Text style={[Type.bodySM, styles.muted]}>
            Try the separate portal screen to submit a request the same way students would.
          </Text>
        </View>
        <ActionButton
          compact
          label="Open portal"
          icon="arrow-forward"
          onPress={() => router.push(STUDENT_PORTAL_ROUTE)}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: Space.sm },
  subtitle: { color: Palette.onSurfaceVariant },
  successCard: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  successText: { flex: 1, minWidth: 0, gap: Space.xs },
  successTitle: { color: Palette.emerald },
  muted: { color: Palette.onSurfaceVariant },
  formCard: { gap: Space.md },
  field: { gap: Space.xs },
  fieldLabel: { color: Palette.onSurfaceVariant },
  input: {
    minHeight: 46,
    paddingHorizontal: Space.md,
    borderRadius: Layout.radiusSm,
    backgroundColor: Palette.surfaceLowest,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    fontFamily: Type.bodySM.fontFamily,
    fontSize: 14,
    color: Palette.onSurface,
  },
  typeRow: { gap: Space.sm, paddingRight: Layout.gutter },
  formActions: { flexDirection: 'row', gap: Space.md, marginTop: Space.sm },
  portalCard: { flexDirection: 'row', alignItems: 'flex-start', gap: Space.md },
  portalText: { flex: 1, minWidth: 0, gap: Space.xs },
});
