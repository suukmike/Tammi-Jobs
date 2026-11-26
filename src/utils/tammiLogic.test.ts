import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canApplyToJob,
  canUnlockCvContact,
  computeRevisionDiff,
  filterJobs,
  maskContactInfo,
  validateEmployerJobForm,
  validateModerationDecision,
} from './tammiLogic';
import type {
  CandidateApplication,
  JobPosting,
  JobRevisionCase,
  SearchableCandidateRecord,
} from '../types/tammi';

const sampleJobs: JobPosting[] = [
  {
    id: 'JOB-101',
    title: 'Chuyên viên Tuyển dụng',
    companyName: 'Công ty Cổ phần Công nghệ Wiinvent',
    companyInitial: 'W',
    companyVerified: true,
    location: 'Hà Nội',
    salaryMin: 15,
    salaryMax: 22,
    salaryDisplay: '15–22 triệu',
    experience: '2–3 năm',
    workMode: 'Tại văn phòng',
    industry: 'Nhân sự / Tuyển dụng',
    publishedAt: '2026-11-20',
    expiresInDays: 24,
    status: 'published',
    applicantsCount: 18,
    summary: 'Phụ trách tuyển dụng khối công nghệ và vận hành.',
    responsibilities: [],
    requirements: [],
    benefits: [],
    screeningQuestions: [],
  },
  {
    id: 'JOB-102',
    title: 'Senior Product Designer',
    companyName: 'Tammi Digital',
    companyInitial: 'T',
    companyVerified: false,
    location: 'TP. Hồ Chí Minh',
    salaryMin: 30,
    salaryMax: 45,
    salaryDisplay: '30–45 triệu',
    experience: '4+ năm',
    workMode: 'Hybrid',
    industry: 'Thiết kế sản phẩm',
    publishedAt: '2026-10-20',
    expiresInDays: 0,
    status: 'expired',
    applicantsCount: 41,
    summary: 'Thiết kế hệ thống sản phẩm web và H5.',
    responsibilities: [],
    requirements: [],
    benefits: [],
    screeningQuestions: [],
  },
];

test('filterJobs filters by keyword, location, salary band, and verified flag', () => {
  const res = filterJobs(sampleJobs, {
    keyword: 'tuyển dụng',
    location: 'Hà Nội',
    salaryBand: '15to25',
    workMode: 'all',
    verifiedOnly: true,
  });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, 'JOB-101');
});

test('canApplyToJob enforces 30-day expiry (B-06) and duplicate prevention (W2-11)', () => {
  const expiredCheck = canApplyToJob(sampleJobs[1], []);
  assert.equal(expiredCheck.allowed, false);
  assert.equal(expiredCheck.reasonCode, 'expired');

  const existingApp: CandidateApplication = {
    id: 'APP-01',
    jobId: 'JOB-101',
    jobTitle: sampleJobs[0].title,
    companyName: sampleJobs[0].companyName,
    location: sampleJobs[0].location,
    salaryDisplay: sampleJobs[0].salaryDisplay,
    cvId: 'CV-01',
    cvSnapshotTitle: 'CV Chính',
    submittedAt: '2026-11-25 09:00',
    stage: 'submitted',
    screeningAnswers: {},
  };

  const dupCheck = canApplyToJob(sampleJobs[0], [existingApp]);
  assert.equal(dupCheck.allowed, false);
  assert.equal(dupCheck.reasonCode, 'duplicate');

  const okCheck = canApplyToJob(sampleJobs[0], []);
  assert.equal(okCheck.allowed, true);
});

test('validateEmployerJobForm enforces T10 Vietnamese inline salary validation', () => {
  const invalid = validateEmployerJobForm({
    title: 'Chuyên viên nhân sự',
    location: 'Hà Nội',
    salaryMin: '',
    salaryMax: '',
    experience: '1–2 năm',
    workMode: 'Tại văn phòng',
    industry: 'Nhân sự',
    summary: 'Mô tả công việc đầy đủ cho vị trí chuyên viên nhân sự.',
  });
  assert.equal(invalid.isValid, false);
  assert.equal(invalid.errors.salary, 'Vui lòng nhập mức lương hợp lệ.');

  const valid = validateEmployerJobForm({
    title: 'Chuyên viên nhân sự',
    location: 'Hà Nội',
    salaryMin: '15',
    salaryMax: '22',
    experience: '1–2 năm',
    workMode: 'Tại văn phòng',
    industry: 'Nhân sự',
    summary: 'Mô tả công việc đầy đủ cho vị trí chuyên viên nhân sự.',
  });
  assert.equal(valid.isValid, true);
});

test('canUnlockCvContact and maskContactInfo enforce W2-10 consent + quota rules', () => {
  const candNoConsent: SearchableCandidateRecord = {
    id: 'C-1',
    fullName: 'Nguyễn Minh Quân',
    headline: 'Frontend Engineer',
    experienceYears: 4,
    location: 'Hà Nội',
    expectedSalary: '25–30 triệu',
    skills: ['React', 'TypeScript'],
    consentGranted: false,
    contactUnlocked: false,
    rawPhone: '0987654321',
    rawEmail: 'quan.nguyen@example.vn',
    updatedAt: '2026-11-24',
  };

  assert.equal(canUnlockCvContact(candNoConsent, 5).reason, 'no_consent');

  const candWithConsent = { ...candNoConsent, consentGranted: true };
  assert.equal(canUnlockCvContact(candWithConsent, 0).reason, 'no_quota');
  assert.equal(canUnlockCvContact(candWithConsent, 3).allowed, true);

  const masked = maskContactInfo('0987654321', 'quan.nguyen@example.vn', false);
  assert.equal(masked.phone, '098***321');
  assert.equal(masked.email, 'qu***@example.vn');

  const unmasked = maskContactInfo('0987654321', 'quan.nguyen@example.vn', true);
  assert.equal(unmasked.phone, '0987654321');
});

test('computeRevisionDiff detects changed fields between live and pending job versions', () => {
  const rev: JobRevisionCase = {
    id: 'REV-01',
    jobId: 'JOB-101',
    companyName: 'Công ty ABC',
    submittedAt: '2026-11-25 14:20',
    status: 'pending',
    liveVersion: {
      title: 'Chuyên viên Tuyển dụng',
      salaryDisplay: '15–22 triệu',
      location: 'Hà Nội',
      workMode: 'Tại văn phòng',
      summary: 'Bản cũ',
      benefits: 'Bảo hiểm đầy đủ',
    },
    pendingVersion: {
      title: 'Chuyên viên Tuyển dụng',
      salaryDisplay: '18–25 triệu',
      location: 'Hà Nội',
      workMode: 'Hybrid',
      summary: 'Bản mới cập nhật',
      benefits: 'Bảo hiểm đầy đủ',
    },
  };

  const diff = computeRevisionDiff(rev);
  const changedFields = diff.filter((d) => d.changed).map((d) => d.field);
  assert.deepEqual(changedFields, ['salaryDisplay', 'workMode', 'summary']);
});

test('validateModerationDecision requires detailed reason for reject and needs_info', () => {
  assert.equal(validateModerationDecision('approve', '').valid, true);
  assert.equal(validateModerationDecision('reject', 'ngắn').valid, false);
  assert.equal(
    validateModerationDecision('reject', 'Giấy phép kinh doanh bị mờ mã số thuế, vui lòng bổ sung.').valid,
    true
  );
});
