import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  CustodyEvent,
  DocumentRequest,
  NewDocument,
  NewDocumentRequest,
  NewStaffFile,
  RequestStatus,
  seedDocuments,
  seedRequests,
  seedStaffFiles,
  stages,
  StaffFile,
  TrackedDocument,
} from '@/data/documents';

const STORAGE_KEY = '@edufileflow/workflow/v2';
const LEGACY_STORAGE_KEY = '@edufileflow/tracked-documents/v1';

type Handoff = { place: string; by: string; note?: string };

type WorkflowState = {
  documents: TrackedDocument[];
  staffFiles: StaffFile[];
  requests: DocumentRequest[];
};

type DocumentsContextValue = {
  documents: TrackedDocument[];
  staffFiles: StaffFile[];
  requests: DocumentRequest[];
  ready: boolean;
  addDocument: (input: NewDocument) => TrackedDocument;
  recordHandoff: (id: string, handoff: Handoff) => void;
  markCollected: (id: string) => void;
  resetDocuments: () => void;
  resetWorkflow: () => void;
  addStaffFile: (input: NewStaffFile) => StaffFile;
  passStaffFileToAdmin: (id: string, handoff?: Partial<Handoff>) => TrackedDocument;
  addRequest: (input: NewDocumentRequest) => DocumentRequest;
  updateRequestStatus: (id: string, status: RequestStatus) => void;
  convertRequestToDocument: (id: string) => TrackedDocument;
};

const DocumentsContext = createContext<DocumentsContextValue | null>(null);

const emptyWorkflow: WorkflowState = { documents: [], staffFiles: [], requests: [] };

const freshWorkflow = (): WorkflowState => ({
  documents: seedDocuments(),
  staffFiles: seedStaffFiles(),
  requests: seedRequests(),
});

const makeId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const makeEvent = (title: string, handoff: Handoff): CustodyEvent => ({
  id: makeId('evt'),
  at: new Date().toISOString(),
  title,
  place: handoff.place.trim(),
  by: handoff.by.trim(),
  note: handoff.note?.trim() || undefined,
});

function isWorkflow(value: unknown): value is WorkflowState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<WorkflowState>;
  return (
    Array.isArray(candidate.documents) &&
    Array.isArray(candidate.staffFiles) &&
    Array.isArray(candidate.requests)
  );
}

export function DocumentsProvider({ children }: { children: React.ReactNode }) {
  const [workflow, setWorkflow] = useState<WorkflowState>(emptyWorkflow);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(async (raw) => {
        if (!mounted) return;
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (isWorkflow(parsed)) {
              setWorkflow(parsed);
              return;
            }
          } catch {
            // Fall through to seeds if the saved workflow is unreadable.
          }
        }

        const legacy = await AsyncStorage.getItem(LEGACY_STORAGE_KEY);
        if (!mounted) return;
        if (legacy) {
          try {
            const parsed = JSON.parse(legacy);
            if (Array.isArray(parsed)) {
              setWorkflow({
                documents: parsed as TrackedDocument[],
                staffFiles: seedStaffFiles(),
                requests: seedRequests(),
              });
              return;
            }
          } catch {
            // Fall through to seeds.
          }
        }
        setWorkflow(freshWorkflow());
      })
      .catch(() => {
        if (mounted) setWorkflow(freshWorkflow());
      })
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(workflow)).catch(() => {
      // Tracking still works in memory if storage is unavailable.
    });
  }, [workflow, ready]);

  const addDocument = useCallback((input: NewDocument): TrackedDocument => {
    const now = new Date().toISOString();
    const document: TrackedDocument = {
      id: makeId('doc'),
      reference: input.reference.trim() || `CAT-2026-NEW-${String(Date.now()).slice(-4)}`,
      title: input.title.trim() || 'Academic document',
      student: input.student.trim(),
      matricule: input.matricule.trim(),
      faculty: input.faculty.trim(),
      type: input.type.trim() || 'Document',
      source: input.source ?? 'Registry',
      staffFileId: input.staffFileId,
      requestId: input.requestId,
      stage: 0,
      collected: false,
      updatedAt: now,
      events: [
        {
          id: makeId('evt'),
          at: now,
          title: stages[0].title,
          place: 'Central Registry, Big Mankon',
          by: input.source === 'Staff filing' ? 'Staff desk' : 'Registry desk',
          note:
            input.source === 'Student request'
              ? 'Student retrieval request received and logged.'
              : input.source === 'Staff filing'
                ? 'Staff file received from the faculty desk.'
                : 'Request received and logged.',
        },
      ],
    };
    setWorkflow((current) => ({ ...current, documents: [document, ...current.documents] }));
    return document;
  }, []);

  const recordHandoff = useCallback((id: string, handoff: Handoff) => {
    setWorkflow((current) => ({
      ...current,
      documents: current.documents.map((document) => {
        if (document.id !== id || document.collected || document.stage >= stages.length - 1) return document;
        const nextStage = document.stage + 1;
        return {
          ...document,
          stage: nextStage,
          updatedAt: new Date().toISOString(),
          events: [makeEvent(stages[nextStage].title, handoff), ...document.events],
        };
      }),
    }));
  }, []);

  const markCollected = useCallback((id: string) => {
    setWorkflow((current) => ({
      ...current,
      documents: current.documents.map((document) => {
        if (document.id !== id || document.collected) return document;
        return {
          ...document,
          collected: true,
          updatedAt: new Date().toISOString(),
          events: [
            makeEvent('Collected', { place: 'Registry Counter 2, Big Mankon', by: 'Student / proxy' }),
            ...document.events,
          ],
        };
      }),
    }));
  }, []);

  const resetWorkflow = useCallback(() => setWorkflow(freshWorkflow()), []);
  const resetDocuments = resetWorkflow;

  const addStaffFile = useCallback((input: NewStaffFile): StaffFile => {
    const now = new Date().toISOString();
    const file: StaffFile = {
      id: makeId('file'),
      reference: input.reference?.trim() || `STF-2026-NEW-${String(Date.now()).slice(-4)}`,
      title: input.title.trim() || 'Staff file',
      category: input.category.trim() || 'Other',
      owner: input.owner.trim(),
      department: input.department.trim(),
      location: input.location.trim(),
      note: input.note?.trim() || undefined,
      updatedAt: now,
      status: 'Stored',
    };
    setWorkflow((current) => ({ ...current, staffFiles: [file, ...current.staffFiles] }));
    return file;
  }, []);

  const passStaffFileToAdmin = useCallback(
    (id: string, handoff?: Partial<Handoff>): TrackedDocument => {
      const file = workflow.staffFiles.find((item) => item.id === id);
      if (!file) throw new Error('Staff file not found');
      if (file.status !== 'Stored') throw new Error('This file has already been passed to the registry');

      const now = new Date().toISOString();
      const suffix = file.reference.split('-').filter(Boolean).slice(-1)[0] ?? String(Date.now()).slice(-4);
      const created: TrackedDocument = {
        id: makeId('doc'),
        reference: `CAT-2026-STF-${suffix}`,
        title: file.title,
        student: file.owner || 'Staff desk',
        matricule: '',
        faculty: file.department || 'Faculty desk',
        type: file.category,
        source: 'Staff filing',
        staffFileId: file.id,
        stage: 0,
        collected: false,
        updatedAt: now,
        dueAt: new Date(Date.now() + 72 * 3_600_000).toISOString(),
        events: [
          makeEvent(stages[0].title, {
            place: handoff?.place || 'Central Registry, Big Mankon',
            by: handoff?.by || file.owner || 'Staff desk',
            note: handoff?.note || `Staff file ${file.reference} received from ${file.department || 'the faculty desk'}.`,
          }),
        ],
      };

      setWorkflow((current) => ({
        ...current,
        staffFiles: current.staffFiles.map((item) =>
          item.id === id
            ? {
                ...item,
                status: 'Passed to administration',
                handedOverAt: now,
                adminDocumentId: created.id,
                updatedAt: now,
              }
            : item,
        ),
        documents: [created, ...current.documents],
      }));
      return created;
    },
    [workflow.staffFiles],
  );

  const addRequest = useCallback((input: NewDocumentRequest): DocumentRequest => {
    const now = new Date().toISOString();
    const request: DocumentRequest = {
      id: makeId('req'),
      reference: `REQ-2026-STU-${String(Date.now()).slice(-4)}`,
      document: input.document.trim() || 'Academic document',
      type: input.type.trim() || 'Document',
      student: input.student.trim(),
      matricule: input.matricule.trim(),
      faculty: input.faculty.trim(),
      reason: input.reason?.trim() || 'No reason supplied.',
      source: 'Student portal',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    };
    setWorkflow((current) => ({ ...current, requests: [request, ...current.requests] }));
    return request;
  }, []);

  const updateRequestStatus = useCallback((id: string, status: RequestStatus) => {
    const now = new Date().toISOString();
    setWorkflow((current) => ({
      ...current,
      requests: current.requests.map((request) =>
        request.id === id ? { ...request, status, updatedAt: now } : request,
      ),
      documents: current.documents.map((document) => {
        const request = current.requests.find((item) => item.id === id);
        if (status !== 'Released' || !request || document.id !== request.adminDocumentId || document.collected) {
          return document;
        }
        return {
          ...document,
          collected: true,
          updatedAt: now,
          events: [
            makeEvent('Collected', { place: 'Registry Counter 2, Big Mankon', by: `${request.student} / proxy` }),
            ...document.events,
          ],
        };
      }),
    }));
  }, []);

  const convertRequestToDocument = useCallback(
    (id: string): TrackedDocument => {
      const request = workflow.requests.find((item) => item.id === id);
      if (!request) throw new Error('Request not found');
      if (request.adminDocumentId) throw new Error('This request already has a tracked file');

      const created = addDocument({
        reference: '',
        title: request.document,
        student: request.student,
        matricule: request.matricule,
        faculty: request.faculty,
        type: request.type,
        source: 'Student request',
        requestId: request.id,
      });
      const now = new Date().toISOString();
      setWorkflow((current) => ({
        ...current,
        requests: current.requests.map((item) =>
          item.id === id
            ? { ...item, status: 'In review', updatedAt: now, adminDocumentId: created.id }
            : item,
        ),
      }));
      return created;
    },
    [addDocument, workflow.requests],
  );

  const value = useMemo(
    () => ({
      documents: workflow.documents,
      staffFiles: workflow.staffFiles,
      requests: workflow.requests,
      ready,
      addDocument,
      recordHandoff,
      markCollected,
      resetDocuments,
      resetWorkflow,
      addStaffFile,
      passStaffFileToAdmin,
      addRequest,
      updateRequestStatus,
      convertRequestToDocument,
    }),
    [
      workflow.documents,
      workflow.staffFiles,
      workflow.requests,
      ready,
      addDocument,
      recordHandoff,
      markCollected,
      resetDocuments,
      resetWorkflow,
      addStaffFile,
      passStaffFileToAdmin,
      addRequest,
      updateRequestStatus,
      convertRequestToDocument,
    ],
  );

  return <DocumentsContext.Provider value={value}>{children}</DocumentsContext.Provider>;
}

export function useDocuments(): DocumentsContextValue {
  const context = useContext(DocumentsContext);
  if (!context) throw new Error('useDocuments must be used inside DocumentsProvider');
  return context;
}
