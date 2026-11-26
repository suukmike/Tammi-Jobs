import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Eye,
  EyeOff,
  FileDiff,
  History,
  LayoutDashboard,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type {
  AuditLogEntry,
  BankTransferOrder,
  JobPosting,
  JobRevisionCase,
  KycRecord,
  KycStatus,
  ScreenId,
} from '../../types/tammi';
import { computeRevisionDiff, validateModerationDecision } from '../../utils/tammiLogic';
import { StatusTag, type StatusTone } from '../shared/TammiPrimitives';

interface AdminCmsScreensProps {
  activeScreen: ScreenId;
  showPortalSidebar: boolean;
  kycRecords: KycRecord[];
  jobs: JobPosting[];
  revisionCase: JobRevisionCase;
  orders: BankTransferOrder[];
  auditLogs: AuditLogEntry[];
  onNavigateScreen: (id: ScreenId) => void;
  onDecideKyc: (kycId: string, status: KycStatus, reason: string) => void;
  onDecideJob: (jobId: string, decision: 'published' | 'rejected', reason: string) => void;
  onDecideRevision: (decision: 'approved' | 'rejected', reason: string) => void;
  onDecideOrder: (orderId: string, decision: 'activated' | 'mismatch', reason: string) => void;
}

const KYC_STATUS_MAP: Record<KycStatus, { label: string; tone: StatusTone }> = {
  pending: { label: 'Chờ xác minh', tone: 'warning' },
  needs_info: { label: 'Cần bổ sung', tone: 'info' },
  approved: { label: 'Đã xác minh', tone: 'success' },
  rejected: { label: 'Từ chối', tone: 'danger' },
};

export function AdminCmsScreens({
  activeScreen,
  showPortalSidebar,
  kycRecords,
  jobs,
  revisionCase,
  orders,
  auditLogs,
  onNavigateScreen,
  onDecideKyc,
  onDecideJob,
  onDecideRevision,
  onDecideOrder,
}: AdminCmsScreensProps) {
  // RBAC Privacy Masking Simulation (T06: Super Admin does NOT automatically view raw KYC/PII)
  const [hasKycPiiPermission, setHasKycPiiPermission] = useState(true);

  // KYC Queue & Detail (TJ-A-003 / TJ-A-004)
  const [kycSearch, setKycSearch] = useState('');
  const [kycStatusFilter, setKycStatusFilter] = useState<'all' | KycStatus>('all');
  const [selectedKycId, setSelectedKycId] = useState<string>(kycRecords[0]?.id || 'KYC-2026-019');
  const [kycReason, setKycReason] = useState('');
  const [kycReasonError, setKycReasonError] = useState<string | null>(null);

  // Job Moderation Queue (TJ-A-005 / TJ-A-006)
  const moderationJobs = useMemo(
    () => jobs.filter((j) => j.status === 'pending_review' || j.status === 'rejected' || j.status === 'published'),
    [jobs]
  );
  const [selectedJobId, setSelectedJobId] = useState<string>(
    jobs.find((j) => j.status === 'pending_review')?.id || jobs[0]?.id || 'JOB-2026-004'
  );
  const [jobReason, setJobReason] = useState('');
  const [jobReasonError, setJobReasonError] = useState<string | null>(null);

  // Revision Comparison (TJ-A-007)
  const [revReason, setRevReason] = useState('');
  const [revReasonError, setRevReasonError] = useState<string | null>(null);

  // Billing Reconciliation (TJ-A-014)
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id || 'TJ-ORD-2026-109');
  const [orderReason, setOrderReason] = useState('');
  const [orderReasonError, setOrderReasonError] = useState<string | null>(null);

  const cmsSidebarItems: Array<{ id: ScreenId; label: string; badge?: number; icon: React.ReactNode }> = [
    { id: 'TJ-A-002', label: 'Dashboard & Audit', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'TJ-A-003',
      label: 'Duyệt KYC',
      badge: kycRecords.filter((k) => k.status === 'pending').length,
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      id: 'TJ-A-005',
      label: 'Kiểm duyệt tin',
      badge: jobs.filter((j) => j.status === 'pending_review').length,
      icon: <ClipboardCheck className="w-4 h-4" />,
    },
    {
      id: 'TJ-A-007',
      label: 'So sánh bản sửa',
      badge: revisionCase.status === 'pending' ? 1 : 0,
      icon: <FileDiff className="w-4 h-4" />,
    },
    {
      id: 'TJ-A-014',
      label: 'Đối soát Billing',
      badge: orders.filter((o) => o.status === 'in_review').length,
      icon: <CreditCard className="w-4 h-4" />,
    },
  ];

  const renderCmsShell = (content: React.ReactNode) => {
    if (!showPortalSidebar) {
      return (
        <div className="space-y-4">
          <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs leading-tight">
              <p className="font-semibold text-[var(--tj-text-primary)]">
                Tammi Admin CMS · Vận hành kiểm duyệt nội bộ
              </p>
              <p className="text-[var(--tj-text-secondary)]">
                Bấm “Xem toàn khung” để xem thanh điều hướng CMS 232px đầy đủ
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHasKycPiiPermission((v) => !v)}
              className="h-9 px-3 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-app)] hover:bg-[var(--tj-surface-subtle)] text-xs font-medium text-[var(--tj-text-primary)] inline-flex items-center gap-2 whitespace-nowrap"
            >
              {hasKycPiiPermission ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{hasKycPiiPermission ? 'Quyền xem PII: Bật' : 'Quyền xem PII: Ẩn'}</span>
            </button>
          </div>
          {content}
        </div>
      );
    }

    return (
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <aside className="w-full lg:w-[232px] shrink-0 bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-3 space-y-3">
          <div className="px-2 py-2 border-b border-[var(--tj-border-default)]">
            <p className="text-xs font-semibold text-[var(--tj-text-primary)]">Tammi Admin CMS</p>
            <p className="text-[11px] text-[var(--tj-text-secondary)]">
              Vận hành kiểm duyệt · Desktop-first
            </p>
          </div>

          <nav aria-label="Điều hướng Admin CMS" className="flex lg:flex-col gap-1 overflow-x-auto">
            {cmsSidebarItems.map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateScreen(item.id)}
                  className={`flex items-center justify-between gap-2 px-3 h-10 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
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
                  <span className="inline-flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="font-mono text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded bg-[var(--tj-surface-subtle)] text-[var(--tj-text-primary)]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block pt-2 border-t border-[var(--tj-border-default)] px-2 space-y-2">
            <p className="text-[11px] font-semibold text-[var(--tj-text-secondary)]">
              Mô phỏng quyền dữ liệu (T06)
            </p>
            <button
              type="button"
              onClick={() => setHasKycPiiPermission((v) => !v)}
              className="w-full h-9 px-2.5 rounded-lg border border-[var(--tj-border-default)] bg-[var(--tj-surface-app)] hover:bg-[var(--tj-surface-subtle)] text-xs font-medium text-[var(--tj-text-primary)] inline-flex items-center justify-between gap-2"
            >
              <span className="truncate">
                {hasKycPiiPermission ? 'Quyền xem PII: Bật' : 'Quyền xem PII: Ẩn'}
              </span>
              {hasKycPiiPermission ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0 w-full">{content}</div>
      </div>
    );
  };

  // =========================================================================
  // TJ-A-002: Dashboard CMS & Audit Trail
  // =========================================================================
  if (activeScreen === 'TJ-A-002') {
    const pendingKyc = kycRecords.filter((k) => k.status === 'pending').length;
    const pendingJobs = jobs.filter((j) => j.status === 'pending_review').length;
    const pendingRevisions = revisionCase.status === 'pending' ? 1 : 0;
    const pendingOrders = orders.filter((o) => o.status === 'in_review').length;

    return renderCmsShell(
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
              Dashboard vận hành Admin CMS (TJ-A-002)
            </h1>
            <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
              Dữ liệu minh họa · Tách biệt tác vụ hệ thống tự động (Auto Risk) và thao tác duyệt thủ
              công của Admin.
            </p>
          </div>
          <StatusTag tone="info" label="RBAC Separation of Duties" showIcon />
        </div>

        {/* Queue KPI Strip */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: 'Hồ sơ KYC chờ duyệt', count: pendingKyc, screen: 'TJ-A-003' as ScreenId },
            { label: 'Tin tuyển dụng chờ duyệt', count: pendingJobs, screen: 'TJ-A-005' as ScreenId },
            { label: 'Bản sửa tin chờ đối chiếu', count: pendingRevisions, screen: 'TJ-A-007' as ScreenId },
            { label: 'Đơn chuyển khoản chờ đối soát', count: pendingOrders, screen: 'TJ-A-014' as ScreenId },
          ].map((card) => (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateScreen(card.screen)}
              className="text-left bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] hover:border-[var(--tj-border-strong)] rounded-xl p-4 space-y-1.5 transition-colors"
            >
              <p className="text-xs text-[var(--tj-text-secondary)]">{card.label}</p>
              <p className="text-2xl font-bold text-[var(--tj-text-primary)] tabular-nums">
                {card.count}
              </p>
              <p className="text-xs font-semibold" style={{ color: 'var(--tj-primary)' }}>
                Mở hàng đợi →
              </p>
            </button>
          ))}
        </div>

        {/* Audit Trail (TJ-A-021) */}
        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--tj-border-default)] flex items-center gap-2">
            <History className="w-4 h-4 text-[var(--tj-text-secondary)]" />
            <h2 className="text-sm font-semibold text-[var(--tj-text-primary)]">
              Nhật ký thao tác &amp; Kiểm toán gần đây (TJ-A-021)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                  <th className="py-2.5 px-4">Thời gian</th>
                  <th className="py-2.5 px-4">Nguồn thực hiện</th>
                  <th className="py-2.5 px-4">Hành động &amp; Đối tượng</th>
                  <th className="py-2.5 px-4">Lý do / Ghi chú kiểm toán</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tj-border-default)]">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 px-4 font-mono text-xs text-[var(--tj-text-secondary)] whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusTag
                        tone={log.actorType === 'Admin' ? 'info' : 'neutral'}
                        label={log.actorType}
                      />
                      <p className="text-xs font-mono text-[var(--tj-text-secondary)] mt-1">
                        {log.actor}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[var(--tj-text-primary)]">{log.action}</p>
                      <p className="font-mono text-xs text-[var(--tj-text-tertiary)]">
                        Mã: {log.targetId}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--tj-text-secondary)]">
                      {log.reason || '—'}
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
  // TJ-A-003 & TJ-A-004: Hàng đợi & Chi tiết duyệt KYC
  // =========================================================================
  if (activeScreen === 'TJ-A-003') {
    const filteredKyc = kycRecords.filter((rec) => {
      const matchText =
        !kycSearch.trim() ||
        rec.companyName.toLowerCase().includes(kycSearch.toLowerCase()) ||
        rec.taxCode.includes(kycSearch.trim());
      const matchStatus = kycStatusFilter === 'all' || rec.status === kycStatusFilter;
      return matchText && matchStatus;
    });

    const selectedKyc = kycRecords.find((k) => k.id === selectedKycId) || kycRecords[0];

    const submitKycAction = (action: 'approve' | 'needs_info' | 'reject') => {
      const check = validateModerationDecision(action, kycReason);
      if (!check.valid) {
        setKycReasonError(check.error || 'Vui lòng nhập lý do.');
        return;
      }
      setKycReasonError(null);
      const nextStatus: KycStatus =
        action === 'approve' ? 'approved' : action === 'needs_info' ? 'needs_info' : 'rejected';
      onDecideKyc(selectedKyc.id, nextStatus, kycReason);
      setKycReason('');
    };

    return renderCmsShell(
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
            Hàng đợi &amp; Chi tiết xác minh KYC (TJ-A-003 / TJ-A-004)
          </h1>
          <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
            Bảng dùng dữ liệu minh họa. Ẩn thông tin nhạy cảm theo quyền RBAC.
          </p>
        </div>

        {/* Filter bar matching T10_Component_Reference.png */}
        <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <label htmlFor="cms-kyc-search" className="sr-only">
              Tìm doanh nghiệp hoặc mã số thuế
            </label>
            <Search className="w-4 h-4 text-[var(--tj-text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="cms-kyc-search"
              type="text"
              value={kycSearch}
              onChange={(e) => setKycSearch(e.target.value)}
              placeholder="Tìm doanh nghiệp hoặc MST…"
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[var(--tj-border-default)] text-sm"
            />
          </div>

          <select
            aria-label="Lọc theo trạng thái KYC"
            value={kycStatusFilter}
            onChange={(e) => setKycStatusFilter(e.target.value as 'all' | KycStatus)}
            className="h-10 px-3 rounded-lg border border-[var(--tj-border-default)] bg-white text-sm"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ xác minh</option>
            <option value="needs_info">Cần bổ sung</option>
            <option value="approved">Đã xác minh</option>
            <option value="rejected">Từ chối</option>
          </select>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Queue Table */}
          <section className="xl:col-span-7 bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                    <th className="py-3 px-4">Doanh nghiệp</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--tj-border-default)]">
                  {filteredKyc.map((rec) => {
                    const st = KYC_STATUS_MAP[rec.status];
                    const isSelected = rec.id === selectedKyc.id;
                    return (
                      <tr
                        key={rec.id}
                        className={isSelected ? 'bg-[var(--tj-surface-app)]' : 'hover:bg-[var(--tj-surface-app)]'}
                      >
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[var(--tj-text-primary)]">
                            {rec.companyName}
                          </p>
                          <p className="text-xs font-mono text-[var(--tj-text-secondary)] mt-0.5">
                            {rec.id} · MST: {hasKycPiiPermission ? rec.taxCode : '0109******'}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusTag tone={st.tone} label={st.label} showIcon />
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedKycId(rec.id);
                              setKycReasonError(null);
                            }}
                            className="h-9 px-3 rounded-lg border border-[var(--tj-border-default)] bg-white hover:bg-[var(--tj-surface-subtle)] text-xs font-semibold text-[var(--tj-text-primary)]"
                          >
                            Xem chi tiết
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right Review Panel (TJ-A-004) */}
          <section className="xl:col-span-5 bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--tj-border-default)]">
              <div>
                <span className="font-mono text-xs text-[var(--tj-text-tertiary)]">
                  {selectedKyc.id}
                </span>
                <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                  {selectedKyc.companyName}
                </h2>
              </div>
              <StatusTag
                tone={KYC_STATUS_MAP[selectedKyc.status].tone}
                label={KYC_STATUS_MAP[selectedKyc.status].label}
              />
            </div>

            {!hasKycPiiPermission ? (
              <div
                className="rounded-xl p-5 text-center space-y-2.5"
                style={{ backgroundColor: 'var(--tj-warning-bg)', color: 'var(--tj-warning-text)' }}
              >
                <Lock className="w-6 h-6 mx-auto" />
                <p className="text-sm font-semibold">Bạn không có quyền xem thông tin này.</p>
                <p className="text-xs leading-relaxed">
                  Quy tắc T06 RBAC: Tài khoản hiện tại không có quyền đọc giấy tờ KYC gốc và thông
                  tin người đại diện. Vui lòng bật quyền kiểm duyệt KYC ở thanh bên trái để xem mô
                  phỏng.
                </p>
              </div>
            ) : (
              <>
                <dl className="grid grid-cols-1 gap-2.5 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--tj-text-secondary)]">Mã số thuế:</dt>
                    <dd className="font-mono font-semibold text-[var(--tj-text-primary)]">
                      {selectedKyc.taxCode}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--tj-text-secondary)]">Người đại diện:</dt>
                    <dd className="font-medium text-[var(--tj-text-primary)]">
                      {selectedKyc.representative}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--tj-text-secondary)]">SĐT liên hệ:</dt>
                    <dd className="font-mono text-[var(--tj-text-primary)]">
                      {selectedKyc.representativePhone}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--tj-text-secondary)]">Tài liệu đính kèm:</dt>
                    <dd className="font-mono text-[#245CB0] font-medium">
                      {selectedKyc.documentName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--tj-text-secondary)]">Địa chỉ trụ sở:</dt>
                    <dd className="text-right text-[var(--tj-text-primary)]">
                      {selectedKyc.address}
                    </dd>
                  </div>
                </dl>

                {selectedKyc.reviewerNote && (
                  <div className="p-3 rounded-lg bg-[var(--tj-surface-app)] border border-[var(--tj-border-default)] text-xs text-[var(--tj-text-secondary)]">
                    <span className="font-semibold text-[var(--tj-text-primary)]">
                      Ghi chú trước đó:{' '}
                    </span>
                    {selectedKyc.reviewerNote}
                  </div>
                )}

                <div className="space-y-1.5 pt-2 border-t border-[var(--tj-border-default)]">
                  <label htmlFor="kyc-reason-input" className="block text-xs font-semibold">
                    Lý do quyết định (bắt buộc khi Yêu cầu bổ sung / Từ chối)
                  </label>
                  <textarea
                    id="kyc-reason-input"
                    rows={3}
                    value={kycReason}
                    onChange={(e) => setKycReason(e.target.value)}
                    placeholder="Nhập lý do cụ thể để lưu nhật ký kiểm duyệt và gửi tới doanh nghiệp…"
                    className="w-full p-3 rounded-lg border text-xs"
                    style={{
                      borderColor: kycReasonError
                        ? 'var(--tj-danger-text)'
                        : 'var(--tj-border-default)',
                    }}
                  />
                  {kycReasonError && (
                    <p
                      className="text-xs font-medium"
                      style={{ color: 'var(--tj-danger-text)' }}
                      role="alert"
                    >
                      {kycReasonError}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => submitKycAction('approve')}
                    className="h-10 px-4 rounded-lg text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--tj-success-text)' }}
                  >
                    Phê duyệt KYC
                  </button>
                  <button
                    type="button"
                    onClick={() => submitKycAction('needs_info')}
                    className="h-10 px-3.5 rounded-lg text-xs font-semibold border border-[var(--tj-border-default)] bg-white text-[var(--tj-text-primary)] hover:bg-[var(--tj-surface-subtle)]"
                  >
                    Yêu cầu bổ sung
                  </button>
                  <button
                    type="button"
                    onClick={() => submitKycAction('reject')}
                    className="h-10 px-3.5 rounded-lg text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--tj-danger-text)' }}
                  >
                    Từ chối
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TJ-A-005 & TJ-A-006: Hàng đợi & Chi tiết kiểm duyệt tin tuyển dụng
  // =========================================================================
  if (activeScreen === 'TJ-A-005') {
    const selectedJob = moderationJobs.find((j) => j.id === selectedJobId) || moderationJobs[0];

    const submitJobModeration = (action: 'approve' | 'reject') => {
      const check = validateModerationDecision(action, jobReason);
      if (!check.valid) {
        setJobReasonError(check.error || 'Vui lòng nhập lý do từ chối.');
        return;
      }
      setJobReasonError(null);
      onDecideJob(selectedJob.id, action === 'approve' ? 'published' : 'rejected', jobReason);
      setJobReason('');
    };

    return renderCmsShell(
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
            Hàng đợi kiểm duyệt tin tuyển dụng (TJ-A-005 / TJ-A-006)
          </h1>
          <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
            Phân biệt tin đầu tiên của doanh nghiệp (Q22) với cảnh báo kiểm tra rủi ro tự động.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <section className="xl:col-span-7 bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                    <th className="py-3 px-4">Tin tuyển dụng</th>
                    <th className="py-3 px-4">Mức rủi ro</th>
                    <th className="py-3 px-4">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--tj-border-default)]">
                  {moderationJobs.map((job) => (
                    <tr
                      key={job.id}
                      onClick={() => {
                        setSelectedJobId(job.id);
                        setJobReasonError(null);
                      }}
                      className={`cursor-pointer ${
                        job.id === selectedJob.id
                          ? 'bg-[var(--tj-surface-app)]'
                          : 'hover:bg-[var(--tj-surface-app)]'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[var(--tj-text-primary)]">{job.title}</p>
                        <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
                          {job.companyName} · {job.salaryDisplay}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-[var(--tj-text-secondary)]">
                        {job.riskScore || 'Thấp'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusTag
                          tone={
                            job.status === 'published'
                              ? 'success'
                              : job.status === 'rejected'
                                ? 'danger'
                                : 'warning'
                          }
                          label={
                            job.status === 'published'
                              ? 'Đã duyệt công khai'
                              : job.status === 'rejected'
                                ? 'Đã từ chối'
                                : 'Chờ duyệt'
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="xl:col-span-5 bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-4">
            <div className="space-y-1 pb-3 border-b border-[var(--tj-border-default)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[var(--tj-text-tertiary)]">
                  {selectedJob.id}
                </span>
                {selectedJob.isFirstJobByEmployer && (
                  <StatusTag tone="info" label="Tin đăng đầu tiên (Q22)" />
                )}
              </div>
              <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
                {selectedJob.title}
              </h2>
              <p className="text-xs text-[var(--tj-text-secondary)]">
                {selectedJob.companyName} · {selectedJob.location} · {selectedJob.salaryDisplay}
              </p>
            </div>

            <div className="text-xs text-[var(--tj-text-secondary)] space-y-2 leading-relaxed">
              <p className="font-semibold text-[var(--tj-text-primary)]">Nội dung mô tả:</p>
              <p>{selectedJob.summary}</p>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--tj-border-default)]">
              <label htmlFor="job-mod-reason" className="block text-xs font-semibold">
                Lý do kiểm duyệt (bắt buộc khi Từ chối)
              </label>
              <textarea
                id="job-mod-reason"
                rows={3}
                value={jobReason}
                onChange={(e) => setJobReason(e.target.value)}
                placeholder="Ghi chú kiểm duyệt hoặc lý do từ chối tin tuyển dụng…"
                className="w-full p-3 rounded-lg border text-xs"
                style={{
                  borderColor: jobReasonError
                    ? 'var(--tj-danger-text)'
                    : 'var(--tj-border-default)',
                }}
              />
              {jobReasonError && (
                <p className="text-xs font-medium" style={{ color: 'var(--tj-danger-text)' }}>
                  {jobReasonError}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => submitJobModeration('approve')}
                className="h-10 px-4 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--tj-success-text)' }}
              >
                Duyệt đăng công khai
              </button>
              <button
                type="button"
                onClick={() => submitJobModeration('reject')}
                className="h-10 px-4 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--tj-danger-text)' }}
              >
                Từ chối tin
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TJ-A-007: So sánh phiên bản sửa tin (Revision Comparison — Rule B-05)
  // =========================================================================
  if (activeScreen === 'TJ-A-007') {
    const diffRows = computeRevisionDiff(revisionCase);
    const changedCount = diffRows.filter((r) => r.changed).length;

    const handleRevDecision = (action: 'approve' | 'reject') => {
      const check = validateModerationDecision(action, revReason);
      if (!check.valid) {
        setRevReasonError(check.error || 'Vui lòng nhập lý do từ chối bản sửa.');
        return;
      }
      setRevReasonError(null);
      onDecideRevision(action === 'approve' ? 'approved' : 'rejected', revReason);
      setRevReason('');
    };

    return renderCmsShell(
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[var(--tj-text-secondary)]">
                {revisionCase.id} · Tin gốc {revisionCase.jobId}
              </span>
              <StatusTag
                tone={
                  revisionCase.status === 'approved'
                    ? 'success'
                    : revisionCase.status === 'rejected'
                      ? 'danger'
                      : 'warning'
                }
                label={
                  revisionCase.status === 'approved'
                    ? 'Đã phê duyệt bản sửa'
                    : revisionCase.status === 'rejected'
                      ? 'Đã từ chối bản sửa (giữ bản v1)'
                      : `Chờ duyệt (${changedCount} trường thay đổi)`
                }
                showIcon
              />
            </div>
            <h1 className="text-xl font-semibold text-[var(--tj-text-primary)] mt-1">
              So sánh phiên bản sửa tin tuyển dụng (TJ-A-007)
            </h1>
            <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
              Quy tắc B-05: Trong khi chờ duyệt, bản đang công khai (v1) tiếp tục hiển thị với ứng
              viên. Phê duyệt sẽ cập nhật trực tiếp bản mới mà không reset thời hạn 30 ngày gốc.
            </p>
          </div>
        </div>

        {/* Side-by-Side Comparison Table */}
        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                  <th className="py-3 px-4 w-44">Trường thông tin</th>
                  <th className="py-3 px-4">Bản đang công khai (v1 · Live)</th>
                  <th className="py-3 px-4">Bản đề xuất chỉnh sửa (v2 · Pending)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tj-border-default)]">
                {diffRows.map((row) => (
                  <tr key={row.field} className={row.changed ? 'bg-[#FFFDF7]' : ''}>
                    <td className="py-3.5 px-4 align-top">
                      <p className="text-xs font-semibold text-[var(--tj-text-primary)]">
                        {row.label}
                      </p>
                      {row.changed && (
                        <span
                          className="inline-block mt-1 text-[11px] font-semibold"
                          style={{ color: 'var(--tj-warning-text)' }}
                        >
                          Đã thay đổi
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs text-[var(--tj-text-secondary)] leading-relaxed">
                      {row.liveValue}
                    </td>
                    <td
                      className="py-3.5 px-4 align-top text-xs leading-relaxed"
                      style={{
                        backgroundColor: row.changed ? 'var(--tj-warning-bg)' : undefined,
                        color: 'var(--tj-text-primary)',
                        fontWeight: row.changed ? 600 : 400,
                      }}
                    >
                      {row.pendingValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Decision Controls */}
        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="rev-reason" className="block text-xs font-semibold">
              Ghi chú kiểm duyệt / Lý do từ chối bản sửa (bắt buộc khi Từ chối)
            </label>
            <textarea
              id="rev-reason"
              rows={2}
              value={revReason}
              onChange={(e) => setRevReason(e.target.value)}
              placeholder="Nhập lý do gửi lại cho doanh nghiệp nếu từ chối bản sửa…"
              className="w-full p-3 rounded-lg border text-xs"
              style={{
                borderColor: revReasonError
                  ? 'var(--tj-danger-text)'
                  : 'var(--tj-border-default)',
              }}
            />
            {revReasonError && (
              <p className="text-xs font-medium" style={{ color: 'var(--tj-danger-text)' }}>
                {revReasonError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => handleRevDecision('reject')}
              className="h-10 px-4 rounded-lg text-xs font-semibold border border-[var(--tj-border-default)] bg-white text-[#B4233E] hover:bg-[#FCEBEC]"
            >
              Từ chối bản sửa (giữ bản v1)
            </button>
            <button
              type="button"
              onClick={() => handleRevDecision('approve')}
              className="h-10 px-5 rounded-lg text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--tj-primary)' }}
            >
              Phê duyệt &amp; áp dụng bản v2
            </button>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // TJ-A-014 / TJ-A-015: Đối soát chuyển khoản & Kích hoạt gói thủ công (B-12)
  // =========================================================================
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];

  const handleOrderDecision = (action: 'approve' | 'reject') => {
    const check = validateModerationDecision(action, orderReason);
    if (!check.valid) {
      setOrderReasonError(check.error || 'Vui lòng ghi rõ lý do sai lệch giao dịch.');
      return;
    }
    setOrderReasonError(null);
    onDecideOrder(selectedOrder.id, action === 'approve' ? 'activated' : 'mismatch', orderReason);
    setOrderReason('');
  };

  return renderCmsShell(
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[var(--tj-text-primary)]">
          Đối soát chuyển khoản &amp; Kích hoạt gói dịch vụ (TJ-A-014 / TJ-A-015)
        </h1>
        <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
          Quy tắc B-12: Đối chiếu sao kê ngân hàng thủ công trước khi kích hoạt quyền lợi gói cho
          doanh nghiệp.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <section className="xl:col-span-7 bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                  <th className="py-3 px-4">Mã đơn &amp; Doanh nghiệp</th>
                  <th className="py-3 px-4">Mã chuyển khoản</th>
                  <th className="py-3 px-4">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tj-border-default)]">
                {orders.map((ord) => (
                  <tr
                    key={ord.id}
                    onClick={() => {
                      setSelectedOrderId(ord.id);
                      setOrderReasonError(null);
                    }}
                    className={`cursor-pointer ${
                      ord.id === selectedOrder.id
                        ? 'bg-[var(--tj-surface-app)]'
                        : 'hover:bg-[var(--tj-surface-app)]'
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-mono text-xs font-semibold text-[var(--tj-text-primary)]">
                        {ord.id}
                      </p>
                      <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
                        {ord.companyName}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs">{ord.transferCode}</td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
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
                              ? 'Không khớp / Treo'
                              : 'Chờ đối soát'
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

        <section className="xl:col-span-5 bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-5 space-y-4">
          <div className="pb-3 border-b border-[var(--tj-border-default)]">
            <span className="font-mono text-xs text-[var(--tj-text-tertiary)]">
              {selectedOrder.id}
            </span>
            <h2 className="text-base font-semibold text-[var(--tj-text-primary)]">
              {selectedOrder.companyName}
            </h2>
            <p className="text-xs text-[var(--tj-text-secondary)] mt-0.5">
              {selectedOrder.packageName}
            </p>
          </div>

          <dl className="space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--tj-text-secondary)]">Số tiền (Minh họa):</dt>
              <dd className="font-mono font-semibold">{selectedOrder.amountDisplay}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--tj-text-secondary)]">Nội dung chuyển khoản:</dt>
              <dd className="font-mono font-semibold">{selectedOrder.transferCode}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--tj-text-secondary)]">Chứng từ tải lên:</dt>
              <dd className="font-mono text-[#245CB0]">
                {selectedOrder.receiptFile || 'Chưa tải chứng từ'}
              </dd>
            </div>
          </dl>

          <div className="space-y-1.5 pt-2 border-t border-[var(--tj-border-default)]">
            <label htmlFor="order-reason" className="block text-xs font-semibold">
              Ghi chú đối soát (bắt buộc khi đánh dấu Không khớp)
            </label>
            <textarea
              id="order-reason"
              rows={2}
              value={orderReason}
              onChange={(e) => setOrderReason(e.target.value)}
              placeholder="Ví dụ: Đã khớp sao kê VCB ngày 25/11 hoặc sai lệch số tiền…"
              className="w-full p-3 rounded-lg border text-xs"
              style={{
                borderColor: orderReasonError
                  ? 'var(--tj-danger-text)'
                  : 'var(--tj-border-default)',
              }}
            />
            {orderReasonError && (
              <p className="text-xs font-medium" style={{ color: 'var(--tj-danger-text)' }}>
                {orderReasonError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleOrderDecision('approve')}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--tj-success-text)' }}
            >
              <CheckCircle2 className="w-4 h-4" />
              Xác nhận &amp; Kích hoạt gói
            </button>
            <button
              type="button"
              onClick={() => handleOrderDecision('reject')}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg text-xs font-semibold border border-[var(--tj-border-default)] bg-white text-[#B4233E] hover:bg-[#FCEBEC]"
            >
              <AlertTriangle className="w-4 h-4" />
              Không khớp / Treo đơn
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
