import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { evaluatePasswordStrength } from '@/services/authApi';

export type AuthSurfaceTone = 'light' | 'dark';

interface AuthFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  optionalTag?: string;
  tone?: AuthSurfaceTone;
  disabled?: boolean;
  rightElement?: React.ReactNode;
}

export const AuthField: React.FC<AuthFieldProps> = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
  optionalTag,
  tone = 'light',
  disabled,
  rightElement,
}) => {
  const isLight = tone === 'light';
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className={`block text-[12px] font-semibold tracking-wide ${
            isLight ? 'text-[#17252B]' : 'text-[#D5E2DC]'
          }`}
        >
          {label}
          {required && <span className="ml-1 text-[#D68B55]">*</span>}
        </label>
        {optionalTag && (
          <span className={`text-[11px] ${isLight ? 'text-[#17252B]/60' : 'text-[#AAB9B6]'}`}>
            {optionalTag}
          </span>
        )}
        {rightElement}
      </div>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-[14px] outline-none transition-colors ${
          isLight
            ? 'border-[#17252B]/15 bg-white text-[#17252B] placeholder:text-[#17252B]/40 focus:border-[#20343B] focus:ring-2 focus:ring-[#A8C9C2]/50'
            : 'border-[#A8C9C2]/20 bg-[#101B24] text-[#F3F0E8] placeholder:text-[#AAB9B6]/50 focus:border-[#A8C9C2] focus:ring-2 focus:ring-[#A8C9C2]/25'
        } disabled:opacity-60`}
      />
    </div>
  );
};

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  tone?: AuthSurfaceTone;
  rightElement?: React.ReactNode;
  showStrength?: boolean;
}

export const PasswordField: React.FC<PasswordFieldProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder = '••••••••••••',
  autoComplete,
  required,
  tone = 'light',
  rightElement,
  showStrength = false,
}) => {
  const [visible, setVisible] = useState(false);
  const isLight = tone === 'light';
  const strength = evaluatePasswordStrength(value);

  const barColors = [
    'bg-[#D5E2DC]/40',
    'bg-[#D68B55]',
    'bg-[#D68B55]',
    'bg-[#20343B]',
    'bg-[#20343B]',
  ];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className={`block text-[12px] font-semibold tracking-wide ${
            isLight ? 'text-[#17252B]' : 'text-[#D5E2DC]'
          }`}
        >
          {label}
          {required && <span className="ml-1 text-[#D68B55]">*</span>}
        </label>
        {rightElement}
      </div>

      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className={`w-full rounded-xl border px-3.5 py-2.5 pr-11 text-[14px] outline-none transition-colors ${
            isLight
              ? 'border-[#17252B]/15 bg-white text-[#17252B] placeholder:text-[#17252B]/40 focus:border-[#20343B] focus:ring-2 focus:ring-[#A8C9C2]/50'
              : 'border-[#A8C9C2]/20 bg-[#101B24] text-[#F3F0E8] placeholder:text-[#AAB9B6]/50 focus:border-[#A8C9C2] focus:ring-2 focus:ring-[#A8C9C2]/25'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 transition-colors ${
            isLight
              ? 'text-[#17252B]/60 hover:bg-[#D5E2DC]/50 hover:text-[#17252B]'
              : 'text-[#AAB9B6] hover:bg-[#20343B] hover:text-[#F3F0E8]'
          }`}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {showStrength && value.length > 0 && (
        <div className="space-y-1 pt-1">
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((step) => {
              const active = strength.score >= step;
              const activeColor = isLight
                ? barColors[strength.score]
                : strength.score <= 2
                  ? 'bg-[#D68B55]'
                  : 'bg-[#A8C9C2]';
              return (
                <div
                  key={step}
                  className={`h-1 rounded-full transition-colors ${
                    active ? activeColor : isLight ? 'bg-[#17252B]/10' : 'bg-[#F3F0E8]/10'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className={isLight ? 'text-[#17252B]/70' : 'text-[#AAB9B6]'}>
              Strength:{' '}
              <strong
                className={
                  strength.score <= 1
                    ? 'text-[#D68B55]'
                    : isLight
                      ? 'text-[#20343B]'
                      : 'text-[#A8C9C2]'
                }
              >
                {strength.label}
              </strong>
            </span>
            <span className={isLight ? 'text-[#17252B]/60' : 'text-[#AAB9B6]/80'}>
              8+ chars, Aa &amp; number/symbol
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export const AuthAlertBanner: React.FC<{
  kind: 'error' | 'success' | 'warning';
  message: string;
  tone?: AuthSurfaceTone;
}> = ({ kind, message, tone = 'light' }) => {
  const isLight = tone === 'light';
  const palette =
    kind === 'success'
      ? isLight
        ? 'border-[#20343B]/25 bg-[#D5E2DC]/60 text-[#17252B]'
        : 'border-[#A8C9C2]/40 bg-[#101B24] text-[#A8C9C2]'
      : kind === 'warning'
        ? isLight
          ? 'border-[#D68B55]/50 bg-[#D68B55]/12 text-[#17252B]'
          : 'border-[#D68B55]/45 bg-[#101B24] text-[#D68B55]'
        : isLight
          ? 'border-[#D68B55]/60 bg-[#D68B55]/15 text-[#17252B]'
          : 'border-[#D68B55]/55 bg-[#D68B55]/12 text-[#F3F0E8]';

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[12px] leading-snug ${palette}`}
    >
      {kind === 'success' ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#20343B] dark:text-[#A8C9C2]" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D68B55]" />
      )}
      <span>{message}</span>
    </div>
  );
};

export const AuthSubmitButton: React.FC<{
  loading?: boolean;
  label: string;
  variant?: 'citizen' | 'authority' | 'amber';
}> = ({ loading, label, variant = 'citizen' }) => {
  const style =
    variant === 'authority'
      ? 'bg-[#A8C9C2] text-[#101B24] hover:bg-[#D5E2DC]'
      : variant === 'amber'
        ? 'bg-[#D68B55] text-[#101B24] hover:bg-[#D68B55]/90'
        : 'bg-[#20343B] text-[#F3F0E8] hover:bg-[#101B24]';

  return (
    <button
      type="submit"
      disabled={loading}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-[14px] font-semibold transition-colors disabled:opacity-60 ${style}`}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      <span>{label}</span>
    </button>
  );
};
