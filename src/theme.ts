import type { CarStatus } from './lib/status';

/**
 * Brand: a calm, dark dashboard. Amber is the warning lamp, so it is kept for
 * the one thing that needs attention on each screen. Values follow the iOS
 * dark system colors so the app feels native.
 */
export const colors = {
  background: '#000000',
  surface: '#1C1C1E',
  surfaceRaised: '#2C2C2E',
  text: '#FFFFFF',
  textMuted: 'rgba(235, 235, 245, 0.6)',
  textFaint: 'rgba(235, 235, 245, 0.3)',
  separator: 'rgba(84, 84, 88, 0.65)',
  accent: '#FFA200',
  onAccent: '#1A1000',
  ok: '#30D158',
  stop: '#FF453A',
};

/**
 * Traffic-light verdict: green = safe to drive (no codes, or only minor ones),
 * amber = get it checked within days, red = stop now.
 */
export const statusColors: Record<CarStatus, { tint: string; background: string }> = {
  ok: { tint: colors.ok, background: 'rgba(48, 209, 88, 0.16)' },
  monitor: { tint: colors.ok, background: 'rgba(48, 209, 88, 0.16)' },
  soon: { tint: colors.accent, background: 'rgba(255, 162, 0, 0.16)' },
  stop: { tint: colors.stop, background: 'rgba(255, 69, 58, 0.18)' },
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 10, md: 14, lg: 22 };

/** iOS text styles (points). */
export const type = {
  largeTitle: { fontSize: 34, fontWeight: '700' as const, letterSpacing: 0.4 },
  title1: { fontSize: 28, fontWeight: '700' as const },
  title2: { fontSize: 22, fontWeight: '700' as const },
  headline: { fontSize: 17, fontWeight: '600' as const },
  body: { fontSize: 17, lineHeight: 24 },
  subhead: { fontSize: 15, lineHeight: 20 },
  footnote: { fontSize: 13, lineHeight: 18 },
};
