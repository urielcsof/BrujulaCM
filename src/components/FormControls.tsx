import React from 'react';

interface FieldProps {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormField({ label, hint, required, children, className = '' }: FieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className="text-sm font-medium text-slate-900">
        {label}
        {required && <span className="text-blue-700 ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-500 leading-relaxed">{hint}</p>}
    </div>
  );
}

export const inputClassName =
  'w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-700';

export const textareaClassName =
  'w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-700 leading-relaxed resize-y';

export const selectClassName =
  'w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-colors duration-150 focus:border-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-700';

interface FormulaPreviewProps {
  label: string;
  formula: string;
}

export function FormulaPreview({ label, formula }: FormulaPreviewProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/80 px-5 py-4">
      <p className="text-xs font-medium text-blue-700 mb-1.5">{label}</p>
      <p className="text-sm text-slate-800 leading-relaxed">{formula}</p>
    </div>
  );
}
