import React, { useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  RefreshCw,
  ShieldAlert,
  WifiOff,
  X,
} from 'lucide-react';
import type { UiStateMode } from '../../types/tammi';

export function TammiLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none">
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-md font-bold text-sm text-white shrink-0"
        style={{ backgroundColor: 'var(--tj-brand-mark)' }}
        aria-hidden="true"
      >
        T
      </span>
      <span className="font-bold tracking-tight text-[var(--tj-text-primary)] text-base">
        Tammi {!compact && <span style={{ color: 'var(--tj-primary)' }}>Jobs</span>}
      </span>
    </span>
  );
}

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

const TONE_STYLES: Record<StatusTone, { bg: string; text: string; icon: React.ReactNode }> = {
  neutral: {
    bg: 'var(--tj-surface-subtle)',
    text: 'var(--tj-text-secondary)',
    icon: null,
  },
  info: {
    bg: 'var(--tj-info-bg)',
    text: 'var(--tj-info-text)',
    icon: <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  success: {
    bg: 'var(--tj-success-bg)',
    text: 'var(--tj-success-text)',
    icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  warning: {
    bg: 'var(--tj-warning-bg)',
    text: 'var(--tj-warning-text)',
    icon: <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  danger: {
    bg: 'var(--tj-danger-bg)',
    text: 'var(--tj-danger-text)',
    icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
};

/**
 * T10 Status Tag: soft 6px-rounded status indicator with explicit Vietnamese text + icon (never hue-only).
 */
export function StatusTag({
  tone = 'neutral',
  label,
  showIcon = false,
}: {
  tone?: StatusTone;
  label: string;
  showIcon?: boolean;
}) {
  const style = TONE_STYLES[tone];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold leading-none whitespace-nowrap shrink-0"
      style={{ backgroundColor: style.bg, color: style.text }}
    >
      {showIcon && style.icon}
      <span>{label}</span>
    </span>
  );
}

/**
 * T10 §7.2 Standard UI State Matrix renderer (Loading, Empty, Error, Permission Denied).
 */
export function UiStateOverlay({
  mode,
  screenTitle,
  onReset,
}: {
  mode: UiStateMode;
  screenTitle: string;
  onReset: () => void;
}) {
  if (mode === 'default') return null;

  if (mode === 'loading') {
    return (
      <div
        className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-5"
        role="status"
        aria-label="Đang tải dữ liệu"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-5 w-52 bg-[var(--tj-surface-subtle)] rounded animate-pulse" />
            <div className="h-3.5 w-80 max-w-full bg-[var(--tj-surface-subtle)] rounded animate-pulse" />
          </div>
          <div className="h-10 w-32 bg-[var(--tj-surface-subtle)] rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="border border-[var(--tj-border-default)] rounded-xl p-4 space-y-3"
            >
              <div className="h-4 w-3/4 bg-[var(--tj-surface-subtle)] rounded animate-pulse" />
              <div className="h-3.5 w-1/2 bg-[var(--tj-surface-subtle)] rounded animate-pulse" />
              <div className="h-9 w-full bg-[var(--tj-surface-subtle)] rounded-lg animate-pulse" />
            </div>
          ))}
        </div>
        <p className="text-sm text-[var(--tj-text-secondary)]">
          Đang tải dữ liệu cho màn hình <strong>{screenTitle}</strong>…
        </p>
      </div>
    );
  }

  if (mode === 'empty') {
    return (
      <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-10 text-center max-w-xl mx-auto my-6">
        <div className="w-12 h-12 rounded-xl bg-[var(--tj-surface-subtle)] text-[var(--tj-text-secondary)] flex items-center justify-center mx-auto mb-4">
          <Info className="w-6 h-6" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--tj-text-primary)]">
          Chưa có dữ liệu hiển thị
        </h3>
        <p className="text-sm text-[var(--tj-text-secondary)] mt-2 leading-relaxed">
          Hiện chưa có bản ghi nào khớp với bộ lọc hoặc tài khoản của bạn tại màn hình{' '}
          <span className="font-medium text-[var(--tj-text-primary)]">{screenTitle}</span>. Trạng
          thái này không phải lỗi hệ thống.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReset}
            className="h-10 px-4 rounded-lg text-sm font-semibold text-white transition-colors whitespace-nowrap"
            style={{ backgroundColor: 'var(--tj-primary)' }}
          >
            Quay về dữ liệu mẫu
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'error') {
    return (
      <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-10 text-center max-w-xl mx-auto my-6">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
          style={{ backgroundColor: 'var(--tj-danger-bg)', color: 'var(--tj-danger-text)' }}
        >
          <WifiOff className="w-6 h-6" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--tj-text-primary)]">
          Không thể tải dữ liệu lúc này
        </h3>
        <p className="text-sm text-[var(--tj-text-secondary)] mt-2 leading-relaxed">
          Kết nối máy chủ bị gián đoạn hoặc vượt quá thời gian chờ. Dữ liệu bạn đang nhập (nếu có)
          vẫn được bảo toàn cục bộ — vui lòng thử lại.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-semibold text-white transition-colors whitespace-nowrap"
            style={{ backgroundColor: 'var(--tj-primary)' }}
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Thử lại ngay
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-10 text-center max-w-xl mx-auto my-6">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
        style={{ backgroundColor: 'var(--tj-warning-bg)', color: 'var(--tj-warning-text)' }}
      >
        <Lock className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-[var(--tj-text-primary)]">
        Bạn không có quyền xem thông tin này
      </h3>
      <p className="text-sm text-[var(--tj-text-secondary)] mt-2 leading-relaxed">
        Mã bảo vệ <span className="font-mono font-medium">TJ-O-021</span> · Thông tin nhạy cảm
        (raw CV, giấy tờ KYC hoặc dữ liệu thuộc doanh nghiệp khác) đã bị ẩn tự động theo phân quyền
        RBAC. Vui lòng liên hệ quản trị viên được ủy quyền.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onReset}
          className="h-10 px-4 rounded-lg text-sm font-semibold border border-[var(--tj-border-default)] text-[var(--tj-text-primary)] bg-[var(--tj-surface-base)] hover:bg-[var(--tj-surface-subtle)] transition-colors whitespace-nowrap"
        >
          Quay lại trạng thái mặc định
        </button>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Hủy bỏ',
  tone = 'primary',
  onConfirm,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(24, 37, 56, 0.44)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tj-dialog-title"
    >
      <div className="bg-[var(--tj-surface-base)] rounded-2xl border border-[var(--tj-border-default)] w-full max-w-lg shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-3">
          <div className="flex items-center gap-2.5">
            {tone === 'danger' && (
              <ShieldAlert
                className="w-5 h-5 shrink-0"
                style={{ color: 'var(--tj-danger-text)' }}
                aria-hidden="true"
              />
            )}
            <h3 id="tj-dialog-title" className="text-lg font-semibold text-[var(--tj-text-primary)]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[var(--tj-text-secondary)] hover:bg-[var(--tj-surface-subtle)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 pb-5 space-y-4">
          <p className="text-sm text-[var(--tj-text-secondary)] leading-relaxed">{description}</p>
          {children}
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[var(--tj-surface-app)] border-t border-[var(--tj-border-default)]">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg text-sm font-semibold border border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] text-[var(--tj-text-primary)] hover:bg-[var(--tj-surface-subtle)] transition-colors whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-10 px-4 rounded-lg text-sm font-semibold text-white transition-colors whitespace-nowrap"
            style={{
              backgroundColor: tone === 'danger' ? 'var(--tj-danger-text)' : 'var(--tj-primary)',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: { message: string; tone: StatusTone } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const style = TONE_STYLES[toast.tone];

  return (
    <div
      className="fixed top-20 right-6 z-50 max-w-md rounded-xl border border-[var(--tj-border-default)] shadow-lg px-4 py-3 flex items-center gap-3 bg-[var(--tj-surface-base)]"
      role="status"
      aria-live="polite"
    >
      <span
        className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0"
        style={{ backgroundColor: style.bg, color: style.text }}
      >
        {style.icon || <CheckCircle2 className="w-4 h-4" />}
      </span>
      <p className="text-sm font-medium text-[var(--tj-text-primary)] leading-snug">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Đóng thông báo"
        className="ml-auto w-8 h-8 rounded-lg inline-flex items-center justify-center text-[var(--tj-text-secondary)] hover:bg-[var(--tj-surface-subtle)] shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
