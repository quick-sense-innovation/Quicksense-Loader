'use client';
import { createElement, useEffect, useRef } from 'react';
import './quicksense-loader.mjs';

/**
 * <QuickSenseLoading show={loading} />            full-screen
 * <QuickSenseLoading inline markOnly size={48} /> inside a card or button
 */
export function QuickSenseLoading({ show = true, inline = false, markOnly = false, text, minDuration, season, theme, size, background, effects, logo, progress, className, style }) {
  const el = useRef(null), used = useRef(show);
  if (show) used.current = true;
  useEffect(() => { if (show) el.current?.show?.(); else el.current?.hide?.(); }, [show]);
  if (!used.current) return null; // nothing in the page until it is first needed
  return createElement('qs-loader', {
    ref: el, class: className, style, suppressHydrationWarning: true,
    overlay: inline ? undefined : '', 'mark-only': markOnly ? '' : undefined,
    label: text, 'min-duration': minDuration, season, theme, size, background, effects, logo, progress,
  });
}
export default QuickSenseLoading;
