import { DocumentRequest, TrackedDocument } from '@/data/documents';

export function relativeTime(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function hoursSince(iso: string) {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000));
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function documentMatches(document: TrackedDocument, needle: string) {
  const query = needle.toLowerCase().trim();
  if (!query) return true;
  return [document.reference, document.title, document.student, document.matricule, document.faculty]
    .some((value) => value.toLowerCase().includes(query));
}

export function requestMatches(request: DocumentRequest, needle: string) {
  const query = needle.toLowerCase().trim();
  if (!query) return true;
  return [request.reference, request.document, request.student, request.matricule, request.faculty]
    .some((value) => value.toLowerCase().includes(query));
}

export function findDocumentByCode(documents: TrackedDocument[], code: string) {
  const query = code.toLowerCase().replace(/\s+/g, '');
  if (!query) return undefined;

  return documents.find((document) => {
    const candidates = [document.reference, document.matricule, document.id].map((value) =>
      value.toLowerCase(),
    );
    return candidates.some((value) => value === query || value.includes(query) || query.includes(value));
  });
}
