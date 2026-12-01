export const stages = [
  { id: 'intake', title: 'Registry intake', short: 'Intake' },
  { id: 'faculty', title: 'Faculty review', short: 'Faculty' },
  { id: 'dean', title: "Dean's endorsement", short: 'Dean' },
  { id: 'vc', title: 'Vice-Chancellor seal', short: 'VC seal' },
  { id: 'collection', title: 'Ready for collection', short: 'Collection' },
] as const;

export type CustodyEvent = {
  id: string;
  at: string;
  title: string;
  place: string;
  by: string;
  note?: string;
};

export type DocumentSource = 'Registry' | 'Staff filing' | 'Student request';

export type TrackedDocument = {
  id: string;
  reference: string;
  title: string;
  student: string;
  matricule: string;
  faculty: string;
  type: string;
  stage: number;
  collected: boolean;
  updatedAt: string;
  dueAt?: string;
  source?: DocumentSource;
  staffFileId?: string;
  requestId?: string;
  events: CustodyEvent[];
};

export type NewDocument = {
  reference: string;
  title: string;
  student: string;
  matricule: string;
  faculty: string;
  type: string;
  source?: DocumentSource;
  staffFileId?: string;
  requestId?: string;
};

export type StaffFileStatus = 'Stored' | 'Passed to administration';

export type StaffFile = {
  id: string;
  reference: string;
  title: string;
  category: string;
  owner: string;
  department: string;
  location: string;
  note?: string;
  updatedAt: string;
  status: StaffFileStatus;
  handedOverAt?: string;
  adminDocumentId?: string;
};

export type NewStaffFile = {
  reference?: string;
  title: string;
  category: string;
  owner: string;
  department: string;
  location: string;
  note?: string;
};

export type RequestStatus = 'Pending' | 'In review' | 'Ready' | 'Released';

export type DocumentRequest = {
  id: string;
  reference: string;
  document: string;
  type: string;
  student: string;
  matricule: string;
  faculty: string;
  reason: string;
  source: 'Student portal' | 'Staff desk';
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  adminDocumentId?: string;
};

export type NewDocumentRequest = {
  document: string;
  type: string;
  student: string;
  matricule: string;
  faculty: string;
  reason?: string;
};

const hoursFromNow = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();
const hoursAgo = (hours: number) => hoursFromNow(-hours);

const event = (
  id: string,
  title: string,
  place: string,
  by: string,
  hours: number,
  note?: string,
): CustodyEvent => ({ id, title, place, by, at: hoursAgo(hours), note });

export function seedDocuments(): TrackedDocument[] {
  return [
    {
      id: 'doc-8842',
      reference: 'CAT-2026-FST-8842',
      title: 'Official academic transcript',
      student: 'Nformi Kenneth Shey',
      matricule: 'CAT-22U-0492',
      faculty: 'Faculty of Science & Technology',
      type: 'Transcript',
      source: 'Registry',
      stage: 2,
      collected: false,
      updatedAt: hoursAgo(3),
      dueAt: hoursFromNow(9),
      events: [
        event('e-8842-3', "Dean's endorsement", "Dean's Office, Science Complex", 'Dr. Asaba', 3, 'Waiting for the dry seal.'),
        event('e-8842-2', 'Faculty review', 'Department of Computer Science', 'Dr. Fru Emmanuel', 27, 'GPA and modules verified.'),
        event('e-8842-1', 'Registry intake', 'Central Registry, Big Mankon', 'Mrs. Bih Judith', 51, 'Fee receipt verified.'),
      ],
    },
    {
      id: 'doc-088',
      reference: 'CAT-2026-HMS-088',
      title: 'Bachelor degree attestation',
      student: 'Lum Brenda Che',
      matricule: 'CAT-21H-0184',
      faculty: 'Faculty of Health & Medical Sciences',
      type: 'Degree attestation',
      source: 'Registry',
      stage: 3,
      collected: false,
      updatedAt: hoursAgo(6),
      dueAt: hoursFromNow(20),
      events: [
        event('e-088-4', 'Vice-Chancellor seal', 'VC Secretariat, Main Hall', 'Registry liaison', 6, 'In the signing queue.'),
        event('e-088-3', "Dean's endorsement", "Dean's Office, St. Luke Complex", 'Prof. Tih', 24),
        event('e-088-2', 'Faculty review', 'Nursing Department', 'Dr. Nchanji', 46, 'Internship clearance confirmed.'),
        event('e-088-1', 'Registry intake', 'Central Registry, Big Mankon', 'Mrs. Bih Judith', 70),
      ],
    },
    {
      id: 'doc-114',
      reference: 'CAT-2026-HND-114',
      title: 'Higher National Diploma certificate',
      student: 'Tanjong Elvis Mbah',
      matricule: 'CAT-23B-0912',
      faculty: 'HND Programs Division',
      type: 'HND certificate',
      source: 'Registry',
      stage: 1,
      collected: false,
      updatedAt: hoursAgo(52),
      dueAt: hoursAgo(4),
      events: [
        event('e-114-2', 'Faculty review', 'HND Coordination Office', 'Mr. Tchoumi', 52, 'Awaiting fee audit from Bursar.'),
        event('e-114-1', 'Registry intake', 'Central Registry, Big Mankon', 'Mrs. Bih Judith', 74),
      ],
    },
    {
      id: 'doc-311',
      reference: 'CAT-2026-BUM-311',
      title: 'Clearance quitus and library exit form',
      student: 'Anebga Pascal Tebra',
      matricule: 'CAT-24C-0311',
      faculty: 'Faculty of Business & Management',
      type: 'Clearance',
      source: 'Registry',
      stage: 4,
      collected: false,
      updatedAt: hoursAgo(2),
      events: [
        event('e-311-5', 'Ready for collection', 'Registry Counter 2, Big Mankon', 'Registry desk', 2, 'Bring the original student ID.'),
        event('e-311-4', 'Vice-Chancellor seal', 'VC Secretariat, Main Hall', 'Registry liaison', 20),
        event('e-311-3', "Dean's endorsement", "Dean's Office, Cardinal Tumi Pavilion", 'Prof. Njoya', 30),
        event('e-311-2', 'Faculty review', 'Accounting & Finance Department', 'Dr. Mbah', 48),
        event('e-311-1', 'Registry intake', 'Central Registry, Big Mankon', 'Mrs. Bih Judith', 72),
      ],
    },
    {
      id: 'doc-207',
      reference: 'CAT-2026-ENG-207',
      title: 'Final deliberation minutes',
      student: 'Ngwa Divine Tanyi',
      matricule: 'CAT-20E-0771',
      faculty: 'Faculty of Engineering',
      type: 'Deliberation minutes',
      source: 'Registry',
      stage: 0,
      collected: false,
      updatedAt: hoursAgo(1),
      dueAt: hoursFromNow(36),
      events: [
        event('e-207-1', 'Registry intake', 'Central Registry, Big Mankon', 'Mrs. Bih Judith', 1, 'Minutes received in a sealed envelope.'),
      ],
    },
  ];
}

export function seedStaffFiles(): StaffFile[] {
  return [
    {
      id: 'file-01',
      reference: 'STF-2026-FST-018',
      title: 'Level 300 course outlines and assessment scripts',
      category: 'Course file',
      owner: 'Dr. Fru Emmanuel',
      department: 'Department of Computer Science',
      location: 'Cabinet B · Shelf 2 · Box 14',
      note: 'Sorted by module code; 2026/27 first semester.',
      updatedAt: hoursAgo(4),
      status: 'Stored',
    },
    {
      id: 'file-02',
      reference: 'STF-2026-HMS-044',
      title: 'Nursing internship evaluation dossiers',
      category: 'Student records',
      owner: 'Dr. Nchanji',
      department: 'Nursing Department',
      location: 'St. Luke Complex · Room 12 · Shelf C',
      note: 'Includes signed supervisor forms.',
      updatedAt: hoursAgo(28),
      status: 'Stored',
    },
    {
      id: 'file-03',
      reference: 'STF-2026-BUM-009',
      title: 'Departmental board minutes and attendance register',
      category: 'Minutes',
      owner: 'Prof. Njoya',
      department: 'Accounting & Finance Department',
      location: 'Cardinal Tumi Pavilion · Archive 1',
      updatedAt: hoursAgo(9),
      status: 'Stored',
    },
    {
      id: 'file-04',
      reference: 'STF-2026-ENG-031',
      title: 'Final year project defense packets',
      category: 'Research dossier',
      owner: 'Ngwa Divine Tanyi',
      department: 'Faculty of Engineering',
      location: 'Workshop Annex · Cabinet 4',
      note: 'Passed to Central Registry for record copying.',
      updatedAt: hoursAgo(20),
      status: 'Passed to administration',
      handedOverAt: hoursAgo(20),
      adminDocumentId: 'doc-207',
    },
  ];
}

export function seedRequests(): DocumentRequest[] {
  return [
    {
      id: 'req-001',
      reference: 'REQ-2026-STU-201',
      document: 'Official academic transcript',
      type: 'Transcript',
      student: 'Achebe Chinedu',
      matricule: 'CAT-23F-0217',
      faculty: 'Faculty of Science & Technology',
      reason: 'Postgraduate application deadline.',
      source: 'Student portal',
      status: 'Pending',
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(2),
    },
    {
      id: 'req-002',
      reference: 'REQ-2026-STU-202',
      document: 'Bachelor degree attestation',
      type: 'Degree attestation',
      student: 'Fon Grace Njeri',
      matricule: 'CAT-21H-0338',
      faculty: 'Faculty of Health & Medical Sciences',
      reason: 'Employer verification requirement.',
      source: 'Student portal',
      status: 'In review',
      createdAt: hoursAgo(19),
      updatedAt: hoursAgo(5),
    },
  ];
}

export function documentStatus(document: TrackedDocument): 'Collected' | 'Ready' | 'Delayed' | 'In progress' {
  if (document.collected) return 'Collected';
  if (document.stage >= stages.length - 1) return 'Ready';
  if (document.dueAt && new Date(document.dueAt).getTime() < Date.now()) return 'Delayed';
  return 'In progress';
}

export function requestMatches(request: DocumentRequest, needle: string) {
  const query = needle.toLowerCase().trim();
  if (!query) return true;
  return [request.reference, request.document, request.student, request.matricule, request.faculty]
    .some((value) => value.toLowerCase().includes(query));
}
