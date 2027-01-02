import { cloneElement, isValidElement, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactElement, ReactNode } from 'react';

export type TooltipVariant = 'simple' | 'detailed' | 'item' | 'passive' | 'stat';
type TooltipPlacement = 'top' | 'bottom';

let activeTooltipId: string | null = null;
const tooltipListeners = new Set<() => void>();
const subscribeToTooltip = (listener: () => void) => { tooltipListeners.add(listener); return () => tooltipListeners.delete(listener); };
const getActiveTooltip = () => activeTooltipId;
function setActiveTooltip(id: string | null) {
  if (activeTooltipId === id) return;
  activeTooltipId = id;
  for (const listener of tooltipListeners) listener();
}

export function Tooltip({ content, children, className = '', variant = 'simple', placement = 'top', delay = 200, label, interactiveTrigger = true }: {
  content: ReactNode;
  children: ReactNode;
  className?: string;
  variant?: TooltipVariant;
  placement?: TooltipPlacement;
  delay?: number;
  label?: string;
  interactiveTrigger?: boolean;
}) {
  const generatedId = useId();
  const id = `ui-tooltip-${generatedId}`;
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const touchInputRef = useRef(false);
  const suppressNextFocusOpenRef = useRef(false);
  const [position, setPosition] = useState<CSSProperties>({ visibility: 'hidden' });
  const openedId = useSyncExternalStore(subscribeToTooltip, getActiveTooltip, () => null);
  const open = openedId === id;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);
  const openAfterDelay = () => {
    clearTimer();
    timerRef.current = window.setTimeout(() => setActiveTooltip(id), delay);
  };
  const closeAfterDelay = () => {
    clearTimer();
    timerRef.current = window.setTimeout(() => setActiveTooltip(null), 120);
  };
  const close = useCallback(() => { clearTimer(); setActiveTooltip(null); }, [clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const anchor = triggerRef.current?.getBoundingClientRect();
      const tooltip = tooltipRef.current;
      if (!anchor || !tooltip) return;
      const box = tooltip.getBoundingClientRect();
      const margin = 12;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;
      const availableAbove = anchor.top - margin;
      const availableBelow = viewportHeight - anchor.bottom - margin;
      const placeAbove = placement === 'top' ? availableAbove >= box.height || availableBelow < box.height : availableBelow < box.height && availableAbove >= box.height;
      const top = placeAbove ? anchor.top - box.height - 9 : Math.min(viewportHeight - box.height - margin, anchor.bottom + 9);
      const left = Math.max(margin, Math.min(viewportWidth - box.width - margin, anchor.left + anchor.width / 2 - box.width / 2));
      setPosition({ left, top: Math.max(margin, top), visibility: 'visible' });
    };
    const frame = window.requestAnimationFrame(updatePosition);
    const onOutsidePointer = (event: globalThis.PointerEvent) => {
      const target = event.target as Node | null;
      if (target && (triggerRef.current?.contains(target) || tooltipRef.current?.contains(target))) return;
      close();
    };
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      close();
      if (document.activeElement !== triggerRef.current) {
        suppressNextFocusOpenRef.current = true;
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onOutsidePointer, true);
    document.addEventListener('keydown', onEscape);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', close, true);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', onOutsidePointer, true);
      document.removeEventListener('keydown', onEscape);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', close, true);
    };
  }, [close, open, placement]);

  const onTriggerPointerEnter = (event: PointerEvent<HTMLSpanElement>) => {
    touchInputRef.current = event.pointerType === 'touch';
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') openAfterDelay();
  };
  const onTriggerPointerLeave = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') closeAfterDelay();
  };
  const onTriggerKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (!interactiveTrigger) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setActiveTooltip(open ? null : id);
    }
  };

  const describedChildren = !interactiveTrigger && isValidElement(children)
    ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, { 'aria-describedby': open ? id : undefined })
    : children;

  return <span ref={triggerRef} className={`ui-tooltip${className ? ` ${className}` : ''}`} role={interactiveTrigger ? 'button' : undefined} tabIndex={interactiveTrigger ? 0 : undefined} aria-haspopup={interactiveTrigger ? 'true' : undefined} aria-label={interactiveTrigger ? label : undefined} aria-describedby={interactiveTrigger && open ? id : undefined} aria-expanded={interactiveTrigger ? open : undefined} onPointerEnter={onTriggerPointerEnter} onPointerLeave={onTriggerPointerLeave} onFocus={() => { if (!suppressNextFocusOpenRef.current) openAfterDelay(); suppressNextFocusOpenRef.current = false; }} onBlur={closeAfterDelay} onClick={(event) => { if (interactiveTrigger && (touchInputRef.current || event.detail === 0)) setActiveTooltip(open ? null : id); touchInputRef.current = false; }} onKeyDown={onTriggerKeyDown}>
    {describedChildren}
    {open && createPortal(<div ref={tooltipRef} className={`ui-tooltip-popup ui-tooltip-${variant}`} id={id} role="tooltip" style={position} onPointerEnter={clearTimer} onPointerLeave={closeAfterDelay}>{content}</div>, document.body)}
  </span>;
}
