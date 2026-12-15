import type { MangaStatus } from '@/api/mangadex';

export const STATUS_LABELS: Record<MangaStatus, string> = {
  ongoing: 'En cours',
  completed: 'Terminé',
  hiatus: 'En pause',
  cancelled: 'Abandonné',
};

const LANGUAGE_LABELS: Record<string, string> = {
  ar: 'Arabe',
  bg: 'Bulgare',
  ca: 'Catalan',
  cs: 'Tchèque',
  da: 'Danois',
  el: 'Grec',
  fa: 'Persan',
  fi: 'Finnois',
  he: 'Hébreu',
  hi: 'Hindi',
  hu: 'Hongrois',
  id: 'Indonésien',
  lt: 'Lituanien',
  mn: 'Mongol',
  ms: 'Malais',
  my: 'Birman',
  nl: 'Néerlandais',
  no: 'Norvégien',
  pl: 'Polonais',
  pt: 'Portugais',
  ro: 'Roumain',
  sr: 'Serbe',
  sv: 'Suédois',
  ta: 'Tamoul',
  th: 'Thaï',
  tl: 'Tagalog',
  tr: 'Turc',
  uk: 'Ukrainien',
  vi: 'Vietnamien',
  fr: 'Français',
  en: 'Anglais',
  ja: 'Japonais',
  'ja-ro': 'Japonais (romaji)',
  ko: 'Coréen',
  'ko-ro': 'Coréen (romanisé)',
  zh: 'Chinois',
  'zh-hk': 'Chinois (HK)',
  es: 'Espagnol',
  'es-la': 'Espagnol (Amérique latine)',
  'pt-br': 'Portugais (Brésil)',
  de: 'Allemand',
  it: 'Italien',
  ru: 'Russe',
};

export const languageLabel = (code: string) => LANGUAGE_LABELS[code] ?? code.toUpperCase();

/** Short badge used in chapter rows. */
export const languageBadge = (code: string) => code.split('-')[0]!.toUpperCase();
