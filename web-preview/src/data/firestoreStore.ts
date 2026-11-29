import {
  toFirestoreMap,
  toSortableDateKey,
  type NewsArticle,
} from '../domain/newsArticle';
import {
  evaluateFirestoreRule,
  type FirestoreRuleEvaluation,
} from '../domain/newsValidator';
import {
  DEMO_ADMIN_ACCOUNT,
  INITIAL_CAMPUS_NEWS,
  type AdminAccount,
} from './seedData';

export type AndroidActivityName =
  | 'MainActivity'
  | 'NewsActivity'
  | 'FormLogin'
  | 'FormCadastro'
  | 'EnviarNoticias'
  | 'DeleteNewsActivity';

export interface ArchitectureTraceEntry {
  readonly id: string;
  readonly timestamp: string;
  readonly activity: AndroidActivityName;
  readonly callChain: string;
  readonly outcome: 'ok' | 'blocked';
  readonly detail: string;
  readonly ruleEvaluation: FirestoreRuleEvaluation | null;
}

const STORAGE_NEWS_KEY = 'notispar_unespar_noticias_v1';
const STORAGE_ADMINS_KEY = 'notispar_unespar_admins_v1';
const STORAGE_SESSION_KEY = 'notispar_unespar_session_v1';

const ID_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

export function generateFirestoreId(seedCounter: number): string {
  let result = 'doc';
  let value = (Date.now() ^ (seedCounter * 2654435761)) >>> 0;
  for (let i = 0; i < 13; i += 1) {
    value = (value * 1664525 + 1013904223) >>> 0;
    result += ID_ALPHABET[value % ID_ALPHABET.length];
  }
  return result;
}

export function sortArticlesChronologically(
  articles: readonly NewsArticle[]
): NewsArticle[] {
  return [...articles].sort((left, right) =>
    toSortableDateKey(right.data).localeCompare(toSortableDateKey(left.data))
  );
}

export function loadStoredArticles(): NewsArticle[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_NEWS_KEY);
    if (!raw) {
      return sortArticlesChronologically(INITIAL_CAMPUS_NEWS);
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return sortArticlesChronologically(INITIAL_CAMPUS_NEWS);
    }
    const validItems = parsed.filter(
      (item): item is NewsArticle =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as NewsArticle).id === 'string' &&
        typeof (item as NewsArticle).titulo === 'string' &&
        typeof (item as NewsArticle).noticia === 'string' &&
        typeof (item as NewsArticle).data === 'string' &&
        typeof (item as NewsArticle).autor === 'string'
    );
    return sortArticlesChronologically(validItems);
  } catch {
    return sortArticlesChronologically(INITIAL_CAMPUS_NEWS);
  }
}

export function saveStoredArticles(articles: readonly NewsArticle[]): void {
  try {
    window.localStorage.setItem(STORAGE_NEWS_KEY, JSON.stringify(articles));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function loadStoredAdmins(): AdminAccount[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_ADMINS_KEY);
    if (!raw) {
      return [DEMO_ADMIN_ACCOUNT];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [DEMO_ADMIN_ACCOUNT];
    }
    const validAdmins = parsed.filter(
      (item): item is AdminAccount =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as AdminAccount).email === 'string' &&
        typeof (item as AdminAccount).password === 'string'
    );
    return validAdmins.length > 0 ? validAdmins : [DEMO_ADMIN_ACCOUNT];
  } catch {
    return [DEMO_ADMIN_ACCOUNT];
  }
}

export function saveStoredAdmins(admins: readonly AdminAccount[]): void {
  try {
    window.localStorage.setItem(STORAGE_ADMINS_KEY, JSON.stringify(admins));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStoredSessionEmail(): string | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_SESSION_KEY);
    return raw && raw.trim().length > 0 ? raw : null;
  } catch {
    return null;
  }
}

export function saveStoredSessionEmail(email: string | null): void {
  try {
    if (email) {
      window.localStorage.setItem(STORAGE_SESSION_KEY, email);
    } else {
      window.localStorage.removeItem(STORAGE_SESSION_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function resetAllStoredData(): {
  articles: NewsArticle[];
  admins: AdminAccount[];
} {
  const articles = sortArticlesChronologically(INITIAL_CAMPUS_NEWS);
  const admins = [DEMO_ADMIN_ACCOUNT];
  saveStoredArticles(articles);
  saveStoredAdmins(admins);
  saveStoredSessionEmail(null);
  return { articles, admins };
}

export function createPublishPayloadPreview(
  article: Pick<NewsArticle, 'titulo' | 'noticia' | 'data' | 'autor'>
): Record<string, unknown> {
  const mapped = toFirestoreMap(article);
  return {
    titulo: mapped.titulo,
    noticia: mapped.noticia,
    data: mapped.data,
    autor: mapped.autor,
  };
}

export function formatClockTimestamp(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function createInitialTrace(): ArchitectureTraceEntry[] {
  const readRule = evaluateFirestoreRule('list', false);
  return [
    {
      id: 'trace-boot-1',
      timestamp: formatClockTimestamp(),
      activity: 'MainActivity',
      callChain:
        'MainActivity.onCreate() -> ActivityMainBinding.inflate() -> setContentView(binding.root)',
      outcome: 'ok',
      detail: 'Entry Activity initialized with public feed and admin sign-in intents.',
      ruleEvaluation: readRule,
    },
  ];
}
