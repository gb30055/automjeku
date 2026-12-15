import type { Urgency } from './lib/codes';

export const colors = {
  background: '#F5F6F8',
  surface: '#FFFFFF',
  text: '#14171F',
  textMuted: '#5B6270',
  border: '#DDE1E7',
  primary: '#0B5FFF',
  onPrimary: '#FFFFFF',
};

export const urgencyColors: Record<Urgency, { background: string; text: string }> = {
  stop: { background: '#FDE8E8', text: '#A11A1A' },
  soon: { background: '#FFF4D6', text: '#7A5200' },
  monitor: { background: '#E3F4E8', text: '#1B6B34' },
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { md: 12, lg: 16 };

export const okColors = { background: '#E3F4E8', text: '#1B6B34' };
