export interface NewsArticle {
  readonly id: string;
  readonly titulo: string;
  readonly noticia: string;
  readonly data: string;
  readonly autor: string;
}

export interface FirestoreNewsPayload {
  readonly titulo: string;
  readonly noticia: string;
  readonly data: string;
  readonly autor: string;
}

export const DEFAULT_WORDS_PER_MINUTE = 200;
export const FIELD_TITULO = 'titulo';
export const FIELD_NOTICIA = 'noticia';
export const FIELD_DATA = 'data';
export const FIELD_AUTOR = 'autor';

const WHITESPACE_REGEX = /\s+/;
const DIACRITICS_REGEX = /[\u0300-\u036f]+/g;
const BR_DATE_PARSE_REGEX = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const ISO_DATE_PARSE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function normalizeForSearch(input: string): string {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return '';
  }
  return trimmed
    .normalize('NFD')
    .replace(DIACRITICS_REGEX, '')
    .toLowerCase();
}

export function estimatedReadingTimeMinutes(
  article: Pick<NewsArticle, 'titulo' | 'noticia'>,
  wordsPerMinute: number = DEFAULT_WORDS_PER_MINUTE
): number {
  const safeWpm = Math.max(1, Math.trunc(wordsPerMinute));
  const combinedText = `${article.titulo} ${article.noticia}`.trim();
  if (combinedText.length === 0) {
    return 0;
  }

  const words = combinedText
    .split(WHITESPACE_REGEX)
    .filter((token) => token.trim().length > 0);

  if (words.length === 0) {
    return 0;
  }

  return Math.max(1, Math.ceil(words.length / safeWpm));
}

export function matchesQuery(article: NewsArticle, query: string): boolean {
  const normalizedQuery = normalizeForSearch(query);
  if (normalizedQuery.length === 0) {
    return true;
  }

  return (
    normalizeForSearch(article.titulo).includes(normalizedQuery) ||
    normalizeForSearch(article.noticia).includes(normalizedQuery) ||
    normalizeForSearch(article.autor).includes(normalizedQuery) ||
    normalizeForSearch(article.data).includes(normalizedQuery)
  );
}

export function toFirestoreMap(
  article: Pick<NewsArticle, 'titulo' | 'noticia' | 'data' | 'autor'>
): FirestoreNewsPayload {
  return {
    titulo: article.titulo.trim(),
    noticia: article.noticia.trim(),
    data: article.data.trim(),
    autor: article.autor.trim(),
  };
}

export function toSortableDateKey(dateValue: string): string {
  const trimmed = dateValue.trim();
  const brMatch = BR_DATE_PARSE_REGEX.exec(trimmed);
  if (brMatch) {
    return `${brMatch[3]}-${brMatch[2]}-${brMatch[1]}`;
  }
  const isoMatch = ISO_DATE_PARSE_REGEX.exec(trimmed);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }
  return trimmed;
}
