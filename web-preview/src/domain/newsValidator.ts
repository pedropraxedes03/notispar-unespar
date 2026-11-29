import { matchesQuery, type NewsArticle } from './newsArticle';

export const MIN_TITLE_LENGTH = 3;
export const MAX_TITLE_LENGTH = 150;
export const MIN_BODY_LENGTH = 10;
export const MIN_AUTHOR_LENGTH = 2;
export const MIN_PASSWORD_LENGTH = 6;
export const ADMIN_INVITE_CODE = 'unesparadm';

export const MSG_EMPTY_FIELDS = 'Preencha todos os campos';
export const MSG_EMPTY_NEWS_FIELDS = 'Preencha todos os campos!';
export const MSG_INVALID_INVITE_CODE = 'Código incorreto. Não é possível criar a conta.';
export const MSG_INVALID_EMAIL = 'Digite um email válido!';
export const MSG_WEAK_PASSWORD = 'Digite uma senha com no mínimo 6 caracteres!';
export const MSG_INVALID_TITLE = 'O título deve ter entre 3 e 150 caracteres.';
export const MSG_INVALID_BODY = 'O conteúdo da notícia deve ter pelo menos 10 caracteres.';
export const MSG_INVALID_DATE = 'Informe uma data válida (DD/MM/AAAA ou AAAA-MM-DD).';
export const MSG_INVALID_AUTHOR = 'Informe o nome do autor (mínimo de 2 caracteres).';

const EMAIL_REGEX = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const BR_DATE_REGEX = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export type ValidationResult =
  | { readonly isValid: true; readonly errorMessageOrNull: null }
  | { readonly isValid: false; readonly errorMessageOrNull: string };

const VALID_RESULT: ValidationResult = {
  isValid: true,
  errorMessageOrNull: null,
};

function invalidResult(message: string): ValidationResult {
  return {
    isValid: false,
    errorMessageOrNull: message,
  };
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= MIN_PASSWORD_LENGTH;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function isValidCalendarDate(day: number, month: number, year: number): boolean {
  if (year < 2000 || year > 2100) {
    return false;
  }
  if (month < 1 || month > 12) {
    return false;
  }

  let maxDay = 31;
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    maxDay = 30;
  } else if (month === 2) {
    maxDay = isLeapYear(year) ? 29 : 28;
  }

  return day >= 1 && day <= maxDay;
}

export function isValidDate(date: string): boolean {
  const trimmed = date.trim();

  const brMatch = BR_DATE_REGEX.exec(trimmed);
  if (brMatch) {
    const day = Number.parseInt(brMatch[1], 10);
    const month = Number.parseInt(brMatch[2], 10);
    const year = Number.parseInt(brMatch[3], 10);
    return isValidCalendarDate(day, month, year);
  }

  const isoMatch = ISO_DATE_REGEX.exec(trimmed);
  if (isoMatch) {
    const year = Number.parseInt(isoMatch[1], 10);
    const month = Number.parseInt(isoMatch[2], 10);
    const day = Number.parseInt(isoMatch[3], 10);
    return isValidCalendarDate(day, month, year);
  }

  return false;
}

export function validateLogin(email: string, password: string): ValidationResult {
  if (email.trim().length === 0 || password.trim().length === 0) {
    return invalidResult(MSG_EMPTY_FIELDS);
  }
  if (!isValidEmail(email)) {
    return invalidResult(MSG_INVALID_EMAIL);
  }
  return VALID_RESULT;
}

export function validateRegistration(
  inviteCode: string,
  expectedInviteCode: string,
  email: string,
  password: string
): ValidationResult {
  if (
    inviteCode.trim().length === 0 ||
    email.trim().length === 0 ||
    password.trim().length === 0
  ) {
    return invalidResult(MSG_EMPTY_FIELDS);
  }
  if (inviteCode.trim() !== expectedInviteCode) {
    return invalidResult(MSG_INVALID_INVITE_CODE);
  }
  if (!isValidEmail(email)) {
    return invalidResult(MSG_INVALID_EMAIL);
  }
  if (!isValidPassword(password)) {
    return invalidResult(MSG_WEAK_PASSWORD);
  }
  return VALID_RESULT;
}

export function validateArticle(
  titulo: string,
  noticia: string,
  data: string,
  autor: string
): ValidationResult {
  const cleanTitle = titulo.trim();
  const cleanBody = noticia.trim();
  const cleanDate = data.trim();
  const cleanAuthor = autor.trim();

  if (
    cleanTitle.length === 0 ||
    cleanBody.length === 0 ||
    cleanDate.length === 0 ||
    cleanAuthor.length === 0
  ) {
    return invalidResult(MSG_EMPTY_NEWS_FIELDS);
  }
  if (cleanTitle.length < MIN_TITLE_LENGTH || cleanTitle.length > MAX_TITLE_LENGTH) {
    return invalidResult(MSG_INVALID_TITLE);
  }
  if (cleanBody.length < MIN_BODY_LENGTH) {
    return invalidResult(MSG_INVALID_BODY);
  }
  if (!isValidDate(cleanDate)) {
    return invalidResult(MSG_INVALID_DATE);
  }
  if (cleanAuthor.length < MIN_AUTHOR_LENGTH) {
    return invalidResult(MSG_INVALID_AUTHOR);
  }
  return VALID_RESULT;
}

export function filterArticles(
  articles: readonly NewsArticle[],
  query: string
): NewsArticle[] {
  if (query.trim().length === 0) {
    return [...articles];
  }
  return articles.filter((article) => matchesQuery(article, query));
}

export type FirestoreOperation = 'get' | 'list' | 'create' | 'update' | 'delete';

export interface FirestoreRuleEvaluation {
  readonly operation: FirestoreOperation;
  readonly allowed: boolean;
  readonly matchedRule: string;
  readonly authCheck: boolean;
  readonly payloadCheck: boolean | null;
}

function isNonEmptyBoundedString(value: unknown, maxLength: number): boolean {
  return typeof value === 'string' && value.length > 0 && value.length <= maxLength;
}

export function isValidFirestoreNewsPayload(
  payload: Record<string, unknown> | undefined
): boolean {
  if (!payload) {
    return false;
  }
  const keys = Object.keys(payload);
  const expectedKeys = ['titulo', 'noticia', 'data', 'autor'];
  if (keys.length !== expectedKeys.length) {
    return false;
  }
  for (const key of expectedKeys) {
    if (!Object.prototype.hasOwnProperty.call(payload, key)) {
      return false;
    }
  }
  return (
    isNonEmptyBoundedString(payload.titulo, 150) &&
    isNonEmptyBoundedString(payload.noticia, 10000) &&
    isNonEmptyBoundedString(payload.data, 10) &&
    isNonEmptyBoundedString(payload.autor, 100)
  );
}

export function evaluateFirestoreRule(
  operation: FirestoreOperation,
  isAuthenticated: boolean,
  payload?: Record<string, unknown>
): FirestoreRuleEvaluation {
  if (operation === 'get' || operation === 'list') {
    return {
      operation,
      allowed: true,
      matchedRule: 'allow read: if true;',
      authCheck: isAuthenticated,
      payloadCheck: null,
    };
  }

  if (operation === 'delete') {
    return {
      operation,
      allowed: isAuthenticated,
      matchedRule: 'allow delete: if isAuthenticatedAdmin();',
      authCheck: isAuthenticated,
      payloadCheck: null,
    };
  }

  const payloadValid = isValidFirestoreNewsPayload(payload);
  return {
    operation,
    allowed: isAuthenticated && payloadValid,
    matchedRule:
      'allow create, update: if isAuthenticatedAdmin() && isValidNewsPayload(request.resource.data);',
    authCheck: isAuthenticated,
    payloadCheck: payloadValid,
  };
}
