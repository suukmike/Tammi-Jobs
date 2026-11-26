export type PortalId = 'candidate' | 'employer' | 'admin' | 'design-system';

export type VisualDirection = 'A' | 'B';

export type ViewportMode = 'desktop' | 'mobile';

export type UiStateMode =
  | 'default'
  | 'loading'
  | 'empty'
  | 'error'
  | 'permission_denied';

export type ScreenId =
  | 'TJ-C-001'
  | 'TJ-C-002'
  | 'TJ-C-003'
  | 'TJ-C-009'
  | 'TJ-C-014'
  | 'TJ-C-018'
  | 'TJ-E-006'
  | 'TJ-E-004'
  | 'TJ-E-007'
  | 'TJ-E-011'
  | 'TJ-E-012'
  | 'TJ-E-019'
  | 'TJ-E-028'
  | 'TJ-A-002'
  | 'TJ-A-003'
  | 'TJ-A-005'
  | 'TJ-A-007'
  | 'TJ-A-014'
  | 'T10-DS';

export interface ScreenDefinition {
  id: ScreenId;
  portal: PortalId;
  title: string;
  shortTitle: string;
  wave: 'Wave 01' | 'Core MVP' | 'Foundations';
  featureRef: string;
  description: string;
  supportsMobileH5?: boolean;
}

export type JobStatus =
  | 'draft'
  | 'pending_review'
  | 'published'
  | 'revision_pending'
  | 'rejected'
  | 'expired';

export interface JobPosting {
  id: string;
  title: string;
  companyName: string;
  companyInitial: string;
  companyVerified: boolean;
  verificationSource?: string;
  location: string;
  salaryMin: number; // million VND
  salaryMax: number; // million VND
  salaryDisplay: string;
  experience: string;
  workMode: 'Tại văn phòng' | 'Hybrid' | 'Từ xa';
  industry: string;
  publishedAt: string;
  expiresInDays: number; // 0 means expired (30-day rule B-06)
  status: JobStatus;
  riskScore?: 'Thấp' | 'Trung bình' | 'Cần xem xét';
  applicantsCount: number;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  screeningQuestions: string[];
  hasPendingRevision?: boolean;
  isFirstJobByEmployer?: boolean;
}

export interface JobFilters {
  keyword: string;
  location: string;
  salaryBand: 'all' | 'under15' | '15to25' | '25to40' | 'over40';
  workMode: 'all' | 'Tại văn phòng' | 'Hybrid' | 'Từ xa';
  verifiedOnly: boolean;
}

export interface CvTemplate {
  id: string;
  code: string;
  name: string;
  styleTag: string;
  accentHex: string;
  layout: 'classic' | 'sidebar' | 'editorial' | 'compact';
  recommendedFor: string;
}

export interface CandidateCv {
  id: string;
  title: string;
  templateId: string;
  updatedAt: string;
  source: 'builder' | 'upload';
  fileName?: string;
  isSearchable: boolean; // W2-09: default false (private)
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  skills: string[];
}

export type ApplicationStage =
  | 'submitted'
  | 'reviewing'
  | 'interview'
  | 'offered'
  | 'rejected';

export interface CandidateApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  location: string;
  salaryDisplay: string;
  cvId: string;
  cvSnapshotTitle: string;
  submittedAt: string;
  stage: ApplicationStage;
  assignedHr?: string;
  interviewTime?: string;
  interviewMode?: 'Online (Tammi Meeting)' | 'Trực tiếp tại văn phòng';
  meetingAvailable?: boolean;
  screeningAnswers: Record<string, string>;
}

export type KycStatus = 'pending' | 'needs_info' | 'approved' | 'rejected';

export interface KycRecord {
  id: string;
  companyName: string;
  taxCode: string;
  representative: string;
  representativePhone: string;
  submittedAt: string;
  documentName: string;
  address: string;
  status: KycStatus;
  reviewerNote?: string;
  slaRemaining: string;
}

export interface JobRevisionCase {
  id: string;
  jobId: string;
  companyName: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewerNote?: string;
  liveVersion: {
    title: string;
    salaryDisplay: string;
    location: string;
    workMode: string;
    summary: string;
    benefits: string;
  };
  pendingVersion: {
    title: string;
    salaryDisplay: string;
    location: string;
    workMode: string;
    summary: string;
    benefits: string;
  };
}

export interface SearchableCandidateRecord {
  id: string;
  fullName: string;
  headline: string;
  experienceYears: number;
  location: string;
  expectedSalary: string;
  skills: string[];
  consentGranted: boolean; // W2-10
  contactUnlocked: boolean;
  rawPhone: string;
  rawEmail: string;
  updatedAt: string;
}

export type OrderStatus = 'pending_transfer' | 'in_review' | 'activated' | 'mismatch';

export interface BankTransferOrder {
  id: string;
  companyName: string;
  packageName: string;
  amountDisplay: string; // Marked TBD/Minh họa per T07/T10
  transferCode: string;
  createdAt: string;
  receiptFile?: string;
  status: OrderStatus;
  note?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorType: 'Admin' | 'Hệ thống tự động';
  action: string;
  targetId: string;
  reason?: string;
}

export interface EmployerJobFormInput {
  title: string;
  location: string;
  salaryMin: string;
  salaryMax: string;
  experience: string;
  workMode: 'Tại văn phòng' | 'Hybrid' | 'Từ xa';
  industry: string;
  summary: string;
}

export interface EmployerJobFormErrors {
  title?: string;
  location?: string;
  salary?: string;
  summary?: string;
}
