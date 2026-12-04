import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[2200] flex items-center justify-center bg-[#172B3D]/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-[14px] border border-[#D5E0E8] bg-white p-5 text-[#172B3D] shadow-[0_20px_50px_rgba(23,43,61,0.18)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border',
                destructive
                  ? 'border-[#F1C6C8] bg-[#FCEBEC] text-[#D45C61]'
                  : 'border-[#168A96]/25 bg-[#E8F3F4] text-[#168A96]'
              )}
            >
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
            <h3 id="confirm-dialog-title" className="font-display text-[15px] font-semibold text-[#172B3D]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="rounded-[6px] p-1 text-[#8293A3] hover:bg-[#EAF0F5] hover:text-[#172B3D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-[#63778A]">{description}</p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="aegis-btn-secondary px-3.5 py-2 text-[12px]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cn(
              'rounded-[8px] px-4 py-2 text-[12px] font-semibold transition-colors',
              destructive
                ? 'bg-[#D45C61] text-white hover:bg-[#BF4D52]'
                : 'bg-[#168A96] text-white hover:bg-[#117681]'
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
