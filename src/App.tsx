import React, { useEffect, useMemo, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Monitor,
  Smartphone,
} from 'lucide-react';
import {
  INITIAL_APPLICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CVS,
  INITIAL_JOBS,
  INITIAL_KYC_RECORDS,
  INITIAL_ORDERS,
  INITIAL_REVISION_CASE,
  INITIAL_SEARCHABLE_CANDIDATES,
  SCREEN_DEFINITIONS,
} from './data/tammiData';
import type {
  ApplicationStage,
  AuditLogEntry,
  BankTransferOrder,
  CandidateApplication,
  CandidateCv,
  EmployerJobFormInput,
  JobPosting,
  JobRevisionCase,
  KycRecord,
  KycStatus,
  PortalId,
  ScreenId,
  SearchableCandidateRecord,
  UiStateMode,
  ViewportMode,
  VisualDirection,
} from './types/tammi';
import { canApplyToJob, canUnlockCvContact } from './utils/tammiLogic';
import {
  TammiLogo,
  ToastBanner,
  UiStateOverlay,
  type StatusTone,
} from './components/shared/TammiPrimitives';
import { CandidateScreens } from './components/candidate/CandidateScreens';
import { EmployerScreens } from './components/employer/EmployerScreens';
import { AdminCmsScreens } from './components/admin/AdminCmsScreens';
import { DesignSystemScreen } from './components/design-system/DesignSystemScreen';

const PORTAL_DEFAULT_SCREEN: Record<PortalId, ScreenId> = {
  candidate: 'TJ-C-001',
  employer: 'TJ-E-006',
  admin: 'TJ-A-002',
  'design-system': 'T10-DS',
};

export default function App() {
  // Navigation & Studio Controls
  const [activeScreen, setActiveScreen] = useState<ScreenId>('TJ-C-001');
  const [direction, setDirection] = useState<VisualDirection>('A');
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [uiStateMode, setUiStateMode] = useState<UiStateMode>('default');
  const [fullPreview, setFullPreview] = useState(false);

  // Shared Domain State across Candidate, Employer & Admin CMS
  const [jobs, setJobs] = useState<JobPosting[]>(INITIAL_JOBS);
  const [selectedJobId, setSelectedJobId] = useState<string>(INITIAL_JOBS[0].id);
  const [savedJobIds, setSavedJobIds] = useState<string[]>(['JOB-2026-002']);
  const [cvs, setCvs] = useState<CandidateCv[]>(INITIAL_CVS);
  const [applications, setApplications] = useState<CandidateApplication[]>(INITIAL_APPLICATIONS);
  const [kycRecords, setKycRecords] = useState<KycRecord[]>(INITIAL_KYC_RECORDS);
  const [employerKycStatus, setEmployerKycStatus] = useState<KycStatus>('approved');
  const [revisionCase, setRevisionCase] = useState<JobRevisionCase>(INITIAL_REVISION_CASE);
  const [searchableCandidates, setSearchableCandidates] = useState<SearchableCandidateRecord[]>(
    INITIAL_SEARCHABLE_CANDIDATES
  );
  const [cvQuotaRemaining, setCvQuotaRemaining] = useState<number>(3);
  const [orders, setOrders] = useState<BankTransferOrder[]>(INITIAL_ORDERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  // Toast feedback
  const [toast, setToast] = useState<{ message: string; tone: StatusTone } | null>(null);

  const showToast = (message: string, tone: StatusTone = 'success') => {
    setToast({ message, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const currentScreenDef = useMemo(
    () => SCREEN_DEFINITIONS.find((s) => s.id === activeScreen) || SCREEN_DEFINITIONS[0],
    [activeScreen]
  );

  const activePortal = currentScreenDef.portal;

  const portalScreens = useMemo(
    () => SCREEN_DEFINITIONS.filter((s) => s.portal === activePortal),
    [activePortal]
  );

  const navigateToScreen = (id: ScreenId) => {
    const target = SCREEN_DEFINITIONS.find((s) => s.id === id);
    if (!target) return;
    setActiveScreen(id);
    setUiStateMode('default');
    if (!target.supportsMobileH5 && viewportMode === 'mobile') {
      setViewportMode('desktop');
    }
  };

  const handleSelectPortal = (portal: PortalId) => {
    navigateToScreen(PORTAL_DEFAULT_SCREEN[portal]);
  };

  const appendAudit = (action: string, targetId: string, reason?: string) => {
    const now = new Date();
    const ts = `26/11/2026 · ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const entry: AuditLogEntry = {
      id: `AUD-${Math.floor(510 + Math.random() * 480)}`,
      timestamp: ts,
      actor: 'admin.ops@cms.tammi.vn',
      actorType: 'Admin',
      action,
      targetId,
      reason,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  // Candidate Handlers
  const handleToggleSaveJob = (jobId: string) => {
    setSavedJobIds((prev) => {
      const exists = prev.includes(jobId);
      showToast(
        exists ? 'Đã bỏ lưu tin tuyển dụng.' : 'Đã lưu tin tuyển dụng vào danh sách của bạn.',
        'info'
      );
      return exists ? prev.filter((id) => id !== jobId) : [...prev, jobId];
    });
  };

  const handleUpdateCv = (updated: CandidateCv) => {
    setCvs((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleUploadMockCv = (fileName: string) => {
    const newCv: CandidateCv = {
      id: `CV-2026-0${cvs.length + 1}`,
      title: fileName,
      templateId: 'tpl-04',
      updatedAt: 'Vừa tải lên',
      source: 'upload',
      fileName,
      isSearchable: false,
      fullName: 'Nguyễn Minh Quân',
      headline: 'Hồ sơ PDF tải lên',
      email: 'minhquan.design@tammi.vn',
      phone: '0912 458 729',
      location: 'Hà Nội',
      summary: 'Bản CV PDF đã được tải lên và quét an toàn định dạng.',
      skills: ['Product Design', 'UI/UX'],
    };
    setCvs((prev) => [newCv, ...prev]);
  };

  const handleSubmitApplication = ({
    jobId,
    cvId,
    screeningAnswers,
  }: {
    jobId: string;
    cvId: string;
    screeningAnswers: Record<string, string>;
  }): CandidateApplication | null => {
    const job = jobs.find((j) => j.id === jobId);
    const cv = cvs.find((c) => c.id === cvId);
    if (!job || !cv) return null;

    const check = canApplyToJob(job, applications);
    if (!check.allowed) {
      showToast(check.message || 'Không thể ứng tuyển vị trí này.', 'warning');
      return null;
    }

    const appId = `APP-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const newApp: CandidateApplication = {
      id: appId,
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.companyName,
      location: job.location,
      salaryDisplay: job.salaryDisplay,
      cvId: cv.id,
      cvSnapshotTitle: `${cv.title} (Snapshot)`,
      submittedAt: '26/11/2026 · Vừa xong',
      stage: 'submitted',
      assignedHr: 'Trần Khánh Linh (HR)',
      screeningAnswers,
    };

    setApplications((prev) => [newApp, ...prev]);
    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, applicantsCount: j.applicantsCount + 1 } : j))
    );
    showToast(`Ứng tuyển thành công. Mã hồ sơ: ${appId}.`, 'success');
    return newApp;
  };

  // Employer Handlers
  const handleCreateJob = (input: EmployerJobFormInput, asDraft: boolean) => {
    const newJobId = `JOB-2026-00${jobs.length + 1}`;
    const newJob: JobPosting = {
      id: newJobId,
      title: input.title.trim(),
      companyName: 'Công ty Cổ phần Công nghệ Wiinvent',
      companyInitial: 'W',
      companyVerified: employerKycStatus === 'approved',
      verificationSource: 'Đã xác minh GPKD · 12/11/2026',
      location: input.location,
      salaryMin: Number(input.salaryMin),
      salaryMax: Number(input.salaryMax),
      salaryDisplay: `${input.salaryMin}–${input.salaryMax} triệu`,
      experience: input.experience,
      workMode: input.workMode,
      industry: input.industry,
      publishedAt: '26/11/2026',
      expiresInDays: 30,
      status: asDraft ? 'draft' : 'pending_review',
      riskScore: 'Thấp',
      applicantsCount: 0,
      summary: input.summary.trim(),
      responsibilities: [input.summary.trim()],
      requirements: ['Đáp ứng yêu cầu chuyên môn và bảo mật thông tin theo vị trí.'],
      benefits: ['Chế độ BHXH đầy đủ và xét thưởng định kỳ.'],
      screeningQuestions: [],
    };
    setJobs((prev) => [newJob, ...prev]);
    showToast(
      asDraft
        ? `Đã lưu bản nháp tin tuyển dụng ${newJobId}.`
        : `Đã gửi tin ${newJobId} vào hàng đợi kiểm duyệt CMS.`,
      'success'
    );
  };

  const handleSubmitKyc = (payload: {
    companyName: string;
    taxCode: string;
    representative: string;
    docName: string;
  }) => {
    setEmployerKycStatus('pending');
    const newKyc: KycRecord = {
      id: `KYC-2026-0${kycRecords.length + 20}`,
      companyName: payload.companyName,
      taxCode: payload.taxCode,
      representative: payload.representative,
      representativePhone: '0988 120 456',
      submittedAt: '26/11/2026 · Vừa gửi',
      documentName: payload.docName,
      address: 'Tầng 12, Cầu Giấy, Hà Nội',
      status: 'pending',
      slaRemaining: 'Còn 4 giờ 00 phút',
    };
    setKycRecords((prev) => [newKyc, ...prev]);
    showToast(`Đã gửi hồ sơ KYC ${newKyc.id} tới hàng đợi Admin CMS.`, 'success');
  };

  const handleUpdateApplicationStage = (
    appId: string,
    stage: ApplicationStage,
    assignedHr?: string
  ) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, stage, assignedHr: assignedHr || a.assignedHr } : a))
    );
    showToast(`Đã cập nhật trạng thái hồ sơ ${appId}.`, 'info');
  };

  const handleUnlockCandidateContact = (candidateId: string) => {
    const target = searchableCandidates.find((c) => c.id === candidateId);
    if (!target) return;
    const check = canUnlockCvContact(target, cvQuotaRemaining);
    if (!check.allowed) {
      showToast(check.message, 'warning');
      return;
    }
    setSearchableCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, contactUnlocked: true } : c))
    );
    setCvQuotaRemaining((q) => Math.max(0, q - 1));
    showToast(`Đã mở thông tin liên hệ của ${target.fullName} (-1 lượt mở CV).`, 'success');
  };

  const handleCreateBankOrder = (packageName: string, amountDisplay: string) => {
    const orderId = `TJ-ORD-2026-${Math.floor(110 + Math.random() * 880)}`;
    const newOrder: BankTransferOrder = {
      id: orderId,
      companyName: 'Công ty Cổ phần Công nghệ Wiinvent',
      packageName,
      amountDisplay,
      transferCode: `TAMMI${orderId.slice(-3)}WIINVENT`,
      createdAt: '26/11/2026 · Vừa tạo',
      receiptFile: 'UNC_MoiTao_26112026.png',
      status: 'in_review',
      note: 'Đơn mới tạo chờ Admin CMS đối soát sao kê.',
    };
    setOrders((prev) => [newOrder, ...prev]);
    showToast(
      `Đã ghi nhận đơn ${orderId}. Gói được kích hoạt sau khi chuyển khoản được xác nhận.`,
      'info'
    );
  };

  // Admin CMS Handlers
  const handleDecideKyc = (kycId: string, status: KycStatus, reason: string) => {
    setKycRecords((prev) =>
      prev.map((k) =>
        k.id === kycId
          ? {
              ...k,
              status,
              reviewerNote: reason || (status === 'approved' ? 'Đã đối chiếu hợp lệ.' : k.reviewerNote),
              slaRemaining: status === 'approved' ? 'Đã hoàn tất' : 'Đã phản hồi',
            }
          : k
      )
    );
    const actionLabel =
      status === 'approved'
        ? 'Phê duyệt KYC doanh nghiệp'
        : status === 'needs_info'
          ? 'Yêu cầu bổ sung hồ sơ KYC'
          : 'Từ chối hồ sơ KYC';
    appendAudit(actionLabel, kycId, reason || 'Hợp lệ theo giấy phép ĐKKD.');
    showToast(`${actionLabel} (${kycId}) thành công.`, status === 'rejected' ? 'warning' : 'success');
  };

  const handleDecideJob = (jobId: string, decision: 'published' | 'rejected', reason: string) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status: decision } : j)));
    const label =
      decision === 'published' ? 'Phê duyệt tin tuyển dụng công khai' : 'Từ chối tin tuyển dụng';
    appendAudit(label, jobId, reason || 'Đạt tiêu chuẩn nội dung tuyển dụng.');
    showToast(`${label} (${jobId}).`, decision === 'published' ? 'success' : 'warning');
  };

  const handleDecideRevision = (decision: 'approved' | 'rejected', reason: string) => {
    setRevisionCase((prev) => ({ ...prev, status: decision, reviewerNote: reason }));
    if (decision === 'approved') {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === revisionCase.jobId
            ? {
                ...j,
                title: revisionCase.pendingVersion.title,
                salaryDisplay: revisionCase.pendingVersion.salaryDisplay,
                workMode: revisionCase.pendingVersion.workMode as JobPosting['workMode'],
                summary: revisionCase.pendingVersion.summary,
                status: 'published',
                hasPendingRevision: false,
              }
            : j
        )
      );
      appendAudit('Phê duyệt bản sửa tin (áp dụng v2)', revisionCase.id, reason || 'Khớp quy tắc B-05.');
      showToast('Đã phê duyệt bản sửa v2 và cập nhật tin đang hiển thị.', 'success');
    } else {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === revisionCase.jobId
            ? { ...j, status: 'published', hasPendingRevision: false }
            : j
        )
      );
      appendAudit('Từ chối bản sửa tin (giữ bản v1)', revisionCase.id, reason);
      showToast('Đã từ chối bản sửa; bản đang công khai (v1) tiếp tục hiển thị.', 'warning');
    }
  };

  const handleDecideOrder = (
    orderId: string,
    decision: 'activated' | 'mismatch',
    reason: string
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: decision, note: reason || o.note } : o
      )
    );
    if (decision === 'activated') {
      setCvQuotaRemaining((q) => q + 10);
      appendAudit('Đối soát chuyển khoản & Kích hoạt gói thủ công', orderId, reason || 'Khớp sao kê.');
      showToast(`Đã xác nhận & kích hoạt gói cho đơn ${orderId} (+10 lượt mở CV minh họa).`, 'success');
    } else {
      appendAudit('Đánh dấu giao dịch không khớp / Treo đơn', orderId, reason);
      showToast(`Đã đánh dấu treo đơn ${orderId} do sai lệch đối soát.`, 'warning');
    }
  };

  const renderActiveScreen = () => {
    if (uiStateMode !== 'default' && activePortal !== 'design-system') {
      return (
        <UiStateOverlay
          mode={uiStateMode}
          screenTitle={`${currentScreenDef.id} — ${currentScreenDef.title}`}
          onReset={() => setUiStateMode('default')}
        />
      );
    }

    if (activePortal === 'candidate') {
      return (
        <CandidateScreens
          activeScreen={activeScreen}
          viewportMode={viewportMode}
          jobs={jobs}
          savedJobIds={savedJobIds}
          cvs={cvs}
          applications={applications}
          selectedJobId={selectedJobId}
          onSelectJob={(jobId, nav) => {
            setSelectedJobId(jobId);
            if (nav) navigateToScreen(nav);
          }}
          onNavigateScreen={navigateToScreen}
          onToggleSaveJob={handleToggleSaveJob}
          onUpdateCv={handleUpdateCv}
          onUploadMockCv={handleUploadMockCv}
          onSubmitApplication={handleSubmitApplication}
          onToast={showToast}
        />
      );
    }

    if (activePortal === 'employer') {
      return (
        <EmployerScreens
          activeScreen={activeScreen}
          showPortalSidebar={fullPreview}
          jobs={jobs}
          applications={applications}
          searchableCandidates={searchableCandidates}
          orders={orders}
          employerKycStatus={employerKycStatus}
          cvQuotaRemaining={cvQuotaRemaining}
          onNavigateScreen={navigateToScreen}
          onCreateJob={handleCreateJob}
          onSubmitKyc={handleSubmitKyc}
          onUpdateApplicationStage={handleUpdateApplicationStage}
          onUnlockCandidateContact={handleUnlockCandidateContact}
          onCreateBankOrder={handleCreateBankOrder}
          onToast={showToast}
        />
      );
    }

    if (activePortal === 'admin') {
      return (
        <AdminCmsScreens
          activeScreen={activeScreen}
          showPortalSidebar={fullPreview}
          kycRecords={kycRecords}
          jobs={jobs}
          revisionCase={revisionCase}
          orders={orders}
          auditLogs={auditLogs}
          onNavigateScreen={navigateToScreen}
          onDecideKyc={handleDecideKyc}
          onDecideJob={handleDecideJob}
          onDecideRevision={handleDecideRevision}
          onDecideOrder={handleDecideOrder}
        />
      );
    }

    return (
      <DesignSystemScreen
        direction={direction}
        onChangeDirection={setDirection}
        onNavigateScreen={navigateToScreen}
      />
    );
  };

  return (
    <div
      data-direction={direction}
      className="min-h-screen flex flex-col bg-[var(--tj-surface-app)] text-[var(--tj-text-primary)]"
    >
      {/* Strict 3-Zone Top Bar Contract: Brand — 4 Single-line Nav Links — 1 Primary Action */}
      <header className="sticky top-0 z-40 bg-[var(--tj-surface-base)] border-b border-[var(--tj-border-default)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelectPortal('candidate')}
            className="whitespace-nowrap shrink-0 text-left"
          >
            <TammiLogo />
          </button>

          {/* Zone 2: 4 Single-line Portal Navigation Links */}
          <nav
            aria-label="Phân hệ Tammi Jobs"
            className="flex items-center gap-6 overflow-x-auto text-sm font-medium"
          >
            {(
              [
                { id: 'candidate', label: 'Ứng viên' },
                { id: 'employer', label: 'Nhà tuyển dụng' },
                { id: 'admin', label: 'Admin CMS' },
                { id: 'design-system', label: 'Design System' },
              ] as const
            ).map((item) => {
              const active = activePortal === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPortal(item.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'font-semibold text-[var(--tj-text-primary)]'
                      : 'border-transparent text-[var(--tj-text-secondary)] hover:text-[var(--tj-text-primary)]'
                  }`}
                  style={active ? { borderBottomColor: 'var(--tj-primary)' } : undefined}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setFullPreview((v) => !v)}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--tj-primary)' }}
            >
              {fullPreview ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  Mở thanh màn hình
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  Xem toàn khung
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Screen Navigator (Hidden in Full Preview) */}
        {!fullPreview && (
          <aside
            aria-label="Danh sách màn hình theo mã T11"
            className="w-full lg:w-[264px] shrink-0 bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-4 space-y-4"
          >
            <div className="space-y-1 pb-3 border-b border-[var(--tj-border-default)]">
              <h2 className="text-sm font-semibold text-[var(--tj-text-primary)]">
                Danh sách màn hình ({portalScreens.length})
              </h2>
              <p className="text-xs text-[var(--tj-text-secondary)]">
                Mã màn hình truy vết theo T11 Screen Inventory.
              </p>
            </div>

            <div className="space-y-1">
              {portalScreens.map((scr) => {
                const selected = activeScreen === scr.id;
                return (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => navigateToScreen(scr.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors border ${
                      selected
                        ? 'border-transparent'
                        : 'border-transparent hover:bg-[var(--tj-surface-app)]'
                    }`}
                    style={
                      selected
                        ? { backgroundColor: 'var(--tj-primary-tint)' }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-[11px] font-semibold"
                        style={{
                          color: selected ? 'var(--tj-primary)' : 'var(--tj-text-secondary)',
                        }}
                      >
                        {scr.id}
                      </span>
                      <span className="text-[11px] text-[var(--tj-text-tertiary)]">{scr.wave}</span>
                    </div>
                    <p
                      className={`text-sm mt-0.5 leading-snug ${
                        selected
                          ? 'font-semibold text-[var(--tj-text-primary)]'
                          : 'font-medium text-[var(--tj-text-primary)]'
                      }`}
                    >
                      {scr.shortTitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Visual Direction Quick Switch */}
            <div className="pt-3 border-t border-[var(--tj-border-default)] space-y-2">
              <p className="text-xs font-semibold text-[var(--tj-text-secondary)]">
                Định hướng màu (T10)
              </p>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[var(--tj-surface-subtle)]">
                <button
                  type="button"
                  onClick={() => setDirection('A')}
                  className={`py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    direction === 'A'
                      ? 'bg-white text-[#C72645] shadow-xs'
                      : 'text-[var(--tj-text-secondary)]'
                  }`}
                >
                  Option A
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('B')}
                  className={`py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    direction === 'B'
                      ? 'bg-white text-[#244967] shadow-xs'
                      : 'text-[var(--tj-text-secondary)]'
                  }`}
                >
                  Option B
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* Right Screen Canvas + Workspace Toolbar */}
        <main className="flex-1 min-w-0 w-full space-y-4">
          {/* Contextual Screen Meta & Inspection Toolbar */}
          <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--tj-text-secondary)]">
                <span className="font-mono font-semibold text-[var(--tj-text-primary)]">
                  {currentScreenDef.id}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[var(--tj-text-primary)]">
                  {currentScreenDef.title}
                </span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline font-mono">{currentScreenDef.featureRef}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {/* Viewport Toggle (only for responsive Candidate H5 screens) */}
              {currentScreenDef.supportsMobileH5 && (
                <div className="inline-flex p-0.5 rounded-lg bg-[var(--tj-surface-subtle)] border border-[var(--tj-border-default)]">
                  <button
                    type="button"
                    onClick={() => setViewportMode('desktop')}
                    aria-label="Chế độ Desktop"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      viewportMode === 'desktop'
                        ? 'bg-white text-[var(--tj-text-primary)] shadow-xs'
                        : 'text-[var(--tj-text-secondary)]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode('mobile')}
                    aria-label="Chế độ Mobile H5"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      viewportMode === 'mobile'
                        ? 'bg-white text-[var(--tj-text-primary)] shadow-xs'
                        : 'text-[var(--tj-text-secondary)]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Mobile H5
                  </button>
                </div>
              )}

              {/* T10 UI State Simulator */}
              {activePortal !== 'design-system' && (
                <div className="flex items-center gap-1.5">
                  <label htmlFor="ui-state-select" className="text-xs text-[var(--tj-text-secondary)]">
                    Trạng thái UI:
                  </label>
                  <select
                    id="ui-state-select"
                    value={uiStateMode}
                    onChange={(e) => setUiStateMode(e.target.value as UiStateMode)}
                    className="h-8 px-2.5 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] text-xs font-medium text-[var(--tj-text-primary)]"
                  >
                    <option value="default">Mặc định (Có dữ liệu)</option>
                    <option value="loading">Đang tải (Loading)</option>
                    <option value="empty">Trống (Empty)</option>
                    <option value="error">Lỗi kết nối (Error)</option>
                    <option value="permission_denied">Không có quyền (TJ-O-021)</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Screen Frame */}
          <div
            className={
              viewportMode === 'mobile' && currentScreenDef.supportsMobileH5
                ? 'mx-auto w-full max-w-[390px] bg-[var(--tj-surface-app)] border-2 border-[#182538]/20 rounded-[28px] p-4 shadow-md'
                : 'w-full'
            }
            data-testid="active-screen-canvas"
          >
            {viewportMode === 'mobile' && currentScreenDef.supportsMobileH5 && (
              <div className="flex items-center justify-between text-[11px] font-medium text-[var(--tj-text-secondary)] pb-3 mb-3 border-b border-[var(--tj-border-default)]">
                <span>Tammi H5 WebView · 390px</span>
                <span className="font-mono">{currentScreenDef.id}</span>
              </div>
            )}
            {renderActiveScreen()}
          </div>
        </main>
      </div>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--tj-text-secondary)]">
          <span>Tammi Jobs · Giao diện mẫu tương tác theo T10–T15 (Dữ liệu minh họa)</span>
          <span>Định hướng hiện tại: Option {direction} · WCAG 2.2 AA</span>
        </div>
      </footer>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
