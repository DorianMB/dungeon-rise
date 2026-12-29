import { useEffect } from 'react';
import { AlertCircle, CheckCircle, Info, LoaderCircle, TriangleAlert, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info' | 'loading';

const TOAST_VARIANTS: Record<ToastVariant, { icon: LucideIcon; label: string }> = {
  success: { icon: CheckCircle, label: 'Success' },
  error: { icon: AlertCircle, label: 'Error' },
  warning: { icon: TriangleAlert, label: 'Warning' },
  info: { icon: Info, label: 'Information' },
  loading: { icon: LoaderCircle, label: 'Loading' },
};

export interface ToastProps {
  variant: ToastVariant;
  title?: string;
  message?: string;
  duration?: number;
  onClose: () => void;
}

export function Toast({ variant, title, message, duration = 5000, onClose }: ToastProps) {
  const { icon: Icon, label } = TOAST_VARIANTS[variant];

  useEffect(() => {
    if (duration <= 0) return;
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [duration, onClose]);

  return <section className={`toast toast-${variant}`} role={variant === 'error' ? 'alert' : 'status'} aria-label={`${label} notification`}>
    <Icon className="toast-icon" size={21} aria-hidden="true" />
    <div className="toast-copy">
      <strong>{title ?? label}</strong>
      {message && <p>{message}</p>}
    </div>
    <button className="toast-close" type="button" aria-label="Dismiss notification" onClick={onClose}><X size={17} /></button>
  </section>;
}
