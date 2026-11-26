import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SCREEN_DEFINITIONS } from '../../data/tammiData';
import type { ScreenId, VisualDirection } from '../../types/tammi';
import { StatusTag } from '../shared/TammiPrimitives';

interface DesignSystemScreenProps {
  direction: VisualDirection;
  onChangeDirection: (d: VisualDirection) => void;
  onNavigateScreen: (id: ScreenId) => void;
}

const COLOR_TOKENS_A = [
  { token: 'color.brand.primary', hex: '#C72645', role: 'Nút chính (CTA), tab kích hoạt', contrast: '5.54:1 với trắng' },
  { token: 'color.brand.hover', hex: '#A11935', role: 'Trạng thái hover / nhấn nút', contrast: '7.12:1 với trắng' },
  { token: 'color.brand.tint', hex: '#FDEDF1', role: 'Nền nổi bật nhẹ, banner', contrast: 'Nền cho text chính' },
  { token: 'color.text.primary', hex: '#182538', role: 'Tiêu đề, nội dung chính', contrast: '15.43:1 trên trắng' },
  { token: 'color.text.secondary', hex: '#4E5E73', role: 'Metadata, hướng dẫn nhập liệu', contrast: '6.62:1 trên trắng' },
  { token: 'color.surface.app', hex: '#F7F8FA', role: 'Nền tổng thể ứng dụng', contrast: 'Bề mặt trung tính 60%' },
  { token: 'color.border.default', hex: '#DCE2E8', role: 'Viền thẻ, ô nhập liệu, vách ngăn', contrast: 'Hairline 1px' },
  { token: 'color.action.focus', hex: '#245CB0', role: 'Focus ring 2px offset 2px', contrast: 'WCAG 2.2 AA' },
];

const COLOR_TOKENS_B = [
  { token: 'color.brand.primary', hex: '#244967', role: 'Hành động chính phong cách B2B Navy', contrast: '9.41:1 với trắng' },
  { token: 'color.brand.hover', hex: '#19364E', role: 'Trạng thái hover / nhấn nút', contrast: '12.1:1 với trắng' },
  { token: 'color.brand.tint', hex: '#EAF0F4', role: 'Nền nhấn xanh xám nhẹ', contrast: 'Nền cho text chính' },
  { token: 'color.brand.red-accent', hex: '#C72645', role: 'Chỉ dùng cho biểu tượng nhận diện Tammi', contrast: 'Nhận diện thương hiệu' },
  { token: 'color.text.primary', hex: '#182538', role: 'Tiêu đề, nội dung chính', contrast: '15.43:1 trên trắng' },
  { token: 'color.surface.app', hex: '#F5F7FA', role: 'Nền xám lạnh cho B2B/CMS', contrast: 'Bề mặt trung tính 60%' },
  { token: 'color.border.default', hex: '#D8E0E8', role: 'Viền bảng dữ liệu & thẻ', contrast: 'Hairline 1px' },
  { token: 'color.action.focus', hex: '#245CB0', role: 'Focus ring 2px offset 2px', contrast: 'WCAG 2.2 AA' },
];

export function DesignSystemScreen({
  direction,
  onChangeDirection,
  onNavigateScreen,
}: DesignSystemScreenProps) {
  const tokens = direction === 'A' ? COLOR_TOKENS_A : COLOR_TOKENS_B;

  return (
    <div className="space-y-8">
      {/* Header & Direction Switcher */}
      <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[var(--tj-text-secondary)]">
              Task 10 &amp; Task 11 · Trạng thái tài liệu: Đề xuất chờ duyệt (UX-01 / UX-02)
            </p>
            <h1 className="text-[26px] leading-[34px] font-semibold text-[var(--tj-text-primary)] tracking-tight">
              Hệ thống Thiết kế &amp; Bản đồ Màn hình Tammi Jobs
            </h1>
            <p className="text-sm text-[var(--tj-text-secondary)] leading-relaxed">
              Chuyển đổi trực tiếp giữa 2 phương án định hướng thị giác trong tài liệu T10 để kiểm
              tra độ tương phản, phân cấp chữ tiếng Việt và toàn bộ các màn hình tương tác.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onChangeDirection('A')}
              className={`text-left p-4 rounded-xl border transition-colors ${
                direction === 'A'
                  ? 'border-[#C72645] bg-[#FDEDF1]'
                  : 'border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] hover:bg-[var(--tj-surface-subtle)]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--tj-text-primary)]">
                  <span className="w-3.5 h-3.5 rounded-sm bg-[#C72645]" aria-hidden="true" />
                  Option A — Career Clarity
                </span>
                {direction === 'A' && <Check className="w-4 h-4 text-[#C72645]" />}
              </div>
              <p className="text-xs text-[var(--tj-text-secondary)] mt-1.5">
                Đề xuất ưu tiên · Đỏ Tammi #C72645 tiết chế
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangeDirection('B')}
              className={`text-left p-4 rounded-xl border transition-colors ${
                direction === 'B'
                  ? 'border-[#244967] bg-[#EAF0F4]'
                  : 'border-[var(--tj-border-default)] bg-[var(--tj-surface-base)] hover:bg-[var(--tj-surface-subtle)]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--tj-text-primary)]">
                  <span className="w-3.5 h-3.5 rounded-sm bg-[#244967]" aria-hidden="true" />
                  Option B — Enterprise Trust
                </span>
                {direction === 'B' && <Check className="w-4 h-4 text-[#244967]" />}
              </div>
              <p className="text-xs text-[var(--tj-text-secondary)] mt-1.5">
                Phương án so sánh · Navy #244967 cho B2B
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Color Tokens */}
      <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--tj-border-default)] pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[var(--tj-text-primary)]">
              01. Bảng màu ngữ nghĩa ({direction === 'A' ? 'Option A — Career Clarity' : 'Option B — Enterprise Trust'})
            </h2>
            <p className="text-sm text-[var(--tj-text-secondary)] mt-0.5">
              Phân bổ 60% nền trung tính · 30% bề mặt &amp; chữ · 10% màu nhấn hành động.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusTag tone="success" label="Thành công" showIcon />
            <StatusTag tone="warning" label="Chờ duyệt" showIcon />
            <StatusTag tone="danger" label="Lỗi / Từ chối" showIcon />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tokens.map((item) => (
            <div
              key={item.token}
              className="border border-[var(--tj-border-default)] rounded-xl overflow-hidden bg-[var(--tj-surface-base)]"
            >
              <div
                className="h-14 w-full border-b border-[var(--tj-border-default)]"
                style={{ backgroundColor: item.hex }}
              />
              <div className="p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--tj-text-primary)] truncate">
                    {item.token}
                  </span>
                  <span className="font-mono text-xs text-[var(--tj-text-secondary)] shrink-0">
                    {item.hex}
                  </span>
                </div>
                <p className="text-xs text-[var(--tj-text-secondary)]">{item.role}</p>
                <p className="text-[11px] text-[var(--tj-text-tertiary)]">{item.contrast}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography & Component Reference (Matching T10_Component_Reference.png) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[var(--tj-text-primary)]">
            02. Thang chữ tiếng Việt (Plus Jakarta Sans &amp; JetBrains Mono)
          </h2>
          <div className="divide-y divide-[var(--tj-border-default)]">
            <div className="py-3 flex items-baseline justify-between gap-4">
              <span className="text-[32px] leading-[40px] font-semibold">Việc làm phù hợp</span>
              <span className="font-mono text-xs text-[var(--tj-text-secondary)] shrink-0">
                type.display · 32/40
              </span>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-4">
              <span className="text-[26px] leading-[34px] font-semibold">Quản lý tin tuyển dụng</span>
              <span className="font-mono text-xs text-[var(--tj-text-secondary)] shrink-0">
                type.h1 · 26/34
              </span>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-4">
              <span className="text-[18px] leading-[26px] font-semibold">Chuyên viên Tuyển dụng</span>
              <span className="font-mono text-xs text-[var(--tj-text-secondary)] shrink-0">
                type.h3 · 18/26
              </span>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-4">
              <span className="text-[14px] leading-[21px] text-[var(--tj-text-secondary)]">
                Bảng mật độ gọn cho Employer Portal và Admin CMS.
              </span>
              <span className="font-mono text-xs text-[var(--tj-text-secondary)] shrink-0">
                type.body-compact · 14/21
              </span>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-4">
              <span className="font-mono text-[13px] tabular-nums font-medium">
                APP-2026-8841 · 15–22 triệu · 25/11/2026
              </span>
              <span className="font-mono text-xs text-[var(--tj-text-secondary)] shrink-0">
                type.mono · 13/20
              </span>
            </div>
          </div>
        </section>

        <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-semibold text-[var(--tj-text-primary)]">
            03. Chuẩn Component &amp; Phản hồi nhập liệu (T10)
          </h2>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateScreen('TJ-C-003')}
                className="h-10 px-4 rounded-lg text-sm font-semibold text-white transition-colors whitespace-nowrap"
                style={{ backgroundColor: 'var(--tj-primary)' }}
              >
                Ứng tuyển
              </button>
              <button
                type="button"
                onClick={() => onNavigateScreen('TJ-E-012')}
                className="h-10 px-4 rounded-lg text-sm font-semibold border border-[var(--tj-border-default)] text-[var(--tj-text-primary)] bg-[var(--tj-surface-base)] hover:bg-[var(--tj-surface-subtle)] transition-colors whitespace-nowrap"
              >
                Lưu bản nháp
              </button>
              <button
                type="button"
                disabled
                className="h-10 px-4 rounded-lg text-sm font-semibold bg-[#ECEFF2] text-[#657386] cursor-not-allowed whitespace-nowrap"
              >
                Đã khóa (Hết hạn)
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ds-demo-salary"
                className="block text-sm font-semibold text-[var(--tj-text-primary)]"
              >
                Mức lương (Ví dụ trạng thái lỗi chuẩn T10)
              </label>
              <input
                id="ds-demo-salary"
                type="text"
                readOnly
                value=""
                placeholder="Nhập mức lương"
                aria-invalid="true"
                className="w-full h-10 px-3.5 rounded-lg border text-sm bg-[var(--tj-surface-base)]"
                style={{ borderColor: 'var(--tj-danger-text)' }}
              />
              <p className="text-xs font-medium" style={{ color: 'var(--tj-danger-text)' }}>
                Vui lòng nhập mức lương hợp lệ.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Interactive T11 Screen Coverage Map */}
      <section className="bg-[var(--tj-surface-base)] border border-[var(--tj-border-default)] rounded-xl overflow-hidden">
        <div className="p-6 border-b border-[var(--tj-border-default)]">
          <h2 className="text-lg font-semibold text-[var(--tj-text-primary)]">
            04. Danh mục màn hình tương tác đã thiết kế (T11–T14)
          </h2>
          <p className="text-sm text-[var(--tj-text-secondary)] mt-1">
            Chọn bất kỳ màn hình nào bên dưới để mở trực tiếp giao diện tương tác đầy đủ.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--tj-surface-subtle)] border-b border-[var(--tj-border-default)] text-xs font-semibold text-[var(--tj-text-secondary)]">
                <th className="py-3 px-4">Mã màn hình</th>
                <th className="py-3 px-4">Phân hệ</th>
                <th className="py-3 px-4">Tên màn hình</th>
                <th className="py-3 px-4">Đợt thiết kế</th>
                <th className="py-3 px-4">Truy vết FSD</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--tj-border-default)] text-sm">
              {SCREEN_DEFINITIONS.filter((s) => s.id !== 'T10-DS').map((screen) => (
                <tr key={screen.id} className="hover:bg-[var(--tj-surface-app)] transition-colors">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[var(--tj-text-primary)] whitespace-nowrap">
                    {screen.id}
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--tj-text-secondary)] whitespace-nowrap">
                    {screen.portal === 'candidate'
                      ? 'Ứng viên (Web/H5)'
                      : screen.portal === 'employer'
                        ? 'Employer Portal'
                        : 'Admin CMS'}
                  </td>
                  <td className="py-3 px-4 font-medium text-[var(--tj-text-primary)]">
                    {screen.title}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusTag
                      tone={screen.wave === 'Wave 01' ? 'info' : 'neutral'}
                      label={screen.wave}
                    />
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[var(--tj-text-secondary)] whitespace-nowrap">
                    {screen.featureRef}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onNavigateScreen(screen.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                      style={{ color: 'var(--tj-primary)' }}
                    >
                      Mở màn hình
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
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
