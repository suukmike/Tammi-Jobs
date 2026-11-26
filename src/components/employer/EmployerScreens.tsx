import React, { useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  FileCheck2,
  LayoutDashboard,
  Lock,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { HERO_OFFICE_IMAGE, HR_AVATAR } from '../../data/tammiData';
import type {
  ApplicationStage,
  BankTransferOrder,
  CandidateApplication,
  EmployerJobFormErrors,
  EmployerJobFormInput,
  JobPosting,
  KycStatus,
  ScreenId,
  SearchableCandidateRecord,
} from '../../types/tammi';
import {
  canUnlockCvContact,
  maskContactInfo,
  validateEmployerJobForm,
} from '../../utils/tammiLogic';
import { ConfirmDialog, StatusTag, type StatusTone } from '../shared/TammiPrimitives';

interface EmployerScreensProps {
  activeScreen: ScreenId;
  showPortalSidebar: boolean;
  jobs: JobPosting[];
  applications: CandidateApplication[];
  searchableCandidates: SearchableCandidateRecord[];
  orders: BankTransferOrder[];
  employerKycStatus: KycStatus;
  cvQuotaRemaining: number;
  onNavigateScreen: (id: ScreenId) => void;
  onCreateJob: (input: EmployerJobFormInput, asDraft: boolean) => void;
  onSubmitKyc: (payload: { companyName: string; taxCode: string; representative: string; docName: string }) => void;
  onUpdateApplicationStage: (appId: string, stage: ApplicationStage, assignedHr?: string) => void;
  onUnlockCandidateContact: (candidateId: string) => void;
  onCreateBankOrder: (packageName: string, amountDisplay: string) => void;
  onToast: (message: string, tone?: StatusTone) => void;
}

const JOB_STATUS_MAP: Record<JobPosting['status'], { label: string; tone: StatusTone }> = {
  draft: { label: 'Bản nháp', tone: 'neutral' },
  pending_review: { label: 'Chờ duyệt', tone: 'warning' },
  published: { label: 'Đang hiển thị', tone: 'success' },
  revision_pending: { label: 'Bản sửa chờ duyệt', tone: 'warning' },
  rejected: { label: 'Từ chối', tone: 'danger' },
  expired: { label: 'Hết hạn (30 ngày)', tone: 'neutral' },
};

const HR_MEMBERS = [
  { name: 'Nguyễn Đức Thành', email: 'thanh.nd@wiinvent.vn', role: 'Owner', branch: 'Trụ sở Hà Nội', active: true },
  { name: 'Trần Khánh Linh', email: 'linh.tk@wiinvent.vn', role: 'Admin DN', branch: 'Trụ sở Hà Nội', active: true },
  { name: 'Phạm Minh Châu', email: 'chau.pm@wiinvent.vn', role: 'HR Tuyển dụng', branch: 'Chi nhánh TP. HCM', active: true },
  { name: 'Vũ Thị Hằng', email: 'hang.vt@wiinvent.vn', role: 'Accountant', branch: 'Trụ sở Hà Nội', active: true },
];

export function EmployerScreens({
  activeScreen,
  showPortalSidebar,
  jobs,
  applications,
  searchableCandidates,
  orders,
  employerKycStatus,
  cvQuotaRemaining,
  onNavigateScreen,
  onCreateJob,
  onSubmitKyc,
  onUpdateApplicationStage,
  onUnlockCandidateContact,
  onCreateBankOrder,
  onToast,
}: EmployerScreensProps) {
  // Job list filter (TJ-E-011)
  const [jobStatusFilter, setJobStatusFilter] = useState<'all' | JobPosting['status']>('all');

  // Create job form (TJ-E-012)
  const [jobForm, setJobForm] = useState<EmployerJobFormInput>({
    title: 'Chuyên viên nhân sự',
    location: 'Hà Nội',
    salaryMin: '',
    salaryMax: '',
    experience: '1–2 năm',
    workMode: 'Tại văn phòng',
    industry: 'Nhân sự / Tuyển dụng',
    summary:
      'Phụ trách đăng tin tuyển dụng, sàng lọc hồ sơ ứng viên và điều phối phỏng vấn cùng các trưởng bộ phận.',
  });
  const [formErrors, setFormErrors] = useState<EmployerJobFormErrors>({});

  // KYC Form (TJ-E-004)
  const [kycCompany, setKycCompany] = useState('Công ty Cổ phần Công nghệ Wiinvent');
  const [kycTax, setKycTax] = useState('0108391042');
  const [kycRep, setKycRep] = useState('Nguyễn Đức Thành');
  const [kycDoc, setKycDoc] = useState('GPKD_Wiinvent_2026.pdf');

  // Pipeline & CV Pool tabs (TJ-E-019 / TJ-E-021)
  const [talentTab, setTalentTab] = useState<'pipeline' | 'cv-pool'>('pipeline');
  const [unlockTarget, setUnlockTarget] = useState<SearchableCandidateRecord | null>(null);

  // Billing modal (TJ-E-028/029)
  const [selectedPkg, setSelectedPkg] = useState<{ name: string; amount: string } | null>(null);

  const employerSidebarItems: Array<{ id: ScreenId; label: string; icon: React.ReactNode }> = [
    { id: 'TJ-E-006', label: 'Tổng quan', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'TJ-E-011', label: 'Tin tuyển dụng', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'TJ-E-012', label: 'Đăng tin mới', icon: <Plus className="w-4 h-4" /> },
    { id: 'TJ-E-019', label: 'Pipeline & Kho CV', icon: <Users className="w-4 h-4" /> },
    { id: 'TJ-E-004', label: 'Xác minh KYC', icon: <FileCheck2 className="w-4 h-4" /> },
    { id: 'TJ-E-007', label: 'Hồ sơ & Thành viên', icon: <Building2 className="w-4 h-4" /> },
    { id: 'TJ-E-028', label: 'Gói dịch vụ & Billing', icon: <CreditCard className="w-4 h-4" /> },
  ];

  const renderEmployerShell = (content: React.ReactNode) => {
    if (!showPortalSidebar) {
      return (
        <div className="space-y-4">
          <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src={HR_AVATAR}
                alt="Trần Khánh Linh"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-[var(--tj-border-default)]"
              />
              <div className="text-xs leading-tight">
                <p className="font-semibold text-[var(--tj-text-primary)]">
                  Wiinvent Corp · Trần Khánh Linh (Admin DN)
                </p>
                <p className="text-[var(--tj-text-secondary)]">
                  Employer Portal (bấm “Xem toàn khung” để mở thanh bên 232px)
                </p>
              </div>
            </div>
            <div className="text-xs font-mono font-semibold text-[var(--tj-text-primary)] tabular-nums">
              Lượt mở CV: {cvQuotaRemaining} lượt (TBD)
            </div>
          </div>
          {content}
        </div>
      );
    }

    return (
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* 232px Employer Sidebar (T10 §4.3) */}
        <aside className="w-full lg:w-[232px] shrink-0 bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-3 space-y-3">
          <div className="flex items-center gap-2.5 px-2 py-2 border-b border-[var(--tj-border-default)]">
            <img
              src={HR_AVATAR}
              alt="Trần Khánh Linh"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-[var(--tj-border-default)]"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--tj-text-primary)] truncate">
                Wiinvent Corp
              </p>
              <p className="text-[11px] text-[var(--tj-text-secondary)] truncate">
                Trần Khánh Linh · Admin DN
              </p>
            </div>
          </div>

          <nav aria-label="Điều hướng Employer Portal" className="flex lg:flex-col gap-1 overflow-x-auto">
            {employerSidebarItems.map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateScreen(item.id)}
                  className={`flex items-center gap-2.5 px-3 h-10 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'font-semibold'
                      : 'text-[var(--tj-text-secondary)] hover:bg-[var(--tj-surface-subtle)] hover:text-[var(--tj-text-primary)]'
                  }`}
                  style={
                    active
                      ? { backgroundColor: 'var(--tj-primary-tint)', color: 'var(--tj-primary)' }
                      : undefined
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block pt-2 border-t border-[var(--tj-border-default)] px-2 text-xs space-y-1">
            <p className="text-[var(--tj-text-secondary)]">Lượt mở liên hệ CV</p>
            <p className="font-mono font-semibold text-sm text-[var(--tj-text-primary)] tabular-nums">
              {cvQuotaRemaining} lượt còn lại
            </p>
            <p className="text-[11px] text-[var(--tj-text-tertiary)]">
              Hạn mức thương mại: Minh họa (TBD)
            </p>
          </div>
        </aside>

        <div className="flex-1 min-w-0 w-full">{content}</div>
      </div>
    );
  };

  // =========================================================================
  // TJ-E-006: Employer Dashboard
  // =========================================================================
  if (activeScreen === 'TJ-E-006') {
    const activeJobCount = jobs.filter(
      (j) => j.status === 'published' || j.status === 'revision_pending'
    ).length;
    const pendingJobsCount = jobs.filter(
      (j) => j.status === 'pending_review' || j.status === 'revision_pending'
    ).length;

    return renderEmployerShell(
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
              Tổng quan tuyển dụng (TJ-E-006)
            </h1>
            <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
              Tenant: Công ty Cổ phần Công nghệ Wiinvent · Tài khoản Doanh nghiệp tách biệt Ứng viên
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateScreen('TJ-E-012')}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg text-sm font-semibold text-white whitespace-nowrap"
            style={{ backgroundColor: 'var(--tj-primary)' }}
          >
            <Plus className="w-4 h-4" />
            Đăng tin tuyển dụng
          </button>
        </div>

        {/* KYC Status Notice */}
        <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck
              className="w-5 h-5 shrink-0"
              style={{
                color:
                  employerKycStatus === 'approved'
                    ? 'var(--tj-success-text)'
                    : 'var(--tj-warning-text)',
              }}
            />
            <div className="text-sm">
              <span className="font-semibold text-[var(--tj-text-primary)]">
                Trạng thái xác minh doanh nghiệp (KYC):{' '}
              </span>
              <StatusTag
                tone={employerKycStatus === 'approved' ? 'success' : 'warning'}
                label={
                  employerKycStatus === 'approved'
                    ? 'Đã xác minh GPKD'
                    : employerKycStatus === 'pending'
                      ? 'Đang chờ CMS duyệt'
                      : 'Cần bổ sung hồ sơ'
                }
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateScreen('TJ-E-004')}
            className="text-xs font-semibold hover:underline"
            style={{ color: 'var(--tj-primary)' }}
          >
            Xem hồ sơ KYC
          </button>
        </div>

        {/* 4 KPI Strip */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: 'Tin đang hiển thị', value: String(activeJobCount), note: 'Thời hạn 30 ngày / tin' },
            { label: 'Hồ sơ ứng tuyển', value: String(applications.length + 74), note: 'Có bản sao CV snapshot' },
            { label: 'Tin / Bản sửa chờ duyệt', value: String(pendingJobsCount), note: 'Bản cũ vẫn hiển thị' },
            { label: 'Lượt mở liên hệ CV', value: `${cvQuotaRemaining}`, note: 'Gói tiêu chuẩn (TBD)' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-4 space-y-1"
            >
              <p className="text-xs text-[var(--tj-text-secondary)]">{kpi.label}</p>
              <p className="text-2xl font-bold text-[var(--tj-text-primary)] tabular-nums">
                {kpi.value}
              </p>
              <p className="text-[11px] text-[var(--tj-text-tertiary)]">{kpi.note}</p>
            </div>
          ))}
        </div>

        {/* Recent Jobs Table (Compact 14px density) */}
        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--tj-border-default)] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--tj-text-primary)]">
              Tin tuyển dụng gần đây
            </h2>
            <button
              type="button"
              onClick={() => onNavigateScreen('TJ-E-011')}
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--tj-primary)' }}
            >
              Quản lý tất cả
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                  <th className="py-2.5 px-4">Vị trí tuyển dụng</th>
                  <th className="py-2.5 px-4">Trạng thái</th>
                  <th className="py-2.5 px-4 text-right">Hồ sơ</th>
                  <th className="py-2.5 px-4 text-right">Hạn tin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tj-border-default)]">
                {jobs.slice(0, 4).map((job) => {
                  const st = JOB_STATUS_MAP[job.status];
                  return (
                    <tr key={job.id} className="hover:bg-[var(--tj-surface-app)]">
                      <td className="py-3 px-4">
                        <p className="font-medium text-[var(--tj-text-primary)]">{job.title}</p>
                        <p className="text-xs text-[var(--tj-text-secondary)]">
                          {job.location} · {job.salaryDisplay}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <StatusTag tone={st.tone} label={st.label} />
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {job.applicantsCount}
                      </td>
                      <td className="py-3 px-4 text-right text-xs text-[var(--tj-text-secondary)] tabular-nums">
                        {job.expiresInDays > 0 ? `Còn ${job.expiresInDays} ngày` : 'Đã hết hạn'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // TJ-E-004: Nộp hồ sơ xác minh doanh nghiệp (KYC)
  // =========================================================================
  if (activeScreen === 'TJ-E-004') {
    return renderEmployerShell(
      <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--tj-border-default)] pb-4">
          <div>
            <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
              Xác minh doanh nghiệp — KYC (TJ-E-004)
            </h1>
            <p className="text-xs text-[var(--tj-text-secondary)] mt-1">
              Doanh nghiệp cần hoàn tất xác minh Giấy phép ĐKKD trước khi tin tuyển dụng đầu tiên
              được hiển thị công khai.
            </p>
          </div>
          <StatusTag
            tone={employerKycStatus === 'approved' ? 'success' : 'warning'}
            label={
              employerKycStatus === 'approved'
                ? 'Đã xác minh'
                : employerKycStatus === 'pending'
                  ? 'Chờ xác minh'
                  : 'Cần bổ sung'
            }
            showIcon
          />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!kycCompany.trim() || !kycTax.trim() || !kycRep.trim()) {
              onToast('Vui lòng điền đầy đủ thông tin pháp lý doanh nghiệp.', 'danger');
              return;
            }
            onSubmitKyc({
              companyName: kycCompany,
              taxCode: kycTax,
              representative: kycRep,
              docName: kycDoc,
            });
          }}
          className="space-y-4 max-w-2xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="kyc-company" className="block text-sm font-semibold mb-1.5">
                Tên pháp lý doanh nghiệp *
              </label>
              <input
                id="kyc-company"
                type="text"
                value={kycCompany}
                onChange={(e) => setKycCompany(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] text-sm"
              />
            </div>
            <div>
              <label htmlFor="kyc-tax" className="block text-sm font-semibold mb-1.5">
                Mã số thuế *
              </label>
              <input
                id="kyc-tax"
                type="text"
                value={kycTax}
                onChange={(e) => setKycTax(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="kyc-rep" className="block text-sm font-semibold mb-1.5">
              Người đại diện pháp luật *
            </label>
            <input
              id="kyc-rep"
              type="text"
              value={kycRep}
              onChange={(e) => setKycRep(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] text-sm"
            />
          </div>

          <div className="p-4 rounded-xl border border-dashed border-[var(--tj-border-strong)] bg-[var(--tj-surface-app)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Upload className="w-5 h-5 text-[var(--tj-text-secondary)] shrink-0" />
              <div className="text-xs">
                <p className="font-semibold text-[var(--tj-text-primary)]">{kycDoc}</p>
                <p className="text-[var(--tj-text-secondary)]">
                  Định dạng PDF/PNG/JPG · Chỉ Admin có quyền KYC được phép xem tài liệu gốc.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setKycDoc(`GPKD_CapNhat_${new Date().getMinutes()}.pdf`);
                onToast('Đã chọn tệp Giấy phép ĐKKD mới.', 'info');
              }}
              className="h-9 px-3 rounded-lg border border-[var(--tj-border-default)] bg-white text-xs font-semibold whitespace-nowrap"
            >
              Thay đổi tệp
            </button>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="h-10 px-5 rounded-lg text-sm font-semibold text-white"
              style={{ backgroundColor: 'var(--tj-primary)' }}
            >
              Gửi hồ sơ xác minh KYC
            </button>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // TJ-E-007: Hồ sơ doanh nghiệp, Chi nhánh & Phân quyền HR
  // =========================================================================
  if (activeScreen === 'TJ-E-007') {
    return renderEmployerShell(
      <div className="space-y-5">
        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
          <div className="h-36 relative bg-[var(--tj-surface-subtle)]">
            <img
              src={HERO_OFFICE_IMAGE}
              alt="Văn phòng Wiinvent"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
                  Công ty Cổ phần Công nghệ Wiinvent
                </h1>
                <StatusTag tone="success" label="Đã xác minh GPKD" showIcon />
              </div>
              <p className="text-sm text-[var(--tj-text-secondary)] mt-1">
                Công nghệ thông tin · Quy mô 100–250 nhân sự · Đa chi nhánh (Hà Nội &amp; TP. HCM)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToast('Đã lưu thay đổi hồ sơ thương hiệu doanh nghiệp.', 'success')}
              className="h-10 px-4 rounded-lg text-sm font-semibold text-white whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--tj-primary)' }}
            >
              Lưu hồ sơ công ty
            </button>
          </div>
        </section>

        {/* Multi-Location Branches */}
        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-3">
          <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
            Địa điểm &amp; Chi nhánh tuyển dụng (TJ-E-008)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { name: 'Trụ sở chính — Hà Nội', address: 'Tầng 12, Tòa nhà Discovery, 302 Cầu Giấy, Hà Nội' },
              { name: 'Chi nhánh Miền Nam — TP. Hồ Chí Minh', address: 'Tầng 8, 56 Nguyễn Đình Chiểu, Quận 1, TP. HCM' },
            ].map((br) => (
              <div
                key={br.name}
                className="p-4 rounded-lg border border-[var(--tj-border-default)] flex items-start gap-2.5"
              >
                <MapPin className="w-4 h-4 mt-0.5 text-[var(--tj-text-secondary)] shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-[var(--tj-text-primary)]">{br.name}</p>
                  <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">{br.address}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Multi-HR RBAC Table (TJ-E-009/010) */}
        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--tj-border-default)] flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                Thành viên &amp; Phân quyền HR (TJ-E-009)
              </h2>
              <p className="text-xs text-[var(--tj-text-secondary)]">
                Chỉ Admin DN được phép phân công ứng viên cho HR (Q27)
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                  <th className="py-2.5 px-4">Thành viên</th>
                  <th className="py-2.5 px-4">Vai trò</th>
                  <th className="py-2.5 px-4">Chi nhánh</th>
                  <th className="py-2.5 px-4 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tj-border-default)]">
                {HR_MEMBERS.map((m) => (
                  <tr key={m.email}>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[var(--tj-text-primary)]">{m.name}</p>
                      <p className="text-xs text-[var(--tj-text-secondary)] font-mono">{m.email}</p>
                    </td>
                    <td className="py-3 px-4 font-medium">{m.role}</td>
                    <td className="py-3 px-4 text-[var(--tj-text-secondary)]">{m.branch}</td>
                    <td className="py-3 px-4 text-right">
                      <StatusTag tone="success" label="Đang hoạt động" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // TJ-E-011: Danh sách tin tuyển dụng
  // =========================================================================
  if (activeScreen === 'TJ-E-011') {
    const filteredEmployerJobs =
      jobStatusFilter === 'all' ? jobs : jobs.filter((j) => j.status === jobStatusFilter);

    return renderEmployerShell(
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
              Danh sách tin tuyển dụng (TJ-E-011)
            </h1>
            <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
              Quy tắc B-05: Khi sửa tin đã công khai, bản sửa chờ duyệt trong khi bản cũ tiếp tục
              hiển thị.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateScreen('TJ-E-012')}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg text-sm font-semibold text-white whitespace-nowrap"
            style={{ backgroundColor: 'var(--tj-primary)' }}
          >
            <Plus className="w-4 h-4" />
            Tạo tin mới
          </button>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[var(--tj-surface-subtle)] border border-[var(--tj-border-default)] w-fit">
          {(
            [
              { id: 'all', label: `Tất cả (${jobs.length})` },
              { id: 'published', label: 'Đang hiển thị' },
              { id: 'pending_review', label: 'Chờ duyệt' },
              { id: 'revision_pending', label: 'Bản sửa chờ duyệt' },
              { id: 'draft', label: 'Bản nháp' },
              { id: 'expired', label: 'Hết hạn' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setJobStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                jobStatusFilter === tab.id
                  ? 'bg-white text-[var(--tj-text-primary)] shadow-xs'
                  : 'text-[var(--tj-text-secondary)] hover:text-[var(--tj-text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                  <th className="py-3 px-4">Mã &amp; Vị trí tuyển dụng</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Ứng viên</th>
                  <th className="py-3 px-4 text-right">Thời hạn (30 ngày)</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tj-border-default)]">
                {filteredEmployerJobs.map((job) => {
                  const st = JOB_STATUS_MAP[job.status];
                  return (
                    <tr key={job.id} className="hover:bg-[var(--tj-surface-app)]">
                      <td className="py-3.5 px-4">
                        <p className="font-mono text-[11px] text-[var(--tj-text-tertiary)]">
                          {job.id}
                        </p>
                        <p className="font-semibold text-[var(--tj-text-primary)]">{job.title}</p>
                        <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
                          {job.location} · {job.salaryDisplay}
                        </p>
                        {job.status === 'revision_pending' && (
                          <p
                            className="text-xs font-medium mt-1"
                            style={{ color: 'var(--tj-warning-text)' }}
                          >
                            Bản chỉnh sửa đang chờ duyệt; tin hiện tại vẫn hiển thị.
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusTag tone={st.tone} label={st.label} showIcon />
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {job.applicantsCount}
                      </td>
                      <td className="py-3.5 px-4 text-right text-xs text-[var(--tj-text-secondary)] tabular-nums whitespace-nowrap">
                        {job.expiresInDays > 0 ? `Còn ${job.expiresInDays} ngày` : 'Đã hết hạn'}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onNavigateScreen('TJ-E-019')}
                          className="text-xs font-semibold hover:underline"
                          style={{ color: 'var(--tj-primary)' }}
                        >
                          Xem pipeline
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // TJ-E-012: Tạo & chỉnh sửa tin tuyển dụng (Exact T10 Inline Validation)
  // =========================================================================
  if (activeScreen === 'TJ-E-012') {
    const handleSubmitJob = (asDraft: boolean) => {
      const check = validateEmployerJobForm(jobForm);
      if (!check.isValid) {
        setFormErrors(check.errors);
        return;
      }
      setFormErrors({});
      onCreateJob(jobForm, asDraft);
      onNavigateScreen('TJ-E-011');
    };

    return renderEmployerShell(
      <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-6">
        <div className="border-b border-[var(--tj-border-default)] pb-4">
          <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
            Tạo tin tuyển dụng mới (TJ-E-012)
          </h1>
          <p className="text-xs text-[var(--tj-text-secondary)] mt-1">
            Tin đầu tiên bắt buộc kiểm duyệt thủ công (Q22); các tin tiếp theo được kiểm tra rủi ro
            tự động. Thời hạn hiển thị gốc: 30 ngày.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmitJob(false);
          }}
          className="space-y-5 max-w-2xl"
          noValidate
        >
          <div className="space-y-1.5">
            <label htmlFor="emp-job-title" className="block text-sm font-semibold">
              Tên vị trí tuyển dụng *
            </label>
            <input
              id="emp-job-title"
              type="text"
              value={jobForm.title}
              onChange={(e) => setJobForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Ví dụ: Chuyên viên nhân sự"
              className="w-full h-10 px-3.5 rounded-lg border text-sm"
              style={{
                borderColor: formErrors.title
                  ? 'var(--tj-danger-text)'
                  : 'var(--tj-border-default)',
              }}
            />
            {formErrors.title && (
              <p className="text-xs font-medium" style={{ color: 'var(--tj-danger-text)' }}>
                {formErrors.title}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="emp-salary-min" className="block text-sm font-semibold">
                Mức lương tối thiểu (triệu VNĐ) *
              </label>
              <input
                id="emp-salary-min"
                type="number"
                min="1"
                value={jobForm.salaryMin}
                onChange={(e) => setJobForm((f) => ({ ...f, salaryMin: e.target.value }))}
                placeholder="Nhập mức lương tối thiểu"
                className="w-full h-10 px-3.5 rounded-lg border text-sm tabular-nums"
                style={{
                  borderColor: formErrors.salary
                    ? 'var(--tj-danger-text)'
                    : 'var(--tj-border-default)',
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="emp-salary-max" className="block text-sm font-semibold">
                Mức lương tối đa (triệu VNĐ) *
              </label>
              <input
                id="emp-salary-max"
                type="number"
                min="1"
                value={jobForm.salaryMax}
                onChange={(e) => setJobForm((f) => ({ ...f, salaryMax: e.target.value }))}
                placeholder="Nhập mức lương tối đa"
                className="w-full h-10 px-3.5 rounded-lg border text-sm tabular-nums"
                style={{
                  borderColor: formErrors.salary
                    ? 'var(--tj-danger-text)'
                    : 'var(--tj-border-default)',
                }}
              />
            </div>
          </div>
          {formErrors.salary && (
            <p
              className="text-xs font-medium -mt-3"
              style={{ color: 'var(--tj-danger-text)' }}
              role="alert"
            >
              {formErrors.salary}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="emp-location" className="block text-sm font-semibold">
                Địa điểm làm việc *
              </label>
              <select
                id="emp-location"
                value={jobForm.location}
                onChange={(e) => setJobForm((f) => ({ ...f, location: e.target.value }))}
                className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] text-sm bg-white"
              >
                <option value="Hà Nội">Hà Nội</option>
                <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                <option value="Đà Nẵng">Đà Nẵng</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="emp-workmode" className="block text-sm font-semibold">
                Hình thức làm việc
              </label>
              <select
                id="emp-workmode"
                value={jobForm.workMode}
                onChange={(e) =>
                  setJobForm((f) => ({
                    ...f,
                    workMode: e.target.value as EmployerJobFormInput['workMode'],
                  }))
                }
                className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] text-sm bg-white"
              >
                <option value="Tại văn phòng">Tại văn phòng</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Từ xa">Từ xa</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="emp-exp" className="block text-sm font-semibold">
                Kinh nghiệm
              </label>
              <select
                id="emp-exp"
                value={jobForm.experience}
                onChange={(e) => setJobForm((f) => ({ ...f, experience: e.target.value }))}
                className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] text-sm bg-white"
              >
                <option value="Dưới 1 năm">Dưới 1 năm</option>
                <option value="1–2 năm">1–2 năm</option>
                <option value="2–4 năm">2–4 năm</option>
                <option value="4+ năm">4+ năm</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="emp-summary" className="block text-sm font-semibold">
              Mô tả công việc *
            </label>
            <textarea
              id="emp-summary"
              rows={4}
              value={jobForm.summary}
              onChange={(e) => setJobForm((f) => ({ ...f, summary: e.target.value }))}
              className="w-full p-3.5 rounded-lg border text-sm"
              style={{
                borderColor: formErrors.summary
                  ? 'var(--tj-danger-text)'
                  : 'var(--tj-border-default)',
              }}
            />
            {formErrors.summary && (
              <p className="text-xs font-medium" style={{ color: 'var(--tj-danger-text)' }}>
                {formErrors.summary}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--tj-border-default)]">
            <button
              type="button"
              onClick={() => handleSubmitJob(true)}
              className="h-10 px-4 rounded-lg text-sm font-semibold border border-[var(--tj-border-default)] bg-white text-[var(--tj-text-primary)] hover:bg-[var(--tj-surface-subtle)]"
            >
              Lưu bản nháp
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg text-sm font-semibold text-white"
              style={{ backgroundColor: 'var(--tj-primary)' }}
            >
              Gửi duyệt đăng tin
            </button>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // TJ-E-019 / TJ-E-021: Pipeline tuyển dụng & Kho CV (Che liên hệ W2-10)
  // =========================================================================
  if (activeScreen === 'TJ-E-019') {
    return renderEmployerShell(
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
              Pipeline ứng viên &amp; Tìm kiếm Kho CV (TJ-E-019 / TJ-E-021)
            </h1>
            <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
              Phân công HR theo vai trò Admin DN (Q27) · Che liên hệ CV đến khi đủ Consent &amp;
              Quota (W2-10)
            </p>
          </div>

          <div className="inline-flex p-1 rounded-lg bg-[var(--tj-surface-subtle)] border border-[var(--tj-border-default)]">
            <button
              type="button"
              onClick={() => setTalentTab('pipeline')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                talentTab === 'pipeline'
                  ? 'bg-white text-[var(--tj-text-primary)] shadow-xs'
                  : 'text-[var(--tj-text-secondary)]'
              }`}
            >
              Pipeline ứng tuyển ({applications.length})
            </button>
            <button
              type="button"
              onClick={() => setTalentTab('cv-pool')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                talentTab === 'cv-pool'
                  ? 'bg-white text-[var(--tj-text-primary)] shadow-xs'
                  : 'text-[var(--tj-text-secondary)]'
              }`}
            >
              Kho CV công khai ({searchableCandidates.length})
            </button>
          </div>
        </div>

        {talentTab === 'pipeline' ? (
          <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                    <th className="py-3 px-4">Mã hồ sơ &amp; Vị trí</th>
                    <th className="py-3 px-4">CV Snapshot</th>
                    <th className="py-3 px-4">HR phụ trách</th>
                    <th className="py-3 px-4">Giai đoạn Pipeline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--tj-border-default)]">
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="py-3.5 px-4">
                        <p className="font-mono text-xs text-[var(--tj-text-secondary)]">{app.id}</p>
                        <p className="font-semibold text-[var(--tj-text-primary)]">{app.jobTitle}</p>
                        <p className="text-xs text-[var(--tj-text-secondary)]">Nộp: {app.submittedAt}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[var(--tj-text-secondary)]">
                        {app.cvSnapshotTitle}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Phân công HR cho hồ sơ ${app.id}`}
                          value={app.assignedHr || 'Trần Khánh Linh (HR)'}
                          onChange={(e) =>
                            onUpdateApplicationStage(app.id, app.stage, e.target.value)
                          }
                          className="h-9 px-2.5 rounded-lg border border-[var(--tj-border-default)] bg-white text-xs"
                        >
                          <option value="Trần Khánh Linh (HR)">Trần Khánh Linh (HR)</option>
                          <option value="Phạm Minh Châu (HR)">Phạm Minh Châu (HR)</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Cập nhật giai đoạn cho hồ sơ ${app.id}`}
                          value={app.stage}
                          onChange={(e) =>
                            onUpdateApplicationStage(
                              app.id,
                              e.target.value as ApplicationStage,
                              app.assignedHr
                            )
                          }
                          className="h-9 px-2.5 rounded-lg border border-[var(--tj-border-default)] bg-white text-xs font-medium"
                        >
                          <option value="submitted">Đã tiếp nhận</option>
                          <option value="reviewing">Đang sàng lọc</option>
                          <option value="interview">Mời phỏng vấn</option>
                          <option value="offered">Đề nghị nhận việc</option>
                          <option value="rejected">Từ chối</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <div className="space-y-4">
            <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[var(--tj-text-secondary)]">
                <Lock className="w-4 h-4 shrink-0" />
                <span>
                  Thông tin liên hệ được che mặc định. Chỉ mở khóa khi ứng viên có Consent hợp lệ và
                  gói còn lượt mở.
                </span>
              </div>
              <span className="font-mono text-xs font-semibold text-[var(--tj-text-primary)] tabular-nums">
                Còn lại: {cvQuotaRemaining} lượt mở CV
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {searchableCandidates.map((cand) => {
                const contact = maskContactInfo(cand.rawPhone, cand.rawEmail, cand.contactUnlocked);
                const unlockCheck = canUnlockCvContact(cand, cvQuotaRemaining);

                return (
                  <article
                    key={cand.id}
                    className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[var(--tj-text-primary)]">
                          {cand.fullName}
                        </h3>
                        <StatusTag
                          tone={
                            cand.contactUnlocked
                              ? 'success'
                              : cand.consentGranted
                                ? 'info'
                                : 'warning'
                          }
                          label={
                            cand.contactUnlocked
                              ? 'Đã mở liên hệ'
                              : cand.consentGranted
                                ? 'Đã cấp Consent'
                                : 'Chưa cấp Consent'
                          }
                          showIcon
                        />
                      </div>
                      <p className="text-sm text-[var(--tj-text-secondary)]">{cand.headline}</p>
                      <p className="text-xs text-[var(--tj-text-secondary)]">
                        {cand.location} · {cand.experienceYears} năm KN · Kỳ vọng {cand.expectedSalary}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-xs text-[var(--tj-text-primary)]">
                        <span>SĐT: {contact.phone}</span>
                        <span aria-hidden="true">·</span>
                        <span>Email: {contact.email}</span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {cand.contactUnlocked ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#187445]">
                          <CheckCircle2 className="w-4 h-4" />
                          Liên hệ đã mở khóa
                        </span>
                      ) : unlockCheck.allowed ? (
                        <button
                          type="button"
                          onClick={() => setUnlockTarget(cand)}
                          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg text-xs font-semibold text-white whitespace-nowrap"
                          style={{ backgroundColor: 'var(--tj-primary)' }}
                        >
                          <Eye className="w-4 h-4" />
                          Mở thông tin liên hệ (-1 lượt)
                        </button>
                      ) : (
                        <div className="text-right space-y-1">
                          <button
                            type="button"
                            disabled
                            className="h-10 px-4 rounded-lg text-xs font-semibold bg-[#ECEFF2] text-[#657386] cursor-not-allowed whitespace-nowrap"
                          >
                            {unlockCheck.reason === 'no_consent'
                              ? 'Chưa có Consent'
                              : 'Hết lượt mở CV'}
                          </button>
                          <p className="text-[11px] text-[var(--tj-text-secondary)] max-w-[220px]">
                            {unlockCheck.message}
                          </p>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        <ConfirmDialog
          open={Boolean(unlockTarget)}
          title="Xác nhận mở thông tin liên hệ ứng viên"
          description={
            unlockTarget
              ? `Hành động này sẽ sử dụng 1 lượt mở CV từ gói hiện tại (còn ${cvQuotaRemaining} lượt) để hiển thị SĐT và Email của ${unlockTarget.fullName} và ghi nhận vào nhật ký truy cập.`
              : ''
          }
          confirmLabel="Xác nhận mở liên hệ"
          onConfirm={() => {
            if (unlockTarget) {
              onUnlockCandidateContact(unlockTarget.id);
              setUnlockTarget(null);
            }
          }}
          onClose={() => setUnlockTarget(null)}
        />
      </div>
    );
  }

  // =========================================================================
  // TJ-E-028 / TJ-E-029: Gói dịch vụ & Chuyển khoản thủ công (B-12)
  // =========================================================================
  return renderEmployerShell(
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
          Gói dịch vụ &amp; Thanh toán chuyển khoản (TJ-E-028 / TJ-E-029)
        </h1>
        <p className="text-xs text-[var(--tj-text-secondary)] mt-1">
          Quy tắc B-12: MVP chỉ hỗ trợ chuyển khoản ngân hàng + Admin CMS đối soát &amp; kích hoạt
          thủ công. Tạo đơn không tự kích hoạt gói. Giá và hạn mức hiện là dữ liệu minh họa (TBD).
        </p>
      </div>

      {/* Package Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            audience: 'Cho đội ngũ mới bắt đầu',
            name: 'Gói Miễn phí (Free Tier)',
            amount: '0 đ · Hạn mức TBD',
            limits: ['Đăng tin tuyển dụng tiêu chuẩn (duyệt theo Q22)', 'Quản lý Pipeline cơ bản', 'Không bao gồm lượt mở CV chủ động'],
            actionable: false,
          },
          {
            audience: 'Cho doanh nghiệp mở rộng tuyển dụng',
            name: 'Gói Doanh nghiệp Tiêu chuẩn (Minh họa)',
            amount: 'TBD (Mẫu: 3.500.000 đ / 30 ngày)',
            limits: ['Tăng hạn mức tin hiển thị đồng thời (TBD)', 'Tặng lượt mở thông tin liên hệ CV có Consent (TBD)', 'Hỗ trợ nhiều tài khoản HR và chi nhánh'],
            actionable: true,
          },
        ].map((pkg) => (
          <div
            key={pkg.name}
            className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[var(--tj-text-secondary)]">{pkg.audience}</p>
              <h2 className="text-lg font-semibold text-[var(--tj-text-primary)]">{pkg.name}</h2>
              <p className="font-mono text-sm font-semibold" style={{ color: 'var(--tj-primary)' }}>
                {pkg.amount}
              </p>
              <ul className="space-y-1.5 text-xs text-[var(--tj-text-secondary)] pt-2">
                {pkg.limits.map((lim) => (
                  <li key={lim}>• {lim}</li>
                ))}
              </ul>
            </div>
            {pkg.actionable ? (
              <button
                type="button"
                onClick={() => setSelectedPkg({ name: pkg.name, amount: pkg.amount })}
                className="h-10 px-4 rounded-lg text-sm font-semibold text-white w-full"
                style={{ backgroundColor: 'var(--tj-primary)' }}
              >
                Tạo đơn chuyển khoản
              </button>
            ) : (
              <StatusTag tone="neutral" label="Gói mặc định hiện tại" />
            )}
          </div>
        ))}
      </div>

      {/* Existing Orders Table */}
      <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--tj-border-default)]">
          <h2 className="text-sm font-semibold text-[var(--tj-text-primary)]">
            Lịch sử đơn hàng &amp; Trạng thái đối soát (TJ-E-030)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                <th className="py-2.5 px-4">Mã đơn</th>
                <th className="py-2.5 px-4">Gói dịch vụ</th>
                <th className="py-2.5 px-4">Mã chuyển khoản</th>
                <th className="py-2.5 px-4">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--tj-border-default)]">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="py-3 px-4 font-mono text-xs font-semibold">{ord.id}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[var(--tj-text-primary)]">{ord.packageName}</p>
                    <p className="text-xs text-[var(--tj-text-secondary)]">{ord.amountDisplay}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">{ord.transferCode}</td>
                  <td className="py-3 px-4">
                    <StatusTag
                      tone={
                        ord.status === 'activated'
                          ? 'success'
                          : ord.status === 'mismatch'
                            ? 'danger'
                            : 'warning'
                      }
                      label={
                        ord.status === 'activated'
                          ? 'Đã kích hoạt'
                          : ord.status === 'mismatch'
                            ? 'Chưa khớp giao dịch'
                            : 'Chờ CMS đối soát'
                      }
                      showIcon
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(selectedPkg)}
        title="Tạo đơn mua gói qua chuyển khoản ngân hàng (TJ-E-029)"
        description="Đã ghi nhận yêu cầu. Gói được kích hoạt sau khi kế toán Admin CMS đối soát sao kê chuyển khoản thành công (không thanh toán online tự động trong MVP)."
        confirmLabel="Xác nhận tạo đơn"
        onConfirm={() => {
          if (selectedPkg) {
            onCreateBankOrder(selectedPkg.name, selectedPkg.amount);
            setSelectedPkg(null);
          }
        }}
        onClose={() => setSelectedPkg(null)}
      >
        <div className="p-3.5 rounded-lg bg-[var(--tj-surface-app)] border border-[var(--tj-border-default)] text-xs space-y-1 font-mono">
          <p>Ngân hàng: Vietcombank · Chi nhánh Hà Nội (Minh họa)</p>
          <p>Chủ tài khoản: Công ty Cổ phần Công nghệ Wiinvent</p>
          <p>Nội dung CK: TAMMI-{Math.floor(100 + Math.random() * 899)}-WIINVENT</p>
        </div>
      </ConfirmDialog>
    </div>
  );
}
