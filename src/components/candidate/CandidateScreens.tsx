import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Copy,
  FileText,
  Filter,
  Lock,
  MapPin,
  MessageSquare,
  Search,
  Share2,
  ShieldCheck,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { CANDIDATE_AVATAR, HERO_OFFICE_IMAGE, MVP_CV_TEMPLATES } from '../../data/tammiData';
import type {
  CandidateApplication,
  CandidateCv,
  JobFilters,
  JobPosting,
  ScreenId,
  ViewportMode,
} from '../../types/tammi';
import { canApplyToJob, filterJobs } from '../../utils/tammiLogic';
import { ConfirmDialog, StatusTag, type StatusTone } from '../shared/TammiPrimitives';

interface CandidateScreensProps {
  activeScreen: ScreenId;
  viewportMode: ViewportMode;
  jobs: JobPosting[];
  savedJobIds: string[];
  cvs: CandidateCv[];
  applications: CandidateApplication[];
  selectedJobId: string;
  onSelectJob: (jobId: string, navigateTo?: ScreenId) => void;
  onNavigateScreen: (id: ScreenId) => void;
  onToggleSaveJob: (jobId: string) => void;
  onUpdateCv: (cv: CandidateCv) => void;
  onUploadMockCv: (fileName: string) => void;
  onSubmitApplication: (payload: {
    jobId: string;
    cvId: string;
    screeningAnswers: Record<string, string>;
  }) => CandidateApplication | null;
  onToast: (message: string, tone?: StatusTone) => void;
}

const LOCATIONS = ['Tất cả', 'Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng'];

export function CandidateScreens({
  activeScreen,
  viewportMode,
  jobs,
  savedJobIds,
  cvs,
  applications,
  selectedJobId,
  onSelectJob,
  onNavigateScreen,
  onToggleSaveJob,
  onUpdateCv,
  onUploadMockCv,
  onSubmitApplication,
  onToast,
}: CandidateScreensProps) {
  const isMobile = viewportMode === 'mobile';

  const [filters, setFilters] = useState<JobFilters>({
    keyword: '',
    location: 'Tất cả',
    salaryBand: 'all',
    workMode: 'all',
    verifiedOnly: false,
  });

  // CV Builder state (TJ-C-009/010)
  const [activeCvId, setActiveCvId] = useState<string>(cvs[0]?.id || 'CV-2026-01');
  const activeCv = cvs.find((c) => c.id === activeCvId) || cvs[0];
  const [privacyDialogOpen, setPrivacyDialogOpen] = useState(false);

  // Apply flow state (TJ-C-014..017)
  const [applySelectedCvId, setApplySelectedCvId] = useState<string>(cvs[0]?.id || 'CV-2026-01');
  const [screeningAnswers, setScreeningAnswers] = useState<Record<string, string>>({});
  const [applyAgreed, setApplyAgreed] = useState(true);
  const [lastSubmittedApp, setLastSubmittedApp] = useState<CandidateApplication | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);

  // Job Detail helpers (TJ-C-003)
  const [chatFallbackVisible, setChatFallbackVisible] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  // Applications / Saved tabs (TJ-C-018)
  const [trackingTab, setTrackingTab] = useState<'applications' | 'saved'>('applications');

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];
  const filteredJobs = useMemo(() => filterJobs(jobs, filters), [jobs, filters]);
  const publicJobs = useMemo(
    () => jobs.filter((j) => j.status === 'published' || j.status === 'revision_pending' || j.status === 'expired'),
    [jobs]
  );

  const activeFilterCount =
    (filters.keyword.trim() ? 1 : 0) +
    (filters.location !== 'Tất cả' ? 1 : 0) +
    (filters.salaryBand !== 'all' ? 1 : 0) +
    (filters.workMode !== 'all' ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0);

  const clearFilters = () =>
    setFilters({
      keyword: '',
      location: 'Tất cả',
      salaryBand: 'all',
      workMode: 'all',
      verifiedOnly: false,
    });

  const renderJobCard = (job: JobPosting) => {
    const isSaved = savedJobIds.includes(job.id);
    const applyCheck = canApplyToJob(job, applications);
    const isApplied = applyCheck.reasonCode === 'duplicate';
    const isExpired = applyCheck.reasonCode === 'expired';

    return (
      <article
        key={job.id}
        className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 hover:border-[var(--tj-border-strong)] transition-colors flex flex-col justify-between gap-4"
      >
        <div className="space-y-3">
          <div className="flex items-start gap-3.5">
            <div
              className="w-11 h-11 rounded-lg bg-[var(--tj-surface-subtle)] border border-[var(--tj-border-default)] flex items-center justify-center font-bold text-base shrink-0"
              style={{ color: 'var(--tj-primary)' }}
              aria-hidden="true"
            >
              {job.companyInitial}
            </div>
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  setChatFallbackVisible(false);
                  onSelectJob(job.id, 'TJ-C-003');
                }}
                className="text-left text-base font-semibold text-[var(--tj-text-primary)] hover:underline line-clamp-2"
              >
                {job.title}
              </button>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--tj-text-secondary)]">
                <span className="truncate">{job.companyName}</span>
                {job.companyVerified && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span
                      className="inline-flex items-center gap-1 font-medium"
                      style={{ color: 'var(--tj-success-text)' }}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Đã xác minh
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            <span
              className="font-semibold tabular-nums px-2.5 py-1 rounded-md text-xs"
              style={{
                backgroundColor: 'var(--tj-primary-tint)',
                color: 'var(--tj-primary)',
              }}
            >
              {job.salaryDisplay}
            </span>
            <span className="text-xs text-[var(--tj-text-secondary)]">{job.location}</span>
            <span className="text-xs text-[var(--tj-text-tertiary)]" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-[var(--tj-text-secondary)]">{job.workMode}</span>
            <span className="text-xs text-[var(--tj-text-tertiary)]" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-[var(--tj-text-secondary)] tabular-nums">
              {isExpired ? 'Đã hết hạn' : `Còn ${job.expiresInDays} ngày`}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--tj-border-default)]">
          <div className="flex items-center gap-2">
            {isApplied ? (
              <StatusTag tone="success" label="Đã ứng tuyển" showIcon />
            ) : isExpired ? (
              <StatusTag tone="neutral" label="Hết hạn" />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setLastSubmittedApp(null);
                  setApplyError(null);
                  onSelectJob(job.id, 'TJ-C-014');
                }}
                className="h-10 px-4 rounded-lg text-sm font-semibold text-white transition-colors whitespace-nowrap"
                style={{ backgroundColor: 'var(--tj-primary)' }}
              >
                Ứng tuyển
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleSaveJob(job.id)}
              aria-label={isSaved ? `Bỏ lưu ${job.title}` : `Lưu tin ${job.title}`}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-xs font-medium text-[var(--tj-text-secondary)] hover:text-[var(--tj-text-primary)] hover:bg-[var(--tj-surface-subtle)] transition-colors whitespace-nowrap"
            >
              {isSaved ? (
                <BookmarkCheck className="w-4 h-4" style={{ color: 'var(--tj-primary)' }} />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
              <span>{isSaved ? 'Đã lưu' : 'Lưu tin'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setChatFallbackVisible(false);
              onSelectJob(job.id, 'TJ-C-003');
            }}
            className="text-xs font-semibold text-[var(--tj-text-secondary)] hover:text-[var(--tj-text-primary)] whitespace-nowrap"
          >
            Xem chi tiết
          </button>
        </div>
      </article>
    );
  };

  // Candidate Sub-Navigation Bar (inside the Candidate Portal frame)
  const renderCandidateNav = () => (
    <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl px-4 py-3 mb-5 flex items-center justify-between gap-4 overflow-x-auto">
      <div className="flex items-center gap-5 text-sm font-medium shrink-0">
        {[
          { id: 'TJ-C-001' as ScreenId, label: 'Việc làm' },
          { id: 'TJ-C-002' as ScreenId, label: 'Tìm kiếm' },
          { id: 'TJ-C-009' as ScreenId, label: 'CV của tôi (10 mẫu)' },
          {
            id: 'TJ-C-018' as ScreenId,
            label: `Đã ứng tuyển (${applications.length})`,
          },
        ].map((nav) => {
          const active =
            activeScreen === nav.id ||
            (nav.id === 'TJ-C-002' && activeScreen === 'TJ-C-003') ||
            (nav.id === 'TJ-C-018' && activeScreen === 'TJ-C-014');
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => onNavigateScreen(nav.id)}
              className={`py-1 text-sm transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                active
                  ? 'font-semibold text-[var(--tj-text-primary)]'
                  : 'border-transparent text-[var(--tj-text-secondary)] hover:text-[var(--tj-text-primary)]'
              }`}
              style={active ? { borderBottomColor: 'var(--tj-primary)' } : undefined}
            >
              {nav.label}
            </button>
          );
        })}
      </div>

      {!isMobile && (
        <div className="flex items-center gap-2.5 shrink-0">
          <img
            src={CANDIDATE_AVATAR}
            alt="Nguyễn Minh Quân"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-[var(--tj-border-default)]"
          />
          <div className="text-xs leading-tight">
            <p className="font-semibold text-[var(--tj-text-primary)]">Nguyễn Minh Quân</p>
            <p className="text-[var(--tj-text-secondary)]">Tài khoản Ứng viên</p>
          </div>
        </div>
      )}
    </div>
  );

  // =========================================================================
  // TJ-C-001: Trang chủ việc làm
  // =========================================================================
  if (activeScreen === 'TJ-C-001') {
    return (
      <div>
        {renderCandidateNav()}
        <div className="space-y-6">
          {/* Hero Split / Search Anchor */}
          <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'} items-stretch`}>
              <div className={`${isMobile ? 'p-5' : 'p-8 lg:col-span-7'} flex flex-col justify-center space-y-5`}>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--tj-text-secondary)]">
                    Nền tảng tuyển dụng Tammi Jobs · Web &amp; H5
                  </p>
                  <h1
                    className={`${
                      isMobile ? 'text-2xl leading-8' : 'text-[32px] leading-[40px]'
                    } font-semibold text-[var(--tj-text-primary)] tracking-tight`}
                    style={{ textWrap: 'balance' }}
                  >
                    Tìm việc làm minh bạch từ doanh nghiệp đã xác minh
                  </h1>
                  <p className="text-sm text-[var(--tj-text-secondary)] leading-relaxed max-w-xl">
                    Khám phá cơ hội nghề nghiệp rõ mức lương, tạo hồ sơ chuyên nghiệp với đúng 10
                    mẫu CV tiêu chuẩn và theo dõi tiến độ ứng tuyển minh bạch.
                  </p>
                </div>

                {/* Search Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onNavigateScreen('TJ-C-002');
                  }}
                  className={`flex ${isMobile ? 'flex-col' : 'flex-col sm:flex-row'} gap-2.5`}
                >
                  <div className="relative flex-1">
                    <label htmlFor="home-job-search" className="sr-only">
                      Tìm chức danh, công ty hoặc kỹ năng
                    </label>
                    <Search
                      className="w-4 h-4 text-[var(--tj-text-tertiary)] absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="home-job-search"
                      type="text"
                      value={filters.keyword}
                      onChange={(e) => setFilters((f) => ({ ...f, keyword: e.target.value }))}
                      placeholder="Chức danh, kỹ năng, công ty…"
                      className="w-full h-11 pl-10 pr-3 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] text-sm text-[var(--tj-text-primary)] placeholder:text-[var(--tj-text-tertiary)]"
                    />
                  </div>
                  <div className={isMobile ? 'w-full' : 'sm:w-36'}>
                    <label htmlFor="home-location" className="sr-only">
                      Địa điểm làm việc
                    </label>
                    <select
                      id="home-location"
                      value={filters.location}
                      onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
                      className="w-full h-11 px-3 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] text-sm text-[var(--tj-text-primary)]"
                    >
                      {LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="h-11 px-5 rounded-lg text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                    style={{ backgroundColor: 'var(--tj-primary)' }}
                  >
                    Tìm việc làm
                  </button>
                </form>

                {/* Quick search shortcuts */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--tj-text-secondary)]">
                  <span>Gợi ý nhanh:</span>
                  {['Tuyển dụng', 'Product Designer', 'React', 'Kế toán'].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setFilters((f) => ({ ...f, keyword: term }));
                        onNavigateScreen('TJ-C-002');
                      }}
                      className="px-2.5 py-1 rounded-md border border-[var(--tj-border-default)] bg-[var(--tj-surface-app)] hover:bg-[var(--tj-surface-subtle)] text-[var(--tj-text-primary)] font-medium transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {!isMobile && (
                <div className="lg:col-span-5 relative min-h-[260px] bg-[var(--tj-surface-subtle)]">
                  <img
                    src={HERO_OFFICE_IMAGE}
                    alt="Không gian làm việc hiện đại tại doanh nghiệp đối tác Tammi Jobs"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#182538]/90 via-[#182538]/45 to-transparent flex items-end p-6">
                    <div className="text-white space-y-1">
                      <p className="text-xs font-medium text-white/80">
                        Quy tắc bảo vệ ứng viên Tammi Jobs
                      </p>
                      <p className="text-sm font-semibold">
                        CV mặc định riêng tư · 100% doanh nghiệp đăng tin qua xác minh KYC
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Featured Jobs */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[var(--tj-text-primary)]">
                  Việc làm phù hợp hôm nay
                </h2>
                <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
                  Hiển thị {publicJobs.length} tin tuyển dụng · Gợi ý dựa trên luật ngành nghề &amp;
                  địa điểm (MVP)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateScreen('TJ-C-002')}
                className="inline-flex items-center gap-1 text-sm font-semibold hover:underline whitespace-nowrap"
                style={{ color: 'var(--tj-primary)' }}
              >
                Xem tất cả
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4`}>
              {publicJobs.slice(0, 4).map(renderJobCard)}
            </div>
          </section>

          {/* CV Builder MVP 10 Templates Banner */}
          <section
            className="rounded-xl border border-[var(--tj-border-default)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            style={{ backgroundColor: 'var(--tj-primary-tint)' }}
          >
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-lg font-semibold text-[var(--tj-text-primary)]">
                Tạo CV chuẩn ATS với đúng 10 mẫu thiết kế chọn lọc
              </h2>
              <p className="text-sm text-[var(--tj-text-secondary)]">
                Lưu nhiều phiên bản CV, tải lên bản PDF có sẵn và kiểm soát hoàn toàn quyền riêng tư
                hồ sơ của bạn (tắt tìm kiếm mặc định).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateScreen('TJ-C-009')}
              className="h-11 px-5 rounded-lg text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--tj-primary)' }}
            >
              Mở thư viện 10 mẫu CV
            </button>
          </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TJ-C-002: Kết quả tìm kiếm & bộ lọc
  // =========================================================================
  if (activeScreen === 'TJ-C-002') {
    return (
      <div>
        {renderCandidateNav()}
        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'} gap-6`}>
          {/* Filter Sidebar (260-300px on desktop per T10) */}
          <aside
            className={`${
              isMobile ? '' : 'lg:col-span-4 xl:col-span-3'
            } bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-5 h-fit`}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--tj-border-default)]">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[var(--tj-text-secondary)]" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-[var(--tj-text-primary)]">
                  Bộ lọc tìm kiếm {activeFilterCount > 0 && `(${activeFilterCount})`}
                </h2>
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold hover:underline"
                  style={{ color: 'var(--tj-primary)' }}
                >
                  Xóa tất cả
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="search-kw"
                  className="block text-xs font-semibold text-[var(--tj-text-primary)]"
                >
                  Từ khóa công việc
                </label>
                <input
                  id="search-kw"
                  type="text"
                  value={filters.keyword}
                  onChange={(e) => setFilters((f) => ({ ...f, keyword: e.target.value }))}
                  placeholder="Chức danh, kỹ năng, công ty…"
                  className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="search-loc"
                  className="block text-xs font-semibold text-[var(--tj-text-primary)]"
                >
                  Địa điểm làm việc
                </label>
                <select
                  id="search-loc"
                  value={filters.location}
                  onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] text-sm"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="search-salary"
                  className="block text-xs font-semibold text-[var(--tj-text-primary)]"
                >
                  Mức lương (triệu/tháng)
                </label>
                <select
                  id="search-salary"
                  value={filters.salaryBand}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      salaryBand: e.target.value as JobFilters['salaryBand'],
                    }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] text-sm"
                >
                  <option value="all">Tất cả mức lương</option>
                  <option value="under15">Dưới 15 triệu</option>
                  <option value="15to25">15 – 25 triệu</option>
                  <option value="25to40">25 – 40 triệu</option>
                  <option value="over40">Trên 40 triệu</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--tj-text-primary)]">
                  Hình thức làm việc
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'Tại văn phòng', 'Hybrid', 'Từ xa'] as const).map((mode) => {
                    const active = filters.workMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setFilters((f) => ({ ...f, workMode: mode }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          active
                            ? 'text-white border-transparent'
                            : 'border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] text-[var(--tj-text-secondary)] hover:text-[var(--tj-text-primary)]'
                        }`}
                        style={active ? { backgroundColor: 'var(--tj-primary)' } : undefined}
                      >
                        {mode === 'all' ? 'Tất cả' : mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2.5 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.verifiedOnly}
                  onChange={(e) => setFilters((f) => ({ ...f, verifiedOnly: e.target.checked }))}
                  className="w-4 h-4 rounded accent-[#C72645]"
                />
                <span className="text-sm text-[var(--tj-text-primary)]">
                  Chỉ doanh nghiệp đã xác minh KYC
                </span>
              </label>
            </div>
          </aside>

          {/* Search Results */}
          <div className={`${isMobile ? '' : 'lg:col-span-8 xl:col-span-9'} space-y-4`}>
            <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-semibold text-[var(--tj-text-primary)]">
                  Kết quả tìm kiếm việc làm
                </h1>
                <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5 tabular-nums">
                  Tìm thấy <strong className="text-[var(--tj-text-primary)]">{filteredJobs.length}</strong>{' '}
                  vị trí phù hợp
                </p>
              </div>
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {filters.keyword.trim() && (
                    <button
                      type="button"
                      onClick={() => setFilters((f) => ({ ...f, keyword: '' }))}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--tj-surface-subtle)] text-[var(--tj-text-primary)]"
                    >
                      Từ khóa: {filters.keyword}
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {filters.location !== 'Tất cả' && (
                    <button
                      type="button"
                      onClick={() => setFilters((f) => ({ ...f, location: 'Tất cả' }))}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--tj-surface-subtle)] text-[var(--tj-text-primary)]"
                    >
                      {filters.location}
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {filteredJobs.length === 0 ? (
              <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-10 text-center space-y-3">
                <h3 className="text-base font-semibold text-[var(--tj-text-primary)]">
                  Không tìm thấy công việc phù hợp với bộ lọc hiện tại
                </h3>
                <p className="text-sm text-[var(--tj-text-secondary)]">
                  Hãy thử mở rộng khu vực, điều chỉnh mức lương hoặc xóa bớt tiêu chí lọc.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-10 px-4 rounded-lg text-sm font-semibold text-white"
                  style={{ backgroundColor: 'var(--tj-primary)' }}
                >
                  Xóa tất cả bộ lọc
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">{filteredJobs.map(renderJobCard)}</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TJ-C-003: Chi tiết công việc
  // =========================================================================
  if (activeScreen === 'TJ-C-003') {
    const isSaved = savedJobIds.includes(selectedJob.id);
    const applyCheck = canApplyToJob(selectedJob, applications);

    return (
      <div>
        {renderCandidateNav()}
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => onNavigateScreen('TJ-C-002')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tj-text-secondary)] hover:text-[var(--tj-text-primary)]"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại danh sách việc làm
          </button>

          {/* Job Header Card */}
          <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div
                  className="w-14 h-14 rounded-xl bg-[var(--tj-surface-subtle)] border border-[var(--tj-border-default)] flex items-center justify-center font-bold text-xl shrink-0"
                  style={{ color: 'var(--tj-primary)' }}
                >
                  {selectedJob.companyInitial}
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-[var(--tj-text-tertiary)]">
                      {selectedJob.id}
                    </span>
                    {selectedJob.status === 'expired' && (
                      <StatusTag tone="danger" label="Tin tuyển dụng đã hết hạn (30 ngày)" showIcon />
                    )}
                    {applyCheck.reasonCode === 'duplicate' && (
                      <StatusTag tone="success" label="Bạn đã ứng tuyển vị trí này" showIcon />
                    )}
                  </div>
                  <h1 className="text-2xl font-semibold text-[var(--tj-text-primary)] leading-snug">
                    {selectedJob.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--tj-text-secondary)]">
                    <span className="font-medium text-[var(--tj-text-primary)]">
                      {selectedJob.companyName}
                    </span>
                    {selectedJob.companyVerified && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className="inline-flex items-center gap-1 text-xs font-semibold"
                          style={{ color: 'var(--tj-success-text)' }}
                        >
                          <ShieldCheck className="w-4 h-4" />
                          {selectedJob.verificationSource || 'Doanh nghiệp đã xác minh'}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Group: 1 clear primary CTA + secondary actions */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {applyCheck.allowed ? (
                  <button
                    type="button"
                    onClick={() => {
                      setLastSubmittedApp(null);
                      setApplyError(null);
                      onNavigateScreen('TJ-C-014');
                    }}
                    className="h-11 px-5 rounded-lg text-sm font-semibold text-white transition-colors whitespace-nowrap"
                    style={{ backgroundColor: 'var(--tj-primary)' }}
                  >
                    Ứng tuyển ngay
                  </button>
                ) : applyCheck.reasonCode === 'duplicate' ? (
                  <button
                    type="button"
                    onClick={() => onNavigateScreen('TJ-C-018')}
                    className="h-11 px-5 rounded-lg text-sm font-semibold border border-[var(--tj-border-default)] text-[var(--tj-text-primary)] hover:bg-[var(--tj-surface-subtle)] whitespace-nowrap"
                  >
                    Xem hồ sơ đã gửi
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="h-11 px-5 rounded-lg text-sm font-semibold bg-[#ECEFF2] text-[#657386] cursor-not-allowed whitespace-nowrap"
                  >
                    Tin đã hết hạn
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleSaveJob(selectedJob.id)}
                  className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg text-sm font-semibold border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] hover:bg-[var(--tj-surface-subtle)] text-[var(--tj-text-primary)] whitespace-nowrap"
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-4 h-4" style={{ color: 'var(--tj-primary)' }} />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                  {isSaved ? 'Đã lưu' : 'Lưu tin'}
                </button>

                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  aria-label="Chia sẻ tin tuyển dụng"
                  className="inline-flex items-center gap-1.5 h-11 px-3.5 rounded-lg text-sm font-medium border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] hover:bg-[var(--tj-surface-subtle)] text-[var(--tj-text-secondary)] whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4" />
                  Chia sẻ
                </button>
              </div>
            </div>

            {/* Key Job Facts Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[var(--tj-border-default)]">
              <div>
                <p className="text-xs text-[var(--tj-text-secondary)]">Mức lương</p>
                <p
                  className="text-sm font-semibold mt-0.5 tabular-nums"
                  style={{ color: 'var(--tj-primary)' }}
                >
                  {selectedJob.salaryDisplay}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--tj-text-secondary)]">Địa điểm</p>
                <p className="text-sm font-semibold text-[var(--tj-text-primary)] mt-0.5">
                  {selectedJob.location} · {selectedJob.workMode}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--tj-text-secondary)]">Kinh nghiệm</p>
                <p className="text-sm font-semibold text-[var(--tj-text-primary)] mt-0.5">
                  {selectedJob.experience}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--tj-text-secondary)]">Hạn hiển thị (30 ngày)</p>
                <p className="text-sm font-semibold text-[var(--tj-text-primary)] mt-0.5 tabular-nums">
                  {selectedJob.expiresInDays > 0
                    ? `Còn ${selectedJob.expiresInDays} ngày`
                    : 'Đã hết hạn'}
                </p>
              </div>
            </div>

            {/* Expired Notice (B-06) */}
            {applyCheck.reasonCode === 'expired' && (
              <div
                className="rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{ backgroundColor: 'var(--tj-danger-bg)', color: 'var(--tj-danger-text)' }}
              >
                <div className="flex items-start gap-2.5 text-sm">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>
                    Tin tuyển dụng đã hết hạn hiển thị sau 30 ngày kể từ lần công khai đầu tiên. Bạn
                    có thể khám phá các vị trí tương tự đang tuyển.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateScreen('TJ-C-002')}
                  className="text-xs font-semibold underline whitespace-nowrap"
                >
                  Xem việc làm tương tự
                </button>
              </div>
            )}
          </section>

          {/* Job Body + Tammi Assist Sidebar */}
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'} gap-6`}>
            <div
              className={`${
                isMobile ? '' : 'lg:col-span-8'
              } bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-6`}
            >
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                  Tóm tắt vị trí
                </h2>
                <p className="text-sm text-[var(--tj-text-secondary)] leading-relaxed">
                  {selectedJob.summary}
                </p>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                  Mô tả công việc
                </h2>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--tj-text-secondary)] leading-relaxed">
                  {selectedJob.responsibilities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                  Yêu cầu ứng viên
                </h2>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--tj-text-secondary)] leading-relaxed">
                  {selectedJob.requirements.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                  Quyền lợi &amp; đãi ngộ
                </h2>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--tj-text-secondary)] leading-relaxed">
                  {selectedJob.benefits.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <aside className={`${isMobile ? '' : 'lg:col-span-4'} space-y-4`}>
              {/* Tammi Chat Assist Card with Resilient Fallback (B-13 / T08) */}
              <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[var(--tj-text-primary)]">
                  Kết nối nhanh với Nhà tuyển dụng
                </h3>
                <p className="text-xs text-[var(--tj-text-secondary)] leading-relaxed">
                  Tammi Chat là tiện ích bổ trợ. Việc ứng tuyển trên Tammi Jobs luôn hoạt động độc
                  lập kể cả khi kết nối Chat tạm gián đoạn.
                </p>
                <button
                  type="button"
                  onClick={() => setChatFallbackVisible(true)}
                  className="w-full h-10 px-4 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] hover:bg-[var(--tj-surface-subtle)] text-sm font-semibold text-[var(--tj-text-primary)] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  Mở Tammi Chat
                </button>

                {chatFallbackVisible && (
                  <div
                    className="rounded-lg p-3.5 text-xs space-y-2"
                    style={{
                      backgroundColor: 'var(--tj-warning-bg)',
                      color: 'var(--tj-warning-text)',
                    }}
                    role="status"
                  >
                    <p className="font-semibold">
                      Chưa thể mở Tammi Chat. Bạn vẫn có thể tiếp tục tại Jobs.
                    </p>
                    <p>
                      Mã trạng thái T08 (TJ-O-018): Kết nối WebView/Chat chưa khả dụng trên phiên
                      trình duyệt này. Vui lòng dùng nút Ứng tuyển trực tiếp.
                    </p>
                  </div>
                )}
              </div>

              {/* Other Jobs */}
              <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[var(--tj-text-primary)]">
                  Việc làm khác đang tuyển
                </h3>
                <div className="divide-y divide-[var(--tj-border-default)]">
                  {publicJobs
                    .filter((j) => j.id !== selectedJob.id)
                    .slice(0, 3)
                    .map((other) => (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => {
                          setChatFallbackVisible(false);
                          onSelectJob(other.id, 'TJ-C-003');
                        }}
                        className="w-full text-left py-3 first:pt-1 last:pb-0 hover:opacity-80 transition-opacity"
                      >
                        <p className="text-sm font-semibold text-[var(--tj-text-primary)] line-clamp-1">
                          {other.title}
                        </p>
                        <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
                          {other.companyName} · {other.salaryDisplay}
                        </p>
                      </button>
                    ))}
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Share Link Dialog (OA / Community MVP = Copy Link Only) */}
        <ConfirmDialog
          open={shareModalOpen}
          title="Chia sẻ liên kết công việc (OA / Community)"
          description="Trong phạm vi MVP, bạn có thể sao chép đường dẫn tin tuyển dụng công khai để chia sẻ lên Tammi OA hoặc nhóm Cộng đồng."
          confirmLabel="Sao chép liên kết"
          onConfirm={() => {
            setShareModalOpen(false);
            onToast(`Đã sao chép liên kết công việc ${selectedJob.id}.`, 'success');
          }}
          onClose={() => setShareModalOpen(false)}
        >
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[var(--tj-surface-app)] border border-[var(--tj-border-default)] font-mono text-xs text-[var(--tj-text-secondary)]">
            <Copy className="w-4 h-4 shrink-0" />
            <span className="truncate">https://jobs.tammi.vn/viec-lam/{selectedJob.id}</span>
          </div>
        </ConfirmDialog>
      </div>
    );
  }

  // =========================================================================
  // TJ-C-009 / TJ-C-010 / TJ-C-013: Thư viện 10 mẫu CV & Quyền riêng tư
  // =========================================================================
  if (activeScreen === 'TJ-C-009') {
    const selectedTpl =
      MVP_CV_TEMPLATES.find((t) => t.id === activeCv.templateId) || MVP_CV_TEMPLATES[0];

    return (
      <div>
        {renderCandidateNav()}
        <div className="space-y-6">
          {/* Privacy Control Banner (W2-09: Default Private) */}
          <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: activeCv.isSearchable
                    ? 'var(--tj-success-bg)'
                    : 'var(--tj-surface-subtle)',
                  color: activeCv.isSearchable
                    ? 'var(--tj-success-text)'
                    : 'var(--tj-text-secondary)',
                }}
              >
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-[var(--tj-text-primary)]">
                    Quyền riêng tư CV (TJ-C-013 · Quy tắc W2-09)
                  </h2>
                  <StatusTag
                    tone={activeCv.isSearchable ? 'success' : 'neutral'}
                    label={activeCv.isSearchable ? 'Cho phép NTD tìm kiếm' : 'Đang ở chế độ riêng tư'}
                    showIcon
                  />
                </div>
                <p className="text-xs text-[var(--tj-text-secondary)] mt-1">
                  {activeCv.isSearchable
                    ? 'Nhà tuyển dụng đã xác minh có thể thấy hồ sơ tóm tắt. Số điện thoại & email vẫn bị che đến khi bạn đồng ý.'
                    : 'CV của bạn đang ở chế độ riêng tư. Không doanh nghiệp nào tìm thấy CV này khi bạn chưa bật công khai.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (activeCv.isSearchable) {
                    onUpdateCv({ ...activeCv, isSearchable: false });
                    onToast('Đã chuyển CV về chế độ riêng tư.', 'info');
                  } else {
                    setPrivacyDialogOpen(true);
                  }
                }}
                className="h-10 px-4 rounded-lg text-xs font-semibold border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] hover:bg-[var(--tj-surface-subtle)] text-[var(--tj-text-primary)] whitespace-nowrap"
              >
                {activeCv.isSearchable ? 'Tắt tìm kiếm CV' : 'Bật cho phép tìm kiếm'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const fileName = `CV_UngVien_${new Date().getHours()}${new Date().getMinutes()}.pdf`;
                  onUploadMockCv(fileName);
                  onToast(`Đã tải lên ${fileName} (quét định dạng hợp lệ).`, 'success');
                }}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg text-xs font-semibold text-white whitespace-nowrap"
                style={{ backgroundColor: 'var(--tj-primary)' }}
              >
                <Upload className="w-3.5 h-3.5" />
                Tải CV có sẵn
              </button>
            </div>
          </section>

          {/* 10 MVP Templates Grid */}
          <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-semibold text-[var(--tj-text-primary)]">
                  Thư viện đúng 10 mẫu CV tiêu chuẩn MVP (W2-08)
                </h1>
                <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
                  Chọn mẫu để xem trước trực tiếp ở khung bên dưới · Không hiển thị mẫu ngoài phạm vi
                  MVP.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="select-active-cv" className="text-xs text-[var(--tj-text-secondary)]">
                  Bản CV đang sửa:
                </label>
                <select
                  id="select-active-cv"
                  value={activeCv.id}
                  onChange={(e) => setActiveCvId(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] text-xs font-medium"
                >
                  {cvs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              className={`grid ${
                isMobile ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
              } gap-3`}
              data-testid="mvp-cv-template-grid"
            >
              {MVP_CV_TEMPLATES.map((tpl) => {
                const selected = activeCv.templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onUpdateCv({ ...activeCv, templateId: tpl.id })}
                    className={`text-left p-3 rounded-xl border transition-colors ${
                      selected
                        ? 'border-2 bg-[var(--tj-surface-app)]'
                        : 'border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] hover:border-[var(--tj-border-strong)]'
                    }`}
                    style={selected ? { borderColor: 'var(--tj-primary)' } : undefined}
                  >
                    {/* Mini visual layout schematic */}
                    <div className="h-16 rounded-md border border-[var(--tj-border-default)] bg-white p-2 mb-2.5 flex flex-col gap-1.5 overflow-hidden">
                      <div
                        className="h-2.5 w-14 rounded-sm"
                        style={{ backgroundColor: tpl.accentHex }}
                      />
                      <div className="flex gap-1.5 flex-1">
                        {tpl.layout === 'sidebar' && (
                          <div className="w-1/3 bg-[#F1F3F6] rounded-sm" />
                        )}
                        <div className="flex-1 space-y-1">
                          <div className="h-1.5 w-full bg-[#DCE2E8] rounded-sm" />
                          <div className="h-1.5 w-4/5 bg-[#DCE2E8] rounded-sm" />
                          <div className="h-1.5 w-2/3 bg-[#ECEFF2] rounded-sm" />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[11px] font-semibold text-[var(--tj-text-secondary)]">
                        {tpl.code}
                      </span>
                      {selected && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: 'var(--tj-primary)' }}
                        />
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[var(--tj-text-primary)] mt-0.5 line-clamp-1">
                      {tpl.name}
                    </p>
                    <p className="text-[11px] text-[var(--tj-text-secondary)] mt-0.5 line-clamp-1">
                      {tpl.styleTag}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Live Editor + Live CV Preview (TJ-C-010) */}
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'} gap-6`}>
            <section
              className={`${
                isMobile ? '' : 'lg:col-span-5'
              } bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-4`}
            >
              <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                Chỉnh sửa nhanh nội dung CV (TJ-C-010)
              </h2>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="cv-fullname"
                    className="block text-xs font-semibold text-[var(--tj-text-primary)] mb-1"
                  >
                    Họ và tên
                  </label>
                  <input
                    id="cv-fullname"
                    type="text"
                    value={activeCv.fullName}
                    onChange={(e) => onUpdateCv({ ...activeCv, fullName: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cv-headline"
                    className="block text-xs font-semibold text-[var(--tj-text-primary)] mb-1"
                  >
                    Vị trí ứng tuyển mong muốn
                  </label>
                  <input
                    id="cv-headline"
                    type="text"
                    value={activeCv.headline}
                    onChange={(e) => onUpdateCv({ ...activeCv, headline: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[var(--tj-border-default)] text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cv-summary"
                    className="block text-xs font-semibold text-[var(--tj-text-primary)] mb-1"
                  >
                    Giới thiệu bản thân
                  </label>
                  <textarea
                    id="cv-summary"
                    rows={4}
                    value={activeCv.summary}
                    onChange={(e) => onUpdateCv({ ...activeCv, summary: e.target.value })}
                    className="w-full p-3 rounded-lg border border-[var(--tj-border-default)] text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[var(--tj-text-secondary)]">
                  Cập nhật: {activeCv.updatedAt}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onToast(`Đã xuất file PDF cho mẫu ${selectedTpl.code} — ${selectedTpl.name}.`, 'success')
                  }
                  className="h-10 px-4 rounded-lg text-sm font-semibold text-white"
                  style={{ backgroundColor: 'var(--tj-primary)' }}
                >
                  Xuất CV PDF
                </button>
              </div>
            </section>

            {/* Live CV Canvas */}
            <section
              className={`${
                isMobile ? '' : 'lg:col-span-7'
              } bg-white border border-[var(--tj-border-default)] rounded-xl p-6 shadow-sm space-y-5`}
            >
              <div
                className="pb-4 border-b-2 flex flex-col sm:flex-row sm:items-end justify-between gap-2"
                style={{ borderColor: selectedTpl.accentHex }}
              >
                <div>
                  <h3 className="text-xl font-bold text-[#182538]">{activeCv.fullName}</h3>
                  <p className="text-sm font-medium mt-0.5" style={{ color: selectedTpl.accentHex }}>
                    {activeCv.headline}
                  </p>
                </div>
                <div className="text-xs text-[#4E5E73] space-y-0.5 sm:text-right font-mono">
                  <p>{activeCv.phone}</p>
                  <p>{activeCv.email}</p>
                  <p>{activeCv.location}</p>
                </div>
              </div>

              <div className={selectedTpl.layout === 'sidebar' ? 'grid grid-cols-1 sm:grid-cols-12 gap-5' : 'space-y-5'}>
                <div className={selectedTpl.layout === 'sidebar' ? 'sm:col-span-4 space-y-3' : 'space-y-2'}>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#182538]">
                    Kỹ năng chuyên môn
                  </h4>
                  <ul className="space-y-1 text-xs text-[#4E5E73]">
                    {activeCv.skills.map((skill) => (
                      <li key={skill}>• {skill}</li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-[#596C81] pt-2">
                    Mẫu áp dụng: {selectedTpl.code} — {selectedTpl.name}
                  </p>
                </div>
                <div className={selectedTpl.layout === 'sidebar' ? 'sm:col-span-8 space-y-4' : 'space-y-4'}>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#182538] mb-1.5">
                      Tóm tắt kinh nghiệm
                    </h4>
                    <p className="text-sm text-[#4E5E73] leading-relaxed">{activeCv.summary}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#182538] mb-1.5">
                      Kinh nghiệm nổi bật (Dữ liệu mẫu)
                    </h4>
                    <div className="text-sm text-[#4E5E73] space-y-1">
                      <p className="font-semibold text-[#182538]">
                        Product Designer · Công ty Công nghệ Ánh Dương (2023 – Hiện tại)
                      </p>
                      <p className="text-xs leading-relaxed">
                        Xây dựng thư viện component đa nền tảng và chuẩn hóa trải nghiệm biểu mẫu
                        tiếng Việt cho hơn 120.000 người dùng hoạt động hàng tháng.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* TJ-O-007 Confirm Searchable CV Consent */}
        <ConfirmDialog
          open={privacyDialogOpen}
          title="Xác nhận công khai CV trong kho ứng viên (TJ-O-007)"
          description="Khi bật chế độ này, doanh nghiệp đã xác minh KYC có thể tìm thấy tóm tắt kinh nghiệm của bạn. Số điện thoại và email của bạn vẫn bị che mặc định và chỉ mở khi bạn đồng ý kết nối."
          confirmLabel="Đồng ý cho phép tìm kiếm"
          onConfirm={() => {
            onUpdateCv({ ...activeCv, isSearchable: true });
            setPrivacyDialogOpen(false);
            onToast('Đã lưu bản ghi đồng ý (consent) và bật tìm kiếm CV.', 'success');
          }}
          onClose={() => setPrivacyDialogOpen(false)}
        />
      </div>
    );
  }

  // =========================================================================
  // TJ-C-014..017: Chọn CV, Câu hỏi sàng lọc, Snapshot & Ứng tuyển
  // =========================================================================
  if (activeScreen === 'TJ-C-014') {
    const applyCheck = canApplyToJob(selectedJob, applications);

    return (
      <div>
        {renderCandidateNav()}
        <div className="max-w-3xl mx-auto space-y-5">
          <button
            type="button"
            onClick={() => onNavigateScreen('TJ-C-003')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tj-text-secondary)] hover:text-[var(--tj-text-primary)]"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại chi tiết công việc
          </button>

          {/* Job Summary Bar */}
          <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--tj-text-secondary)]">Đang ứng tuyển vào vị trí</p>
              <h1 className="text-lg font-semibold text-[var(--tj-text-primary)] mt-0.5">
                {selectedJob.title}
              </h1>
              <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
                {selectedJob.companyName} · {selectedJob.location} · {selectedJob.salaryDisplay}
              </p>
            </div>
            <span className="font-mono text-xs text-[var(--tj-text-tertiary)] shrink-0">
              {selectedJob.id}
            </span>
          </section>

          {/* Success State (TJ-C-017) */}
          {lastSubmittedApp && lastSubmittedApp.jobId === selectedJob.id ? (
            <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-8 text-center space-y-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto"
                style={{ backgroundColor: 'var(--tj-success-bg)', color: 'var(--tj-success-text)' }}
              >
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-semibold text-[var(--tj-text-primary)]">
                  Ứng tuyển thành công. Mã hồ sơ:{' '}
                  <span className="font-mono">{lastSubmittedApp.id}</span>
                </h2>
                <p className="text-sm text-[var(--tj-text-secondary)] max-w-lg mx-auto">
                  Hệ thống đã lưu bản sao bất biến (CV Snapshot) của{' '}
                  <strong>{lastSubmittedApp.cvSnapshotTitle}</strong>. Việc chỉnh sửa CV gốc sau này
                  sẽ không làm thay đổi hồ sơ bạn đã nộp.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateScreen('TJ-C-018')}
                  className="h-10 px-5 rounded-lg text-sm font-semibold text-white"
                  style={{ backgroundColor: 'var(--tj-primary)' }}
                >
                  Theo dõi hồ sơ đã nộp
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateScreen('TJ-C-002')}
                  className="h-10 px-4 rounded-lg text-sm font-semibold border border-[var(--tj-border-default)] text-[var(--tj-text-primary)]"
                >
                  Tìm việc khác
                </button>
              </div>
            </section>
          ) : !applyCheck.allowed ? (
            /* Duplicate or Expired Guard (TJ-O-005 / TJ-O-006) */
            <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-8 text-center space-y-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto"
                style={{ backgroundColor: 'var(--tj-warning-bg)', color: 'var(--tj-warning-text)' }}
              >
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-semibold text-[var(--tj-text-primary)]">
                {applyCheck.message}
              </h2>
              <p className="text-sm text-[var(--tj-text-secondary)] max-w-md mx-auto">
                {applyCheck.reasonCode === 'duplicate'
                  ? 'Quy tắc W2-11: Mỗi tài khoản ứng viên chỉ nộp tối đa 1 hồ sơ cho cùng một mã tin tuyển dụng và không có thao tác rút hồ sơ thường.'
                  : 'Quy tắc B-06: Tin tuyển dụng đã hết hạn sau 30 ngày kể từ lần công khai đầu tiên.'}
              </p>
              <div className="flex items-center justify-center gap-3">
                {applyCheck.reasonCode === 'duplicate' && (
                  <button
                    type="button"
                    onClick={() => onNavigateScreen('TJ-C-018')}
                    className="h-10 px-5 rounded-lg text-sm font-semibold text-white"
                    style={{ backgroundColor: 'var(--tj-primary)' }}
                  >
                    Xem hồ sơ đã gửi
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigateScreen('TJ-C-002')}
                  className="h-10 px-4 rounded-lg text-sm font-semibold border border-[var(--tj-border-default)] text-[var(--tj-text-primary)]"
                >
                  Khám phá việc làm khác
                </button>
              </div>
            </section>
          ) : (
            /* Step 1: Select CV + Screening Questions + Confirm */
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!applySelectedCvId) {
                  setApplyError('Vui lòng chọn một bản CV để đính kèm hồ sơ ứng tuyển.');
                  return;
                }
                if (!applyAgreed) {
                  setApplyError('Vui lòng xác nhận thông tin CV trước khi gửi hồ sơ.');
                  return;
                }
                setApplyError(null);
                const created = onSubmitApplication({
                  jobId: selectedJob.id,
                  cvId: applySelectedCvId,
                  screeningAnswers,
                });
                if (created) {
                  setLastSubmittedApp(created);
                }
              }}
              className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-6"
            >
              {/* Select CV */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                    1. Chọn CV đính kèm (bắt buộc)
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigateScreen('TJ-C-009')}
                    className="text-xs font-semibold hover:underline"
                    style={{ color: 'var(--tj-primary)' }}
                  >
                    Chỉnh sửa / Tải thêm CV
                  </button>
                </div>

                <div className="space-y-2.5">
                  {cvs.map((cv) => {
                    const checked = applySelectedCvId === cv.id;
                    return (
                      <label
                        key={cv.id}
                        className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[var(--tj-surface-app)] border-2'
                            : 'border-[var(--tj-border-default)] hover:bg-[var(--tj-surface-app)]'
                        }`}
                        style={checked ? { borderColor: 'var(--tj-primary)' } : undefined}
                      >
                        <input
                          type="radio"
                          name="apply-cv"
                          value={cv.id}
                          checked={checked}
                          onChange={() => setApplySelectedCvId(cv.id)}
                          className="mt-1 accent-[#C72645]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <FileText className="w-4 h-4 text-[var(--tj-text-secondary)] shrink-0" />
                            <span className="text-sm font-semibold text-[var(--tj-text-primary)]">
                              {cv.title}
                            </span>
                            <StatusTag
                              tone="neutral"
                              label={cv.source === 'builder' ? 'Tạo trên Jobs' : 'PDF tải lên'}
                            />
                          </div>
                          <p className="text-xs text-[var(--tj-text-secondary)] mt-1">
                            {cv.headline} · Cập nhật {cv.updatedAt}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Screening Questions (TJ-C-015) */}
              {selectedJob.screeningQuestions.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[var(--tj-border-default)]">
                  <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                    2. Câu hỏi sàng lọc từ nhà tuyển dụng
                  </h2>
                  {selectedJob.screeningQuestions.map((question, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <label
                        htmlFor={`sq-${idx}`}
                        className="block text-sm font-medium text-[var(--tj-text-primary)]"
                      >
                        {question}
                      </label>
                      <input
                        id={`sq-${idx}`}
                        type="text"
                        value={screeningAnswers[question] || ''}
                        onChange={(e) =>
                          setScreeningAnswers((prev) => ({ ...prev, [question]: e.target.value }))
                        }
                        placeholder="Nhập câu trả lời ngắn gọn của bạn…"
                        className="w-full h-10 px-3.5 rounded-lg border border-[var(--tj-border-default)] text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Snapshot Commitment */}
              <div className="pt-4 border-t border-[var(--tj-border-default)] space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer text-sm text-[var(--tj-text-secondary)]">
                  <input
                    type="checkbox"
                    checked={applyAgreed}
                    onChange={(e) => setApplyAgreed(e.target.checked)}
                    className="mt-1 accent-[#C72645]"
                  />
                  <span>
                    Tôi xác nhận gửi bản sao CV snapshot hiện tại tới{' '}
                    <strong className="text-[var(--tj-text-primary)]">
                      {selectedJob.companyName}
                    </strong>
                    . Mỗi vị trí chỉ được nộp 1 lần và không thể tự rút hồ sơ sau khi gửi.
                  </span>
                </label>

                {applyError && (
                  <p className="text-xs font-semibold" style={{ color: 'var(--tj-danger-text)' }}>
                    {applyError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigateScreen('TJ-C-003')}
                    className="h-11 px-4 rounded-lg text-sm font-semibold border border-[var(--tj-border-default)] text-[var(--tj-text-primary)]"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="h-11 px-6 rounded-lg text-sm font-semibold text-white"
                    style={{ backgroundColor: 'var(--tj-primary)' }}
                  >
                    Xác nhận nộp hồ sơ
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // TJ-C-018: Hồ sơ đã ứng tuyển (Timeline) & Việc làm đã lưu (TJ-C-020)
  // =========================================================================
  const savedJobs = jobs.filter((j) => savedJobIds.includes(j.id));
  const stageSteps = [
    { key: 'submitted', label: 'Đã nộp' },
    { key: 'reviewing', label: 'Đang xem xét' },
    { key: 'interview', label: 'Phỏng vấn' },
    { key: 'offered', label: 'Kết quả' },
  ];

  const getStageIndex = (stage: CandidateApplication['stage']) => {
    if (stage === 'submitted') return 0;
    if (stage === 'reviewing') return 1;
    if (stage === 'interview') return 2;
    return 3;
  };

  return (
    <div>
      {renderCandidateNav()}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
              Theo dõi ứng tuyển &amp; Việc làm đã lưu
            </h1>
            <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
              Mã màn hình TJ-C-018 / TJ-C-019 / TJ-C-020 · Quản lý bản sao CV snapshot &amp; lịch
              phỏng vấn
            </p>
          </div>

          <div className="inline-flex p-1 rounded-lg bg-[var(--tj-surface-subtle)] border border-[var(--tj-border-default)]">
            <button
              type="button"
              onClick={() => setTrackingTab('applications')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                trackingTab === 'applications'
                  ? 'bg-white text-[var(--tj-text-primary)] shadow-xs'
                  : 'text-[var(--tj-text-secondary)]'
              }`}
            >
              Hồ sơ đã nộp ({applications.length})
            </button>
            <button
              type="button"
              onClick={() => setTrackingTab('saved')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                trackingTab === 'saved'
                  ? 'bg-white text-[var(--tj-text-primary)] shadow-xs'
                  : 'text-[var(--tj-text-secondary)]'
              }`}
            >
              Việc đã lưu ({savedJobs.length})
            </button>
          </div>
        </div>

        {trackingTab === 'applications' ? (
          <div className="space-y-4">
            {applications.map((app) => {
              const currentIdx = getStageIndex(app.stage);
              return (
                <article
                  key={app.id}
                  className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[var(--tj-text-secondary)]">
                          {app.id}
                        </span>
                        <StatusTag
                          tone={
                            app.stage === 'rejected'
                              ? 'danger'
                              : app.stage === 'interview' || app.stage === 'offered'
                                ? 'success'
                                : 'info'
                          }
                          label={
                            app.stage === 'submitted'
                              ? 'Đã tiếp nhận'
                              : app.stage === 'reviewing'
                                ? 'NTD đang xem xét'
                                : app.stage === 'interview'
                                  ? 'Lịch phỏng vấn'
                                  : app.stage === 'offered'
                                    ? 'Đề nghị nhận việc'
                                    : 'Chưa phù hợp'
                          }
                          showIcon
                        />
                      </div>
                      <h2 className="text-base font-semibold text-[var(--tj-text-primary)] mt-1">
                        {app.jobTitle}
                      </h2>
                      <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
                        {app.companyName} · {app.location} · {app.salaryDisplay}
                      </p>
                    </div>
                    <div className="text-xs text-[var(--tj-text-secondary)] sm:text-right">
                      <p>Nộp lúc: {app.submittedAt}</p>
                      <p className="mt-0.5">CV Snapshot: {app.cvSnapshotTitle}</p>
                    </div>
                  </div>

                  {/* Application Timeline (TJ-C-019) */}
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {stageSteps.map((step, idx) => {
                      const reached = idx <= currentIdx;
                      return (
                        <div key={step.key} className="space-y-1.5">
                          <div
                            className="h-1.5 rounded-full"
                            style={{
                              backgroundColor: reached
                                ? 'var(--tj-primary)'
                                : 'var(--tj-border-default)',
                            }}
                          />
                          <p
                            className={`text-xs ${
                              reached
                                ? 'font-semibold text-[var(--tj-text-primary)]'
                                : 'text-[var(--tj-text-tertiary)]'
                            }`}
                          >
                            {step.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Interview Schedule + Meeting Fallback (TJ-C-023) */}
                  {app.interviewTime && (
                    <div className="rounded-lg bg-[var(--tj-surface-app)] border border-[var(--tj-border-default)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 text-xs">
                        <Calendar className="w-4 h-4 mt-0.5 text-[var(--tj-text-secondary)] shrink-0" />
                        <div>
                          <p className="font-semibold text-[var(--tj-text-primary)]">
                            Lịch phỏng vấn: {app.interviewTime}
                          </p>
                          <p className="text-[var(--tj-text-secondary)] mt-0.5">
                            Hình thức: {app.interviewMode} · Phụ trách: {app.assignedHr}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onToast(
                            'Liên kết Tammi Meeting chưa khả dụng; hệ thống đã gửi hướng dẫn phòng họp dự phòng qua thông báo Jobs.',
                            'warning'
                          )
                        }
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] hover:bg-[var(--tj-surface-subtle)] text-xs font-semibold text-[var(--tj-text-primary)] whitespace-nowrap shrink-0"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Kiểm tra link phỏng vấn
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : savedJobs.length === 0 ? (
          <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-10 text-center space-y-3">
            <Briefcase className="w-8 h-8 text-[var(--tj-text-tertiary)] mx-auto" />
            <h3 className="text-base font-semibold text-[var(--tj-text-primary)]">
              Bạn chưa lưu công việc nào.
            </h3>
            <p className="text-sm text-[var(--tj-text-secondary)]">
              Lưu các tin tuyển dụng quan tâm để so sánh mức lương và ứng tuyển bất cứ lúc nào.
            </p>
            <button
              type="button"
              onClick={() => onNavigateScreen('TJ-C-002')}
              className="h-10 px-4 rounded-lg text-sm font-semibold text-white"
              style={{ backgroundColor: 'var(--tj-primary)' }}
            >
              Khám phá việc làm
            </button>
          </div>
        ) : (
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4`}>
            {savedJobs.map(renderJobCard)}
          </div>
        )}
      </div>
    </div>
  );
}
