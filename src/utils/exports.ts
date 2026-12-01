import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { documentStatus, stages, TrackedDocument } from '@/data/documents';
import { hoursSince } from '@/utils/documents';

export type ExportKind = 'register' | 'audit' | 'dossier';

export type ExportResult = {
  filename: string;
  shared: boolean;
  uri?: string;
};

const reportNames: Record<ExportKind, string> = {
  register: 'Daily register',
  audit: 'Audit report',
  dossier: 'Audit dossier',
};

function csvCell(value: unknown) {
  const text = String(value ?? '');
  // Neutralize spreadsheet formula injection while keeping the value readable.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function csvRow(values: unknown[]) {
  return values.map(csvCell).join(',');
}

function custodyTrail(document: TrackedDocument) {
  return document.events
    .map((event) => `${event.at} | ${event.title} | ${event.place} | ${event.by}${event.note ? ` | ${event.note}` : ''}`)
    .join(' || ');
}

function buildCsv(documents: TrackedDocument[], kind: ExportKind) {
  const active = documents.filter((document) => !document.collected);
  const delayed = documents.filter((document) => documentStatus(document) === 'Delayed');
  const ready = documents.filter((document) => documentStatus(document) === 'Ready');
  const collected = documents.filter((document) => document.collected);
  const generatedAt = new Date().toISOString();

  return [
    csvRow(['EduFileFlow', reportNames[kind]]),
    csvRow(['Generated', generatedAt]),
    csvRow(['Records', documents.length]),
    csvRow(['Active', active.length]),
    csvRow(['Past target', delayed.length]),
    csvRow(['Ready for collection', ready.length]),
    csvRow(['Collected', collected.length]),
    '',
    csvRow([
      'Reference',
      'Document',
      'Student',
      'Matricule',
      'Faculty or desk',
      'Type',
      'Status',
      'Stage',
      'Hours since update',
      'Last update',
      'Current desk',
      'Handled by',
      'Custody trail',
    ]),
    ...documents.map((document) =>
      csvRow([
        document.reference,
        document.title,
        document.student,
        document.matricule,
        document.faculty,
        document.type,
        documentStatus(document),
        `${Math.min(document.stage + 1, stages.length)}/${stages.length}`,
        hoursSince(document.updatedAt),
        document.updatedAt,
        document.events[0]?.place ?? '',
        document.events[0]?.by ?? '',
        custodyTrail(document),
      ]),
    ),
  ].join('\r\n');
}

function exportFilename(kind: ExportKind) {
  const day = new Date().toISOString().slice(0, 10);
  return `edufileflow-${kind}-${day}.csv`;
}

async function downloadOnWeb(contents: string, filename: string) {
  if (typeof document === 'undefined') {
    throw new Error('File download is not available in this browser.');
  }
  const blob = new Blob([contents], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportDocumentsCsv(
  documents: TrackedDocument[],
  kind: ExportKind,
): Promise<ExportResult> {
  const filename = exportFilename(kind);
  const contents = `\uFEFF${buildCsv(documents, kind)}`;

  if (Platform.OS === 'web') {
    await downloadOnWeb(contents, filename);
    return { filename, shared: true };
  }

  const file = new File(Paths.cache, filename);
  file.create({ overwrite: true });
  await file.write(contents);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      dialogTitle: reportNames[kind],
      mimeType: 'text/csv',
    });
  }

  return { filename, shared: canShare, uri: file.uri };
}
