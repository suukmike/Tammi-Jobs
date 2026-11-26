import type {
  CandidateApplication,
  EmployerJobFormErrors,
  EmployerJobFormInput,
  JobFilters,
  JobPosting,
  JobRevisionCase,
  SearchableCandidateRecord,
} from '../types/tammi';

/**
 * Filters public job listings by keyword, location, salary band, work mode, and verification.
 */
export function filterJobs(jobs: JobPosting[], filters: JobFilters): JobPosting[] {
  const kw = filters.keyword.trim().toLowerCase();

  return jobs.filter((job) => {
    if (job.status !== 'published' && job.status !== 'revision_pending' && job.status !== 'expired') {
      return false;
    }

    if (kw) {
      const haystack = `${job.title} ${job.companyName} ${job.industry} ${job.location} ${job.summary}`.toLowerCase();
      if (!haystack.includes(kw)) return false;
    }

    if (filters.location !== 'Tất cả' && job.location !== filters.location) {
      return false;
    }

    if (filters.workMode !== 'all' && job.workMode !== filters.workMode) {
      return false;
    }

    if (filters.verifiedOnly && !job.companyVerified) {
      return false;
    }

    if (filters.salaryBand !== 'all') {
      if (filters.salaryBand === 'under15' && job.salaryMin >= 15) return false;
      if (filters.salaryBand === '15to25' && (job.salaryMax < 15 || job.salaryMin > 25)) return false;
      if (filters.salaryBand === '25to40' && (job.salaryMax < 25 || job.salaryMin > 40)) return false;
      if (filters.salaryBand === 'over40' && job.salaryMax < 40) return false;
    }

    return true;
  });
}

/**
 * Checks business rules B-06 (30-day job expiry) and W2-11 (no duplicate applications per job ID).
 */
export function canApplyToJob(
  job: JobPosting,
  applications: CandidateApplication[]
): { allowed: boolean; reasonCode?: 'expired' | 'duplicate'; message?: string } {
  if (job.status === 'expired' || job.expiresInDays <= 0) {
    return {
      allowed: false,
      reasonCode: 'expired',
      message: 'Tin tuyển dụng đã hết hạn.',
    };
  }

  const existing = applications.find((app) => app.jobId === job.id);
  if (existing) {
    return {
      allowed: false,
      reasonCode: 'duplicate',
      message: 'Bạn đã ứng tuyển vị trí này. Xem hồ sơ đã gửi.',
    };
  }

  return { allowed: true };
}

/**
 * Validates Employer Create Job form (TJ-E-012) with exact T10 Vietnamese inline error messages.
 */
export function validateEmployerJobForm(input: EmployerJobFormInput): {
  isValid: boolean;
  errors: EmployerJobFormErrors;
} {
  const errors: EmployerJobFormErrors = {};

  if (!input.title.trim() || input.title.trim().length < 4) {
    errors.title = 'Vui lòng nhập tên vị trí tuyển dụng (tối thiểu 4 ký tự).';
  }

  if (!input.location.trim()) {
    errors.location = 'Vui lòng chọn địa điểm làm việc.';
  }

  const minVal = Number(input.salaryMin);
  const maxVal = Number(input.salaryMax);
  if (
    !input.salaryMin.trim() ||
    !input.salaryMax.trim() ||
    Number.isNaN(minVal) ||
    Number.isNaN(maxVal) ||
    minVal <= 0 ||
    maxVal < minVal
  ) {
    errors.salary = 'Vui lòng nhập mức lương hợp lệ.';
  }

  if (!input.summary.trim() || input.summary.trim().length < 20) {
    errors.summary = 'Vui lòng nhập mô tả công việc chi tiết (tối thiểu 20 ký tự).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Enforces W2-10: Employer can unlock CV contact ONLY when both candidate consent and quota exist.
 */
export function canUnlockCvContact(
  candidate: SearchableCandidateRecord,
  remainingQuota: number
): { allowed: boolean; reason?: 'already_unlocked' | 'no_consent' | 'no_quota'; message: string } {
  if (candidate.contactUnlocked) {
    return {
      allowed: false,
      reason: 'already_unlocked',
      message: 'Thông tin liên hệ đã được mở khóa.',
    };
  }

  if (!candidate.consentGranted) {
    return {
      allowed: false,
      reason: 'no_consent',
      message: 'Ứng viên chưa xác nhận đồng ý chia sẻ thông tin liên hệ.',
    };
  }

  if (remainingQuota <= 0) {
    return {
      allowed: false,
      reason: 'no_quota',
      message: 'Gói hiện tại không còn lượt mở thông tin liên hệ.',
    };
  }

  return {
    allowed: true,
    message: 'Đủ điều kiện mở liên hệ (trừ 1 lượt mở CV).',
  };
}

/**
 * Masks phone and email unless explicitly unlocked (T05/T10 Privacy rule).
 */
export function maskContactInfo(
  rawPhone: string,
  rawEmail: string,
  unlocked: boolean
): { phone: string; email: string } {
  if (unlocked) {
    return { phone: rawPhone, email: rawEmail };
  }

  const cleanPhone = rawPhone.replace(/\s+/g, '');
  const maskedPhone =
    cleanPhone.length >= 6
      ? `${cleanPhone.slice(0, 3)}***${cleanPhone.slice(-3)}`
      : '***';

  const [localPart, domain] = rawEmail.split('@');
  const maskedEmail =
    localPart && domain
      ? `${localPart.slice(0, 2)}***@${domain}`
      : '***@***';

  return { phone: maskedPhone, email: maskedEmail };
}

export interface RevisionDiffRow {
  field: keyof JobRevisionCase['liveVersion'];
  label: string;
  liveValue: string;
  pendingValue: string;
  changed: boolean;
}

const REVISION_FIELD_LABELS: Record<keyof JobRevisionCase['liveVersion'], string> = {
  title: 'Tên vị trí tuyển dụng',
  salaryDisplay: 'Mức lương hiển thị',
  location: 'Địa điểm làm việc',
  workMode: 'Hình thức làm việc',
  summary: 'Mô tả công việc',
  benefits: 'Phúc lợi & đãi ngộ',
};

/**
 * Computes field-by-field diff for TJ-A-007 (Revision Comparison).
 */
export function computeRevisionDiff(revision: JobRevisionCase): RevisionDiffRow[] {
  const keys = Object.keys(REVISION_FIELD_LABELS) as Array<keyof JobRevisionCase['liveVersion']>;
  return keys.map((field) => {
    const liveValue = revision.liveVersion[field];
    const pendingValue = revision.pendingVersion[field];
    return {
      field,
      label: REVISION_FIELD_LABELS[field],
      liveValue,
      pendingValue,
      changed: liveValue.trim() !== pendingValue.trim(),
    };
  });
}

/**
 * Validates CMS moderation decision (T06): Reject or Request Info requires an audit reason.
 */
export function validateModerationDecision(
  action: 'approve' | 'reject' | 'needs_info',
  reason: string
): { valid: boolean; error?: string } {
  if (action === 'approve') {
    return { valid: true };
  }

  if (reason.trim().length < 10) {
    return {
      valid: false,
      error: 'Vui lòng nhập lý do chi tiết (tối thiểu 10 ký tự) để lưu nhật ký kiểm duyệt.',
    };
  }

  return { valid: true };
}
