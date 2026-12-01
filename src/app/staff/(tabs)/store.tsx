import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useToast } from '@/components/edufileflow/toast';
import { ActionButton, Card, Icon, Pill, Screen, SectionHeader } from '@/components/edufileflow/ui';
import { Layout, Palette, Space, Type } from '@/constants/design';
import { useDocuments } from '@/context/documents';

const categories = ['Course file', 'Student records', 'Minutes', 'Research dossier', 'Personnel file', 'Other'];

const emptyDraft = {
  reference: '',
  title: '',
  category: 'Course file',
  owner: '',
  department: '',
  location: '',
  note: '',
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

export default function StaffStoreScreen() {
  const { addStaffFile } = useDocuments();
  const { showToast } = useToast();
  const [draft, setDraft] = useState(emptyDraft);
  const [lastReference, setLastReference] = useState<string | null>(null);

  const update = (key: keyof typeof emptyDraft, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const clear = () => {
    setDraft(emptyDraft);
    setLastReference(null);
    showToast('Form cleared');
  };

  const submit = () => {
    if (!draft.title.trim() || !draft.owner.trim() || !draft.location.trim()) {
      showToast('Add a title, owner and storage location');
      return;
    }
    const file = addStaffFile(draft);
    setLastReference(file.reference);
    setDraft(emptyDraft);
    showToast(`${file.reference} stored on your desk`);
  };

  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.heading}>
        <Text style={Type.headlineLG}>Store a file</Text>
        <Text style={[Type.bodySM, styles.subtitle]}>
          Register where the physical file is kept. Passed files are handed to the Central Registry.
        </Text>
      </View>

      {lastReference ? (
        <Card style={styles.successCard}>
          <Icon name="check-circle" size={22} color={Palette.emerald} />
          <View style={styles.successText}>
            <Text style={[Type.headlineXS, styles.successTitle]}>{lastReference} stored</Text>
            <Text style={[Type.bodySM, styles.muted]}>You can add another file or review your register.</Text>
          </View>
          <ActionButton compact label="View files" icon="arrow-forward" onPress={() => router.push('/staff')} />
        </Card>
      ) : null}

      <Card style={styles.formCard}>
        <SectionHeader title="File details" subtitle="Fields marked with a title, owner and location are required." />

        <Field
          label="Reference (optional)"
          value={draft.reference}
          onChangeText={(value) => update('reference', value)}
          placeholder="STF-2026-FST-018"
        />
        <Field
          label="File title"
          value={draft.title}
          onChangeText={(value) => update('title', value)}
          placeholder="Level 300 course outlines and scripts"
        />

        <View style={styles.field}>
          <Text style={[Type.labelSM, styles.fieldLabel]}>Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}>
            {categories.map((category) => (
              <Pill
                key={category}
                label={category}
                tone={draft.category === category ? 'primary' : 'neutral'}
                uppercase={false}
                onPress={() => update('category', category)}
              />
            ))}
          </ScrollView>
        </View>

        <Field
          label="Owner"
          value={draft.owner}
          onChangeText={(value) => update('owner', value)}
          placeholder="Dr. Fru Emmanuel"
        />
        <Field
          label="Department or unit"
          value={draft.department}
          onChangeText={(value) => update('department', value)}
          placeholder="Department of Computer Science"
        />
        <Field
          label="Storage location"
          value={draft.location}
          onChangeText={(value) => update('location', value)}
          placeholder="Cabinet B · Shelf 2 · Box 14"
        />
        <Field
          label="Note (optional)"
          value={draft.note}
          onChangeText={(value) => update('note', value)}
          placeholder="Sorted by module code"
        />

        <View style={styles.formActions}>
          <ActionButton label="Clear form" icon="refresh" onPress={clear} />
          <ActionButton label="Store file" icon="save" variant="primary" onPress={submit} />
        </View>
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
  categoryRow: { gap: Space.sm, paddingRight: Layout.gutter },
  formActions: { flexDirection: 'row', gap: Space.md, marginTop: Space.sm },
  formActionsChild: { flex: 1 },
});
