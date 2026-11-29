import { describe, expect, it } from 'vitest';
import {
  estimatedReadingTimeMinutes,
  matchesQuery,
  toFirestoreMap,
  type NewsArticle,
} from '../src/domain/newsArticle';
import {
  ADMIN_INVITE_CODE,
  MSG_EMPTY_FIELDS,
  MSG_EMPTY_NEWS_FIELDS,
  MSG_INVALID_AUTHOR,
  MSG_INVALID_BODY,
  MSG_INVALID_DATE,
  MSG_INVALID_EMAIL,
  MSG_INVALID_INVITE_CODE,
  MSG_INVALID_TITLE,
  MSG_WEAK_PASSWORD,
  evaluateFirestoreRule,
  filterArticles,
  validateArticle,
  validateLogin,
  validateRegistration,
} from '../src/domain/newsValidator';

describe('NewsArticle parity with NewsArticle.kt', () => {
  it('returns 0 reading minutes for blank article', () => {
    expect(estimatedReadingTimeMinutes({ titulo: '   ', noticia: '' })).toBe(0);
  });

  it('returns 1 reading minute for short campus notice', () => {
    expect(
      estimatedReadingTimeMinutes({
        titulo: 'Semana Acadêmica de Ciência da Computação',
        noticia:
          'As inscrições começam nesta segunda-feira no auditório central da UNESPAR.',
      })
    ).toBe(1);
  });

  it('scales reading time accurately using ceiling division at 200 WPM', () => {
    const words405 = Array.from({ length: 405 }, () => 'palavra').join(' ');
    expect(
      estimatedReadingTimeMinutes(
        {
          titulo: 'Edital Oficial de Monitoria Acadêmica UNESPAR',
          noticia: words405,
        },
        200
      )
    ).toBe(3);
  });

  it('matches queries case-insensitively and ignores Portuguese diacritics', () => {
    const article: NewsArticle = {
      id: 'doc-1',
      titulo: 'Inscrições Abertas: Iniciação Científica',
      noticia:
        'O colegiado de Ciência da Computação da UNESPAR Apucarana divulgou o cronograma.',
      data: '15/03/2024',
      autor: 'Coordenação Acadêmica',
    };

    expect(matchesQuery(article, '')).toBe(true);
    expect(matchesQuery(article, '   ')).toBe(true);
    expect(matchesQuery(article, 'inscricoes')).toBe(true);
    expect(matchesQuery(article, 'CIENCIA DA COMPUTACAO')).toBe(true);
    expect(matchesQuery(article, 'coordenacao')).toBe(true);
    expect(matchesQuery(article, '15/03/2024')).toBe(true);
    expect(matchesQuery(article, 'engenharia civil')).toBe(false);
  });

  it('trims surrounding whitespace on all 4 Firestore fields', () => {
    const payload = toFirestoreMap({
      titulo: '  Aviso de Biblioteca  ',
      noticia: '  Devolução de livros prorrogada até sexta-feira.  ',
      data: ' 20/04/2024 ',
      autor: ' Biblioteca Central ',
    });

    expect(payload).toEqual({
      titulo: 'Aviso de Biblioteca',
      noticia: 'Devolução de livros prorrogada até sexta-feira.',
      data: '20/04/2024',
      autor: 'Biblioteca Central',
    });
  });
});

describe('NewsValidator parity with NewsValidator.kt', () => {
  it('checks empty fields BEFORE comparing invite code in validateRegistration', () => {
    const emptyCode = validateRegistration(
      '',
      ADMIN_INVITE_CODE,
      'admin@unespar.edu.br',
      'password123'
    );
    expect(emptyCode.isValid).toBe(false);
    expect(emptyCode.errorMessageOrNull).toBe(MSG_EMPTY_FIELDS);

    const emptyEmailWithWrongCode = validateRegistration(
      'wrongcode',
      ADMIN_INVITE_CODE,
      '   ',
      'password123'
    );
    expect(emptyEmailWithWrongCode.isValid).toBe(false);
    expect(emptyEmailWithWrongCode.errorMessageOrNull).toBe(MSG_EMPTY_FIELDS);
  });

  it('rejects wrong invite code when all fields are non-empty', () => {
    const wrongInvite = validateRegistration(
      'codigoerrado',
      ADMIN_INVITE_CODE,
      'admin@unespar.edu.br',
      'password123'
    );
    expect(wrongInvite.isValid).toBe(false);
    expect(wrongInvite.errorMessageOrNull).toBe(MSG_INVALID_INVITE_CODE);
  });

  it('rejects invalid email and weak password in validateRegistration', () => {
    const badEmail = validateRegistration(
      ADMIN_INVITE_CODE,
      ADMIN_INVITE_CODE,
      'email-invalido',
      'password123'
    );
    expect(badEmail.errorMessageOrNull).toBe(MSG_INVALID_EMAIL);

    const weakPass = validateRegistration(
      ADMIN_INVITE_CODE,
      ADMIN_INVITE_CODE,
      'admin@unespar.edu.br',
      '12345'
    );
    expect(weakPass.errorMessageOrNull).toBe(MSG_WEAK_PASSWORD);
  });

  it('accepts valid invite code, institutional email, and strong password', () => {
    const valid = validateRegistration(
      ADMIN_INVITE_CODE,
      ADMIN_INVITE_CODE,
      'coord.cc@unespar.edu.br',
      'strongPassword2026'
    );
    expect(valid.isValid).toBe(true);
  });

  it('validates login blank inputs and email syntax', () => {
    expect(validateLogin('', '123456').isValid).toBe(false);
    expect(validateLogin('admin@unespar.edu.br', '').isValid).toBe(false);
    expect(validateLogin('not-an-email', '123456').errorMessageOrNull).toBe(
      MSG_INVALID_EMAIL
    );
    expect(validateLogin('admin@unespar.edu.br', '123456').isValid).toBe(true);
  });

  it('accepts valid Brazilian and ISO dates including leap years', () => {
    expect(
      validateArticle(
        'Calendário Acadêmico 2024',
        'Confira as datas de matrícula e início do semestre letivo na UNESPAR.',
        '29/02/2024',
        'Secretaria Acadêmica'
      ).isValid
    ).toBe(true);

    expect(
      validateArticle(
        'Palestra de Engenharia de Software',
        'Encontro aberto sobre arquitetura Android moderna e testes automatizados.',
        '2024-05-18',
        'Centro Acadêmico'
      ).isValid
    ).toBe(true);
  });

  it('rejects impossible calendar dates and incomplete article fields', () => {
    expect(
      validateArticle(
        '',
        'Conteúdo completo da notícia para validação.',
        '10/05/2024',
        'Reitoria'
      ).errorMessageOrNull
    ).toBe(MSG_EMPTY_NEWS_FIELDS);

    expect(
      validateArticle(
        'Aviso Importante',
        'Conteúdo completo da notícia para validação no teste.',
        '29/02/2023',
        'Reitoria'
      ).errorMessageOrNull
    ).toBe(MSG_INVALID_DATE);

    expect(
      validateArticle(
        'Aviso Importante',
        'Conteúdo completo da notícia para validação no teste.',
        '31/04/2024',
        'Reitoria'
      ).errorMessageOrNull
    ).toBe(MSG_INVALID_DATE);

    expect(
      validateArticle(
        'Oi',
        'Conteúdo completo da notícia para validação no teste.',
        '10/05/2024',
        'Reitoria'
      ).errorMessageOrNull
    ).toBe(MSG_INVALID_TITLE);

    expect(
      validateArticle(
        'Título Válido',
        'Curto',
        '10/05/2024',
        'Reitoria'
      ).errorMessageOrNull
    ).toBe(MSG_INVALID_BODY);

    expect(
      validateArticle(
        'Título Válido',
        'Conteúdo completo da notícia para validação no teste.',
        '10/05/2024',
        'A'
      ).errorMessageOrNull
    ).toBe(MSG_INVALID_AUTHOR);
  });

  it('filters articles preserving feed order', () => {
    const articles: NewsArticle[] = [
      {
        id: '1',
        titulo: 'Hackathon UNESPAR',
        noticia: 'Maratona de programação',
        data: '12/06/2024',
        autor: 'DACC',
      },
      {
        id: '2',
        titulo: 'Cardápio RU',
        noticia: 'Almoço universitário',
        data: '11/06/2024',
        autor: 'PRAE',
      },
      {
        id: '3',
        titulo: 'Bolsas de Programação Kotlin',
        noticia: 'Projeto mobile Android',
        data: '10/06/2024',
        autor: 'Coordenação',
      },
    ];

    expect(filterArticles(articles, 'programacao').map((a) => a.id)).toEqual([
      '1',
      '3',
    ]);
  });

  it('evaluates firestore.rules accurately for public reads and authenticated writes', () => {
    expect(evaluateFirestoreRule('list', false).allowed).toBe(true);
    expect(
      evaluateFirestoreRule('create', false, {
        titulo: 'Aviso',
        noticia: 'Conteúdo válido',
        data: '18/05/2026',
        autor: 'Coordenação',
      }).allowed
    ).toBe(false);
    expect(
      evaluateFirestoreRule('create', true, {
        titulo: 'Aviso',
        noticia: 'Conteúdo válido',
        data: '18/05/2026',
        autor: 'Coordenação',
      }).allowed
    ).toBe(true);
    expect(evaluateFirestoreRule('delete', false).allowed).toBe(false);
    expect(evaluateFirestoreRule('delete', true).allowed).toBe(true);
  });
});
