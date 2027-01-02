import { useCallback, useEffect, useRef, useState } from 'react';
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
  restartKey?: number;
  onClose: () => void;
}

export function Toast({ variant, title, message, duration, restartKey = 0, onClose, stacked = false }: ToastProps & { stacked?: boolean }) {
  const { icon: Icon, label } = TOAST_VARIANTS[variant];
  const dismissAfter = duration ?? (variant === 'error' || variant === 'loading' ? 0 : 3000);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const dismiss = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    closeTimer.current = window.setTimeout(() => onCloseRef.current(), 180);
  }, []);

  useEffect(() => {
    if (dismissAfter <= 0) return;
    closingRef.current = false;
    setClosing(false);
    const timer = window.setTimeout(dismiss, dismissAfter);
    return () => { window.clearTimeout(timer); if (closeTimer.current !== undefined) window.clearTimeout(closeTimer.current); };
  }, [dismissAfter, dismiss, restartKey]);

  return <section className={`toast toast-${variant}${stacked ? ' is-stacked' : ''}${closing ? ' is-closing' : ''}`} role={variant === 'error' ? 'alert' : 'status'} aria-label={`${label} notification`}>
    <Icon className="toast-icon" size={21} aria-hidden="true" />
    <div className="toast-copy">
      <strong>{title ?? label}</strong>
      {message && <p>{message}</p>}
    </div>
    <button className="toast-close" type="button" aria-label="Dismiss notification" onClick={dismiss}><X size={17} /></button>
  </section>;
}
