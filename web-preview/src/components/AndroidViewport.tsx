import { useDeferredValue, useState, type FormEvent, type JSX } from 'react';
import {
  estimatedReadingTimeMinutes,
  type NewsArticle,
} from '../domain/newsArticle';
import {
  ADMIN_INVITE_CODE,
  filterArticles,
} from '../domain/newsValidator';
import type { AndroidActivityName } from '../data/firestoreStore';
import { DEMO_ADMIN_ACCOUNT } from '../data/seedData';
import type { WorkbenchCopy } from '../i18n/translations';
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
  LockIcon,
  LogOutIcon,
  NewspaperIcon,
  SearchIcon,
  ShieldIcon,
  TrashIcon,
} from './Icons';

export interface ViewportFeedback {
  readonly tone: 'success' | 'error' | 'info';
  readonly message: string;
}

interface AndroidViewportProps {
  readonly activeActivity: AndroidActivityName;
  readonly articles: readonly NewsArticle[];
  readonly currentUserEmail: string | null;
  readonly feedback: ViewportFeedback | null;
  readonly copy: WorkbenchCopy;
  readonly onNavigate: (target: AndroidActivityName, reason?: string) => void;
  readonly onSearchTrace: (query: string, matchCount: number) => void;
  readonly onLoginSubmit: (email: string, password: string) => void;
  readonly onRegisterSubmit: (
    inviteCode: string,
    email: string,
    password: string
  ) => boolean;
  readonly onPublishSubmit: (
    titulo: string,
    noticia: string,
    data: string,
    autor: string
  ) => boolean;
  readonly onDeleteConfirm: (article: NewsArticle) => void;
  readonly onSignOut: () => void;
}

export function AndroidViewport({
  activeActivity,
  articles,
  currentUserEmail,
  feedback,
  copy,
  onNavigate,
  onSearchTrace,
  onLoginSubmit,
  onRegisterSubmit,
  onPublishSubmit,
  onDeleteConfirm,
  onSignOut,
}: AndroidViewportProps): JSX.Element {
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regInviteCode, setRegInviteCode] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftDate, setDraftDate] = useState('');
  const [draftAuthor, setDraftAuthor] = useState('');

  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  const visibleArticles = filterArticles(articles, deferredQuery);

  function handleBackPress(): void {
    setConfirmingDeleteId(null);
    if (activeActivity === 'NewsActivity' || activeActivity === 'FormLogin') {
      onNavigate('MainActivity', 'onBackPressedDispatcher -> MainActivity');
      return;
    }
    if (activeActivity === 'FormCadastro') {
      onNavigate('FormLogin', 'onBackPressedDispatcher -> FormLogin');
      return;
    }
    if (activeActivity === 'DeleteNewsActivity') {
      onNavigate('EnviarNoticias', 'onBackPressedDispatcher -> EnviarNoticias');
      return;
    }
    if (activeActivity === 'EnviarNoticias') {
      onNavigate('MainActivity', 'onBackPressedDispatcher -> MainActivity');
    }
  }

  function handleSearchChange(nextQuery: string): void {
    setSearchQuery(nextQuery);
    const matches = filterArticles(articles, nextQuery);
    onSearchTrace(nextQuery, matches.length);
  }

  function handleFillDemoLogin(): void {
    setLoginEmail(DEMO_ADMIN_ACCOUNT.email);
    setLoginPassword(DEMO_ADMIN_ACCOUNT.password);
  }

  function handleLoginForm(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onLoginSubmit(loginEmail, loginPassword);
  }

  function handleRegisterForm(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const succeeded = onRegisterSubmit(regInviteCode, regEmail, regPassword);
    if (succeeded) {
      setRegInviteCode('');
      setRegEmail('');
      setRegPassword('');
    }
  }

  function handleFillSampleArticle(): void {
    setDraftTitle('Colóquio de Iniciação Científica e Extensão 2026');
    setDraftBody(
      'A Divisão de Pesquisa e Pós-Graduação convida discentes e orientadores da UNESPAR Apucarana para submissão de resumos expandidos até 29/02/2028.'
    );
    setDraftDate('22/05/2026');
    setDraftAuthor('Divisão de Pesquisa UNESPAR');
  }

  function handlePublishForm(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const succeeded = onPublishSubmit(
      draftTitle,
      draftBody,
      draftDate,
      draftAuthor
    );
    if (succeeded) {
      setDraftTitle('');
      setDraftBody('');
      setDraftDate('');
      setDraftAuthor('');
    }
  }

  return (
    <div className="device-shell" role="region" aria-label="Android Viewport">
      <div className="device-statusbar">
        <span className="mono-num">09:42</span>
        <span className="device-activity-tag mono-code">{activeActivity}.kt</span>
        <span className="device-auth-dot" data-authenticated={currentUserEmail !== null}>
          {currentUserEmail ? 'Auth OK' : 'Público'}
        </span>
      </div>

      {activeActivity !== 'MainActivity' ? (
        <div className="device-appbar">
          <button
            type="button"
            className="icon-back-btn"
            onClick={handleBackPress}
            aria-label="Voltar para a tela anterior"
          >
            <ArrowLeftIcon size={18} />
          </button>
          <span className="device-appbar-title">
            {activeActivity === 'NewsActivity'
              ? 'Mural de Notícias'
              : activeActivity === 'FormLogin'
                ? 'Login Administrativo'
                : activeActivity === 'FormCadastro'
                  ? 'Cadastro Institucional'
                  : activeActivity === 'EnviarNoticias'
                    ? 'Publicar Comunicado'
                    : 'Moderar Publicações'}
          </span>
        </div>
      ) : null}

      <div className="device-body">
        {feedback ? (
          <div
            className={`android-snackbar snackbar-${feedback.tone}`}
            role="status"
            aria-live="polite"
          >
            {feedback.tone === 'error' ? (
              <AlertCircleIcon size={16} />
            ) : (
              <CheckCircleIcon size={16} />
            )}
            <span>{feedback.message}</span>
          </div>
        ) : null}

        {activeActivity === 'MainActivity' ? (
          <div className="screen-main">
            <div className="main-brand-block">
              <img
                src="./notispar_logo.png"
                alt="Logo oficial Notispar UNESPAR"
                className="main-logo"
                width={108}
                height={108}
              />
              <h2 className="main-app-title">Notispar</h2>
              <p className="main-app-subtitle">
                Comunicados acadêmicos, editais de colegiado e avisos oficiais da
                UNESPAR Campus Apucarana.
              </p>
            </div>

            <div className="main-actions">
              <button
                type="button"
                className="btn-primary btn-block"
                onClick={() =>
                  onNavigate(
                    'NewsActivity',
                    'MainActivity -> startActivity(Intent(this, NewsActivity::class.java))'
                  )
                }
              >
                <NewspaperIcon size={18} />
                <span>Ler notícias do campus</span>
              </button>

              <button
                type="button"
                className="btn-secondary btn-block"
                onClick={() =>
                  currentUserEmail
                    ? onNavigate(
                        'EnviarNoticias',
                        'FormLogin.onStart() -> isUserAuthenticated == true -> EnviarNoticias'
                      )
                    : onNavigate(
                        'FormLogin',
                        'MainActivity -> startActivity(Intent(this, FormLogin::class.java))'
                      )
                }
              >
                <LockIcon size={17} />
                <span>Acesso administrativo</span>
              </button>
            </div>

            <p className="main-footnote">
              Leitura aberta para estudantes. Publicação restrita à coordenação e
              secretaria autenticadas.
            </p>
          </div>
        ) : null}

        {activeActivity === 'NewsActivity' ? (
          <div className="screen-feed">
            <div className="feed-search-bar">
              <label htmlFor="campus-news-search" className="sr-only">
                Buscar notícias do campus
              </label>
              <div className="search-input-wrap">
                <SearchIcon size={16} className="search-icon" />
                <input
                  id="campus-news-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Buscar por título, colegiado ou data..."
                  className="field-input search-input"
                />
              </div>
              <div className="feed-count-line">
                <span>
                  Exibindo <strong className="mono-num">{visibleArticles.length}</strong> de{' '}
                  <span className="mono-num">{articles.length}</span> comunicados
                </span>
                {searchQuery.trim().length > 0 ? (
                  <button
                    type="button"
                    className="link-inline-btn"
                    onClick={() => handleSearchChange('')}
                  >
                    Limpar busca
                  </button>
                ) : null}
              </div>
            </div>

            {visibleArticles.length === 0 ? (
              <div className="empty-feed-state">
                <p>
                  {articles.length === 0
                    ? 'Nenhuma notícia publicada no momento.'
                    : 'Nenhum comunicado corresponde ao termo pesquisado.'}
                </p>
              </div>
            ) : (
              <ul className="news-list" aria-label="Lista de comunicados">
                {visibleArticles.map((article) => {
                  const readMin = estimatedReadingTimeMinutes(article);
                  return (
                    <li key={article.id} className="news-list-item">
                      <div className="news-item-meta">
                        <span className="mono-num news-date">{article.data}</span>
                        <span className="news-reading-time">
                          <ClockIcon size={13} />
                          <span className="mono-num">{readMin} min de leitura</span>
                        </span>
                      </div>
                      <h3 className="news-item-title">{article.titulo}</h3>
                      <p className="news-item-body">{article.noticia}</p>
                      <p className="news-item-author">{article.autor}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : null}

        {activeActivity === 'FormLogin' ? (
          <form className="screen-form" onSubmit={handleLoginForm} noValidate>
            <div className="form-intro-row">
              <p className="form-description">
                Autentique-se via Firebase Authentication para publicar ou moderar
                avisos oficiais.
              </p>
              <button
                type="button"
                className="btn-subtle btn-compact"
                onClick={handleFillDemoLogin}
              >
                {copy.demoCredentialHelper}
              </button>
            </div>

            <div className="field-group">
              <label htmlFor="login-email" className="field-label">
                E-mail institucional
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="coord.cc@unespar.edu.br"
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="login-password" className="field-label">
                Senha
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                className="field-input"
              />
            </div>

            <button type="submit" className="btn-primary btn-block">
              Entrar
            </button>

            <div className="form-footer-link">
              <button
                type="button"
                className="link-inline-btn"
                onClick={() =>
                  onNavigate(
                    'FormCadastro',
                    'FormLogin -> startActivity(Intent(this, FormCadastro::class.java))'
                  )
                }
              >
                Cadastrar novo administrador institucional
              </button>
            </div>
          </form>
        ) : null}

        {activeActivity === 'FormCadastro' ? (
          <form className="screen-form" onSubmit={handleRegisterForm} noValidate>
            <div className="invite-gate-note">
              <ShieldIcon size={16} />
              <div>
                <p className="invite-note-text">
                  {copy.inviteHintPrefix}{' '}
                  <code className="mono-code">{ADMIN_INVITE_CODE}</code>
                </p>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="reg-code" className="field-label">
                Código de convite institucional
              </label>
              <input
                id="reg-code"
                type="text"
                value={regInviteCode}
                onChange={(e) => setRegInviteCode(e.target.value)}
                placeholder="Informe o código da coordenação"
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="reg-email" className="field-label">
                E-mail institucional
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="docente@unespar.edu.br"
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="reg-password" className="field-label">
                Senha administrativa
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                className="field-input"
              />
            </div>

            <button type="submit" className="btn-primary btn-block">
              Cadastrar
            </button>
          </form>
        ) : null}

        {activeActivity === 'EnviarNoticias' ? (
          <form className="screen-form" onSubmit={handlePublishForm} noValidate>
            <div className="session-strip">
              <span className="mono-code session-email">
                {currentUserEmail ?? DEMO_ADMIN_ACCOUNT.email}
              </span>
              <button
                type="button"
                className="btn-subtle btn-compact"
                onClick={handleFillSampleArticle}
              >
                {copy.sampleDraftHelper}
              </button>
            </div>

            <div className="field-group">
              <label htmlFor="pub-title" className="field-label">
                Título (3 a 150 caracteres)
              </label>
              <input
                id="pub-title"
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Ex.: Edital de Iniciação Científica"
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="pub-body" className="field-label">
                Conteúdo do comunicado
              </label>
              <textarea
                id="pub-body"
                rows={4}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder="Descreva prazos, local e orientações para os estudantes..."
                className="field-input field-textarea"
              />
            </div>

            <div className="field-row-split">
              <div className="field-group">
                <label htmlFor="pub-date" className="field-label">
                  Data (DD/MM/AAAA)
                </label>
                <input
                  id="pub-date"
                  type="text"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  placeholder="22/05/2026"
                  className="field-input mono-num"
                />
              </div>

              <div className="field-group">
                <label htmlFor="pub-author" className="field-label">
                  Autor / Coordenação
                </label>
                <input
                  id="pub-author"
                  type="text"
                  value={draftAuthor}
                  onChange={(e) => setDraftAuthor(e.target.value)}
                  placeholder="Coordenação CC"
                  className="field-input"
                />
              </div>
            </div>

            <button type="submit" className="btn-primary btn-block">
              Publicar notícia
            </button>

            <div className="admin-secondary-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() =>
                  onNavigate(
                    'DeleteNewsActivity',
                    'EnviarNoticias -> startActivity(Intent(this, DeleteNewsActivity::class.java))'
                  )
                }
              >
                <TrashIcon size={15} />
                <span>Gerenciar exclusões</span>
              </button>

              <button
                type="button"
                className="btn-subtle"
                onClick={onSignOut}
              >
                <LogOutIcon size={15} />
                <span>Encerrar sessão</span>
              </button>
            </div>
          </form>
        ) : null}

        {activeActivity === 'DeleteNewsActivity' ? (
          <div className="screen-feed">
            <p className="moderation-lead">
              Selecione um comunicado para revisar e confirmar a remoção permanente
              da coleção <code className="mono-code">noticias</code>.
            </p>

            {articles.length === 0 ? (
              <div className="empty-feed-state">
                <p>Nenhuma notícia disponível para exclusão.</p>
              </div>
            ) : (
              <ul className="news-list" aria-label="Comunicados moderáveis">
                {articles.map((article) => {
                  const isConfirming = confirmingDeleteId === article.id;
                  return (
                    <li key={article.id} className="news-list-item">
                      <div className="news-item-meta">
                        <span className="mono-num news-date">{article.data}</span>
                        <span className="mono-code doc-id-chip">{article.id}</span>
                      </div>
                      <h3 className="news-item-title">{article.titulo}</h3>
                      <p className="news-item-author">{article.autor}</p>

                      {isConfirming ? (
                        <div
                          className="delete-confirm-box"
                          role="group"
                          aria-label="Confirmar exclusão"
                        >
                          <p className="delete-confirm-title">Confirmar exclusão</p>
                          <p className="delete-confirm-text">
                            Deseja realmente excluir a notícia &quot;{article.titulo}
                            &quot;? Esta ação não pode ser desfeita.
                          </p>
                          <div className="delete-confirm-actions">
                            <button
                              type="button"
                              className="btn-subtle btn-compact"
                              onClick={() => setConfirmingDeleteId(null)}
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              className="btn-danger btn-compact"
                              onClick={() => {
                                setConfirmingDeleteId(null);
                                onDeleteConfirm(article);
                              }}
                            >
                              Excluir permanentemente
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="moderation-item-footer">
                          <button
                            type="button"
                            className="btn-danger-outline btn-compact"
                            onClick={() => setConfirmingDeleteId(article.id)}
                          >
                            <TrashIcon size={14} />
                            <span>Excluir notícia</span>
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
