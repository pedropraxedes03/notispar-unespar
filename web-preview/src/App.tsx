import { useRef, useState, type JSX } from 'react';
import {
  AndroidViewport,
  type ViewportFeedback,
} from './components/AndroidViewport';
import { ArchitectureInspector } from './components/ArchitectureInspector';
import { ExternalLinkIcon, LockIcon, RefreshIcon, ShieldIcon } from './components/Icons';
import {
  createInitialTrace,
  createPublishPayloadPreview,
  formatClockTimestamp,
  generateFirestoreId,
  loadStoredAdmins,
  loadStoredArticles,
  loadStoredSessionEmail,
  resetAllStoredData,
  saveStoredAdmins,
  saveStoredArticles,
  saveStoredSessionEmail,
  sortArticlesChronologically,
  type AndroidActivityName,
  type ArchitectureTraceEntry,
} from './data/firestoreStore';
import { DEMO_ADMIN_ACCOUNT, type AdminAccount } from './data/seedData';
import { toFirestoreMap, type NewsArticle } from './domain/newsArticle';
import {
  ADMIN_INVITE_CODE,
  evaluateFirestoreRule,
  validateArticle,
  validateLogin,
  validateRegistration,
} from './domain/newsValidator';
import { WORKBENCH_COPY, type UiLocale } from './i18n/translations';

const ALL_ACTIVITIES: readonly AndroidActivityName[] = [
  'MainActivity',
  'NewsActivity',
  'FormLogin',
  'FormCadastro',
  'EnviarNoticias',
  'DeleteNewsActivity',
];

export function App(): JSX.Element {
  const [locale, setLocale] = useState<UiLocale>('pt');
  const [activeActivity, setActiveActivity] =
    useState<AndroidActivityName>('MainActivity');
  const [articles, setArticles] = useState<NewsArticle[]>(() =>
    loadStoredArticles()
  );
  const [admins, setAdmins] = useState<AdminAccount[]>(() =>
    loadStoredAdmins()
  );
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(() =>
    loadStoredSessionEmail()
  );
  const [traces, setTraces] = useState<ArchitectureTraceEntry[]>(() =>
    createInitialTrace()
  );
  const [feedback, setFeedback] = useState<ViewportFeedback | null>(null);

  const counterRef = useRef<number>(2);
  const copy = WORKBENCH_COPY[locale];

  function appendTrace(
    entry: Omit<ArchitectureTraceEntry, 'id' | 'timestamp'>
  ): void {
    const seq = counterRef.current;
    counterRef.current += 1;
    const nextEntry: ArchitectureTraceEntry = {
      id: `trace-${seq}`,
      timestamp: formatClockTimestamp(),
      ...entry,
    };
    setTraces((prev) => [nextEntry, ...prev].slice(0, 18));
  }

  function handleNavigate(
    target: AndroidActivityName,
    reason?: string
  ): void {
    setFeedback(null);

    if (
      (target === 'EnviarNoticias' || target === 'DeleteNewsActivity') &&
      currentUserEmail === null
    ) {
      setActiveActivity('FormLogin');
      setFeedback({
        tone: 'info',
        message:
          'Sessão administrativa necessária. Autentique-se ou use o atalho de 1 clique.',
      });
      appendTrace({
        activity: target,
        callChain: `${target}.onStart() -> !authRepository.isUserAuthenticated -> startActivity(FormLogin)`,
        outcome: 'blocked',
        detail:
          'Unauthenticated navigation intercepted by Activity.onStart() guard.',
        ruleEvaluation: evaluateFirestoreRule('create', false),
      });
      return;
    }

    setActiveActivity(target);

    if (target === 'NewsActivity') {
      appendTrace({
        activity: 'NewsActivity',
        callChain:
          'NewsActivity.loadNewsFeed() -> NewsRepository.fetchAllNews() -> collection("noticias").orderBy("data", DESCENDING).get()',
        outcome: 'ok',
        detail: `Fetched ${articles.length} campus announcements for public student feed.`,
        ruleEvaluation: evaluateFirestoreRule('list', currentUserEmail !== null),
      });
      return;
    }

    if (target === 'DeleteNewsActivity') {
      appendTrace({
        activity: 'DeleteNewsActivity',
        callChain:
          'DeleteNewsActivity.loadModeratedNews() -> NewsRepository.fetchAllNews() -> NewsCardViewBinder.createDeletableCard()',
        outcome: 'ok',
        detail: `Loaded ${articles.length} documents with deletion confirmation handlers.`,
        ruleEvaluation: evaluateFirestoreRule('list', currentUserEmail !== null),
      });
      return;
    }

    appendTrace({
      activity: target,
      callChain:
        reason ?? `Intent -> ${target}.onCreate() -> ViewBinding.inflate()`,
      outcome: 'ok',
      detail: `Mounted ${target} inside the Android Activity stack.`,
      ruleEvaluation: null,
    });
  }

  function handleSearchTrace(query: string, matchCount: number): void {
    const trimmed = query.trim();
    if (trimmed.length === 0 || trimmed.length % 3 === 0) {
      appendTrace({
        activity: 'NewsActivity',
        callChain: `NewsValidator.filterArticles(articles, "${trimmed}") -> NewsArticle.matchesQuery()`,
        outcome: 'ok',
        detail: `Diacritic-insensitive NFD filter matched ${matchCount} of ${articles.length} documents.`,
        ruleEvaluation: null,
      });
    }
  }

  function handleLoginSubmit(email: string, password: string): void {
    const validation = validateLogin(email, password);
    if (!validation.isValid) {
      setFeedback({
        tone: 'error',
        message: validation.errorMessageOrNull,
      });
      appendTrace({
        activity: 'FormLogin',
        callChain:
          'FormLogin.btEntrar -> NewsValidator.validateLogin() -> ValidationResult.Invalid',
        outcome: 'blocked',
        detail: validation.errorMessageOrNull,
        ruleEvaluation: null,
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const matchedAccount = admins.find(
      (item) => item.email.toLowerCase() === cleanEmail
    );

    if (!matchedAccount) {
      const msg = 'Conta de administrador não encontrada.';
      setFeedback({ tone: 'error', message: msg });
      appendTrace({
        activity: 'FormLogin',
        callChain:
          'AuthRepository.signIn() -> FirebaseAuthInvalidUserException -> mapSignInError()',
        outcome: 'blocked',
        detail: msg,
        ruleEvaluation: null,
      });
      return;
    }

    if (matchedAccount.password !== password) {
      const msg = 'E-mail ou senha incorretos.';
      setFeedback({ tone: 'error', message: msg });
      appendTrace({
        activity: 'FormLogin',
        callChain:
          'AuthRepository.signIn() -> FirebaseAuthInvalidCredentialsException -> mapSignInError()',
        outcome: 'blocked',
        detail: msg,
        ruleEvaluation: null,
      });
      return;
    }

    setCurrentUserEmail(matchedAccount.email);
    saveStoredSessionEmail(matchedAccount.email);
    setActiveActivity('EnviarNoticias');
    setFeedback({
      tone: 'success',
      message: `Sessão autenticada como ${matchedAccount.email}`,
    });
    appendTrace({
      activity: 'EnviarNoticias',
      callChain:
        'FormLogin -> NewsValidator.validateLogin() -> AuthRepository.signIn() -> navigateToPublishScreen()',
      outcome: 'ok',
      detail: `Authenticated Firebase session established for ${matchedAccount.email}.`,
      ruleEvaluation: null,
    });
  }

  function handleRegisterSubmit(
    inviteCode: string,
    email: string,
    password: string
  ): boolean {
    const validation = validateRegistration(
      inviteCode,
      ADMIN_INVITE_CODE,
      email,
      password
    );

    if (!validation.isValid) {
      setFeedback({
        tone: 'error',
        message: validation.errorMessageOrNull,
      });
      appendTrace({
        activity: 'FormCadastro',
        callChain:
          'FormCadastro.btCadastrar -> NewsValidator.validateRegistration() -> ValidationResult.Invalid',
        outcome: 'blocked',
        detail: validation.errorMessageOrNull,
        ruleEvaluation: null,
      });
      return false;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const exists = admins.some(
      (admin) => admin.email.toLowerCase() === normalizedEmail
    );
    if (exists) {
      const collisionMsg = 'Email já cadastrado!';
      setFeedback({ tone: 'error', message: collisionMsg });
      appendTrace({
        activity: 'FormCadastro',
        callChain:
          'AuthRepository.registerAdmin() -> FirebaseAuthUserCollisionException -> mapRegistrationError()',
        outcome: 'blocked',
        detail: collisionMsg,
        ruleEvaluation: null,
      });
      return false;
    }

    const updatedAdmins: AdminAccount[] = [
      ...admins,
      {
        email: email.trim(),
        password,
        roleLabel: 'Administrador Institucional UNESPAR',
      },
    ];
    setAdmins(updatedAdmins);
    saveStoredAdmins(updatedAdmins);

    const successMsg = 'Cadastro Realizado com Sucesso';
    setFeedback({ tone: 'success', message: successMsg });
    appendTrace({
      activity: 'FormCadastro',
      callChain:
        'FormCadastro -> NewsValidator.validateRegistration() -> AuthRepository.registerAdmin() -> clearInputs()',
      outcome: 'ok',
      detail: `Registered new campus administrator (${email.trim()}) via invite gate.`,
      ruleEvaluation: null,
    });
    return true;
  }

  function handlePublishSubmit(
    titulo: string,
    noticia: string,
    data: string,
    autor: string
  ): boolean {
    const validation = validateArticle(titulo, noticia, data, autor);
    if (!validation.isValid) {
      setFeedback({
        tone: 'error',
        message: validation.errorMessageOrNull,
      });
      appendTrace({
        activity: 'EnviarNoticias',
        callChain:
          'EnviarNoticias.btPublicarNoticia -> NewsValidator.validateArticle() -> ValidationResult.Invalid',
        outcome: 'blocked',
        detail: validation.errorMessageOrNull,
        ruleEvaluation: null,
      });
      return false;
    }

    const payload = createPublishPayloadPreview({
      titulo,
      noticia,
      data,
      autor,
    });
    const ruleCheck = evaluateFirestoreRule(
      'create',
      currentUserEmail !== null,
      payload
    );

    if (!ruleCheck.allowed) {
      const deniedMsg =
        'Falha ao publicar notícia: PERMISSION_DENIED pelas regras do Cloud Firestore.';
      setFeedback({ tone: 'error', message: deniedMsg });
      appendTrace({
        activity: 'EnviarNoticias',
        callChain:
          'NewsRepository.publishNews() -> collection("noticias").add() -> PERMISSION_DENIED',
        outcome: 'blocked',
        detail: deniedMsg,
        ruleEvaluation: ruleCheck,
      });
      return false;
    }

    const sanitized = toFirestoreMap({ titulo, noticia, data, autor });
    const newId = generateFirestoreId(counterRef.current);
    counterRef.current += 1;

    const createdArticle: NewsArticle = {
      id: newId,
      ...sanitized,
    };

    const nextArticles = sortArticlesChronologically([
      createdArticle,
      ...articles,
    ]);
    setArticles(nextArticles);
    saveStoredArticles(nextArticles);

    setFeedback({
      tone: 'success',
      message: 'Notícia publicada com sucesso!',
    });
    appendTrace({
      activity: 'EnviarNoticias',
      callChain:
        'EnviarNoticias -> NewsValidator.validateArticle() -> NewsRepository.publishNews() -> collection("noticias").add(article.toFirestoreMap())',
      outcome: 'ok',
      detail: `Created Firestore document noticias/${newId} (${sanitized.titulo}).`,
      ruleEvaluation: ruleCheck,
    });
    return true;
  }

  function handleDeleteConfirm(article: NewsArticle): void {
    const ruleCheck = evaluateFirestoreRule(
      'delete',
      currentUserEmail !== null
    );
    if (!ruleCheck.allowed) {
      setFeedback({
        tone: 'error',
        message: 'Erro ao excluir notícia: PERMISSION_DENIED',
      });
      appendTrace({
        activity: 'DeleteNewsActivity',
        callChain: `NewsRepository.deleteNews("${article.id}") -> PERMISSION_DENIED`,
        outcome: 'blocked',
        detail: 'Delete rejected because request.auth == null.',
        ruleEvaluation: ruleCheck,
      });
      return;
    }

    const nextArticles = articles.filter((item) => item.id !== article.id);
    setArticles(nextArticles);
    saveStoredArticles(nextArticles);

    setFeedback({
      tone: 'success',
      message: 'Notícia excluída com sucesso!',
    });
    appendTrace({
      activity: 'DeleteNewsActivity',
      callChain: `AlertDialog.PositiveButton -> NewsRepository.deleteNews("${article.id}") -> collection("noticias").document("${article.id}").delete()`,
      outcome: 'ok',
      detail: `Deleted document noticias/${article.id} after explicit administrator confirmation.`,
      ruleEvaluation: ruleCheck,
    });
  }

  function handleSignOut(): void {
    setCurrentUserEmail(null);
    saveStoredSessionEmail(null);
    setActiveActivity('FormLogin');
    setFeedback({
      tone: 'info',
      message: 'Sessão encerrada com segurança.',
    });
    appendTrace({
      activity: 'EnviarNoticias',
      callChain:
        'EnviarNoticias.btDeslogar -> AuthRepository.signOut() -> FirebaseAuth.signOut() -> startActivity(FormLogin)',
      outcome: 'ok',
      detail: 'Cleared administrator session token; write rules now evaluate to false.',
      ruleEvaluation: evaluateFirestoreRule('create', false),
    });
  }

  function handleToggleQuickAdmin(): void {
    if (currentUserEmail) {
      setCurrentUserEmail(null);
      saveStoredSessionEmail(null);
      setActiveActivity('MainActivity');
      setFeedback({
        tone: 'info',
        message: 'Modo visitante ativado (request.auth == null).',
      });
      appendTrace({
        activity: 'MainActivity',
        callChain: 'AuthRepository.signOut() -> MainActivity',
        outcome: 'ok',
        detail: 'Switched preview session to unauthenticated student reader.',
        ruleEvaluation: evaluateFirestoreRule('list', false),
      });
      return;
    }

    setCurrentUserEmail(DEMO_ADMIN_ACCOUNT.email);
    saveStoredSessionEmail(DEMO_ADMIN_ACCOUNT.email);
    setActiveActivity('EnviarNoticias');
    setFeedback({
      tone: 'success',
      message: `Modo administrativo ativo (${DEMO_ADMIN_ACCOUNT.email})`,
    });
    appendTrace({
      activity: 'EnviarNoticias',
      callChain:
        'AuthRepository.signIn("coord.cc@unespar.edu.br") -> EnviarNoticias.onCreate()',
      outcome: 'ok',
      detail:
        'Recruiter shortcut signed in as UNESPAR Computer Science coordinator.',
      ruleEvaluation: evaluateFirestoreRule('create', true, {
        titulo: 'Demo',
        noticia: 'Valid payload check',
        data: '18/05/2026',
        autor: 'Coordenação',
      }),
    });
  }

  function handleResetDataset(): void {
    const restored = resetAllStoredData();
    setArticles(restored.articles);
    setAdmins(restored.admins);
    setCurrentUserEmail(null);
    setActiveActivity('MainActivity');
    setFeedback({
      tone: 'info',
      message: copy.resetDoneNotice,
    });
    appendTrace({
      activity: 'MainActivity',
      callChain:
        'localStorage.reset() -> collection("noticias").seed(4) -> FirebaseAuth.signOut()',
      outcome: 'ok',
      detail: copy.resetDoneNotice,
      ruleEvaluation: evaluateFirestoreRule('list', false),
    });
  }

  function handleSimulateRuleProbe(): void {
    const isAuth = currentUserEmail !== null;
    const probe = evaluateFirestoreRule('create', isAuth, {
      titulo: 'Teste de Regra Firestore',
      noticia: 'Verificação declarativa da função isValidNewsPayload.',
      data: '20/05/2026',
      autor: 'Auditoria',
    });
    appendTrace({
      activity: activeActivity,
      callChain: `firestore.rules -> match /noticias/{id} -> allow create (request.auth ${isAuth ? '!= null' : '== null'})`,
      outcome: probe.allowed ? 'ok' : 'blocked',
      detail: probe.allowed
        ? 'Write probe allowed: authenticated session and valid 4-field schema.'
        : 'Write probe denied by firestore.rules: unauthenticated student client cannot write to /noticias.',
      ruleEvaluation: probe,
    });
  }

  return (
    <div className="workbench-page">
      <header className="workbench-topbar">
        <div className="topbar-inner">
          <div className="brand-title-group">
            <img
              src="./notispar_logo.png"
              alt=""
              width={36}
              height={36}
              className="topbar-logo"
            />
            <div>
              <h1 className="workbench-title">{copy.headerTitle}</h1>
              <p className="workbench-subtitle">{copy.headerSubtitle}</p>
            </div>
          </div>

          <div className="topbar-controls">
            <button
              type="button"
              className={currentUserEmail ? 'btn-secondary btn-compact' : 'btn-primary btn-compact'}
              onClick={handleToggleQuickAdmin}
            >
              {currentUserEmail ? <LockIcon size={15} /> : <ShieldIcon size={15} />}
              <span>
                {currentUserEmail
                  ? copy.exitAdminShortcutLabel
                  : copy.jumpAdminLabel}
              </span>
            </button>

            <button
              type="button"
              className="btn-subtle btn-compact"
              onClick={handleResetDataset}
            >
              <RefreshIcon size={14} />
              <span>{copy.resetDataLabel}</span>
            </button>

            <div
              className="segmented-toggle"
              role="group"
              aria-label="Idioma da interface"
            >
              <button
                type="button"
                className="segment-btn"
                data-selected={locale === 'pt'}
                onClick={() => setLocale('pt')}
              >
                Português
              </button>
              <button
                type="button"
                className="segment-btn"
                data-selected={locale === 'en'}
                onClick={() => setLocale('en')}
              >
                English
              </button>
            </div>

            <a
              href="https://github.com/pedropraxedes03/notispar-unespar"
              target="_blank"
              rel="noreferrer"
              className="repo-link"
            >
              <span>{copy.repoLinkLabel}</span>
              <ExternalLinkIcon size={14} />
            </a>
          </div>
        </div>

        <div className="companion-strip">
          <div className="companion-inner">
            <div className="activity-pills" role="navigation" aria-label="Android Activities">
              <span className="companion-label">{copy.screenSelectorLabel}</span>
              {ALL_ACTIVITIES.map((activityName) => (
                <button
                  key={activityName}
                  type="button"
                  className="activity-pill"
                  data-current={activeActivity === activityName}
                  onClick={() =>
                    handleNavigate(
                      activityName,
                      `CompanionBar -> startActivity(${activityName}::class.java)`
                    )
                  }
                >
                  <span className="mono-code">{activityName}</span>
                </button>
              ))}
            </div>

            <div className="auth-indicator-pill" data-signed-in={currentUserEmail !== null}>
              <span className="mono-code">
                {currentUserEmail
                  ? `${copy.authBadgeSignedInPrefix}"${currentUserEmail}"`
                  : copy.authBadgeSignedOut}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="workbench-main">
        <div className="viewport-column">
          <AndroidViewport
            activeActivity={activeActivity}
            articles={articles}
            currentUserEmail={currentUserEmail}
            feedback={feedback}
            copy={copy}
            onNavigate={handleNavigate}
            onSearchTrace={handleSearchTrace}
            onLoginSubmit={handleLoginSubmit}
            onRegisterSubmit={handleRegisterSubmit}
            onPublishSubmit={handlePublishSubmit}
            onDeleteConfirm={handleDeleteConfirm}
            onSignOut={handleSignOut}
          />
          <p className="viewport-caption">{copy.viewportCaption}</p>
        </div>

        <ArchitectureInspector
          locale={locale}
          copy={copy}
          activeActivity={activeActivity}
          currentUserEmail={currentUserEmail}
          articles={articles}
          traces={traces}
          onSimulateRuleProbe={handleSimulateRuleProbe}
          onResetDataset={handleResetDataset}
        />
      </main>
    </div>
  );
}
