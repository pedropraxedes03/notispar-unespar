export type UiLocale = 'pt' | 'en';

export interface WorkbenchCopy {
  readonly headerTitle: string;
  readonly headerSubtitle: string;
  readonly repoLinkLabel: string;
  readonly jumpAdminLabel: string;
  readonly exitAdminShortcutLabel: string;
  readonly resetDataLabel: string;
  readonly resetDoneNotice: string;
  readonly screenSelectorLabel: string;
  readonly authBadgeSignedOut: string;
  readonly authBadgeSignedInPrefix: string;
  readonly viewportCaption: string;
  readonly inspectorHeading: string;
  readonly inspectorIntro: string;
  readonly tabTrace: string;
  readonly tabRules: string;
  readonly tabCollection: string;
  readonly activeScreenTitle: string;
  readonly traceLogTitle: string;
  readonly rulesHeading: string;
  readonly rulesDescription: string;
  readonly rulesAuthStatusLabel: string;
  readonly rulesPublicReadTitle: string;
  readonly rulesPublicReadExplain: string;
  readonly rulesAdminWriteTitle: string;
  readonly rulesAdminWriteExplain: string;
  readonly rulesAdminDeleteTitle: string;
  readonly rulesAdminDeleteExplain: string;
  readonly rulesAllowedLabel: string;
  readonly rulesDeniedLabel: string;
  readonly rulesSimulateWriteUnauth: string;
  readonly collectionHeading: string;
  readonly collectionCountSuffix: string;
  readonly collectionEmpty: string;
  readonly viewModeTable: string;
  readonly viewModeJson: string;
  readonly colDocId: string;
  readonly colDate: string;
  readonly colTitle: string;
  readonly colAuthor: string;
  readonly demoCredentialHelper: string;
  readonly sampleDraftHelper: string;
  readonly inviteHintPrefix: string;
}

export const WORKBENCH_COPY: Record<UiLocale, WorkbenchCopy> = {
  pt: {
    headerTitle: 'Notispar (UNESPAR Campus Apucarana)',
    headerSubtitle:
      'Prévia interativa das 6 Activities Android em Kotlin integrada ao inspetor de regras e documentos do Cloud Firestore.',
    repoLinkLabel: 'Código-fonte no GitHub',
    jumpAdminLabel: 'Entrar direto como Admin (1 clique)',
    exitAdminShortcutLabel: 'Voltar para visitante',
    resetDataLabel: 'Restaurar dados iniciais',
    resetDoneNotice: 'Coleção noticias restaurada com os 4 editais iniciais da UNESPAR.',
    screenSelectorLabel: 'Navegação rápida entre Activities:',
    authBadgeSignedOut: 'request.auth == null (Leitor público)',
    authBadgeSignedInPrefix: 'request.auth.token.email == ',
    viewportCaption:
      'Viewport Android 360x700 fiel às classes Kotlin, validações puras de domínio e fluxos de retorno.',
    inspectorHeading: 'Arquitetura Kotlin e Cloud Firestore ao Vivo',
    inspectorIntro:
      'Cada ação executada no aparelho ao lado aciona as mesmas validações de NewsValidator.kt e regras declarativas de firestore.rules.',
    tabTrace: 'Rastro de Chamadas Kotlin',
    tabRules: 'Avaliador firestore.rules',
    tabCollection: 'Coleção noticias',
    activeScreenTitle: 'Activity Android em execução',
    traceLogTitle: 'Histórico recente de chamadas (UI -> Domain -> Repository)',
    rulesHeading: 'Avaliação em tempo real de firestore.rules',
    rulesDescription:
      'Estudantes consultam avisos sem criar conta, enquanto operações de publicação e exclusão exigem sessão Firebase Auth válida e esquema higienizado.',
    rulesAuthStatusLabel: 'Estado atual de autenticação:',
    rulesPublicReadTitle: 'Leitura pública (get, list)',
    rulesPublicReadExplain:
      'Sempre permitida em /noticias/{noticiaId} para que qualquer aluno acesse o mural imediatamente.',
    rulesAdminWriteTitle: 'Publicação validada (create, update)',
    rulesAdminWriteExplain:
      'Exige request.auth != null e isValidNewsPayload com exatamente 4 chaves (titulo, noticia, data, autor).',
    rulesAdminDeleteTitle: 'Moderação administrativa (delete)',
    rulesAdminDeleteExplain:
      'Exige request.auth != null após confirmação explícita no diálogo de exclusão.',
    rulesAllowedLabel: 'Permitido',
    rulesDeniedLabel: 'Bloqueado',
    rulesSimulateWriteUnauth: 'Testar tentativa de escrita no estado atual',
    collectionHeading: 'Documentos persistidos em /noticias',
    collectionCountSuffix: 'documentos ativos em localStorage',
    collectionEmpty: 'Nenhum documento presente na coleção noticias.',
    viewModeTable: 'Tabela',
    viewModeJson: 'JSON',
    colDocId: 'ID Documento',
    colDate: 'Data',
    colTitle: 'Título',
    colAuthor: 'Autor / Órgão',
    demoCredentialHelper: 'Preencher credencial demo',
    sampleDraftHelper: 'Preencher comunicado exemplo',
    inviteHintPrefix: 'Código institucional configurado em BuildConfig.ADMIN_INVITE_CODE:',
  },
  en: {
    headerTitle: 'Notispar (UNESPAR Apucarana Campus)',
    headerSubtitle:
      'Interactive live preview of all 6 Kotlin Android Activities paired with a real-time Cloud Firestore architecture and security rules inspector.',
    repoLinkLabel: 'View GitHub Repository',
    jumpAdminLabel: 'One-click Admin Mode',
    exitAdminShortcutLabel: 'Switch to public student',
    resetDataLabel: 'Restore initial dataset',
    resetDoneNotice: 'Restored the 4 initial UNESPAR Apucarana campus notices in noticias.',
    screenSelectorLabel: 'Quick jump across Android Activities:',
    authBadgeSignedOut: 'request.auth == null (Public student)',
    authBadgeSignedInPrefix: 'request.auth.token.email == ',
    viewportCaption:
      '360x700 Android viewport reproducing the exact Kotlin Activities, pure-JVM domain validation, and repository callbacks.',
    inspectorHeading: 'Live Kotlin Architecture and Cloud Firestore Inspector',
    inspectorIntro:
      'Every tap inside the mobile viewport triggers the exact validation rules from NewsValidator.kt and evaluates firestore.rules live.',
    tabTrace: 'Kotlin Call Trace',
    tabRules: 'Security Rules Evaluator',
    tabCollection: 'Firestore Documents',
    activeScreenTitle: 'Currently Mounted Android Activity',
    traceLogTitle: 'Live Call Log (Activity -> NewsValidator -> Repository)',
    rulesHeading: 'Real-time firestore.rules Evaluation',
    rulesDescription:
      'Students read announcements with zero login friction, whereas creating or deleting documents requires an authenticated campus staff token and strict schema bounds.',
    rulesAuthStatusLabel: 'Current authentication state:',
    rulesPublicReadTitle: 'Public Campus Feed (get, list)',
    rulesPublicReadExplain:
      'Unconditionally allowed on /noticias/{noticiaId} so students can read notices without registering.',
    rulesAdminWriteTitle: 'Schema-checked Publishing (create, update)',
    rulesAdminWriteExplain:
      'Requires request.auth != null plus isValidNewsPayload enforcing exact keys (titulo, noticia, data, autor).',
    rulesAdminDeleteTitle: 'Guarded Moderation (delete)',
    rulesAdminDeleteExplain:
      'Requires request.auth != null paired with explicit confirmation in DeleteNewsActivity.',
    rulesAllowedLabel: 'Allowed',
    rulesDeniedLabel: 'Denied',
    rulesSimulateWriteUnauth: 'Simulate write check under current auth state',
    collectionHeading: 'Live Documents in /noticias',
    collectionCountSuffix: 'documents stored in localStorage',
    collectionEmpty: 'No documents currently stored in the noticias collection.',
    viewModeTable: 'Table',
    viewModeJson: 'JSON',
    colDocId: 'Document ID',
    colDate: 'Date',
    colTitle: 'Title',
    colAuthor: 'Author / Department',
    demoCredentialHelper: 'Fill demo staff credentials',
    sampleDraftHelper: 'Fill sample campus notice',
    inviteHintPrefix: 'Invite gate configured in BuildConfig.ADMIN_INVITE_CODE:',
  },
};

export const ACTIVITY_DESCRIPTIONS: Record<
  UiLocale,
  Record<
    | 'MainActivity'
    | 'NewsActivity'
    | 'FormLogin'
    | 'FormCadastro'
    | 'EnviarNoticias'
    | 'DeleteNewsActivity',
    { readonly file: string; readonly summary: string }
  >
> = {
  pt: {
    MainActivity: {
      file: 'app/src/main/java/com/unespar/notisparoptions/MainActivity.kt',
      summary:
        'Tela inicial com separação direta entre o mural público discente (NewsActivity) e o fluxo administrativo (FormLogin).',
    },
    NewsActivity: {
      file: 'app/src/main/java/com/unespar/notisparoptions/NewsActivity.kt',
      summary:
        'Consulta NewsRepository.fetchAllNews(), calcula tempo estimado de leitura (NewsArticle.estimatedReadingTimeMinutes) e filtra sem diferenciar acentos.',
    },
    FormLogin: {
      file: 'app/src/main/java/com/unespar/notisparoptions/FormLogin.kt',
      summary:
        'Valida sintaxe de e-mail e campos obrigatórios em NewsValidator.validateLogin() antes de chamar AuthRepository.signIn().',
    },
    FormCadastro: {
      file: 'app/src/main/java/com/unespar/notisparoptions/FormCadastro.kt',
      summary:
        'Verifica campos em branco antes de comparar BuildConfig.ADMIN_INVITE_CODE ("unesparadm") em NewsValidator.validateRegistration().',
    },
    EnviarNoticias: {
      file: 'app/src/main/java/com/unespar/notisparoptions/EnviarNoticias.kt',
      summary:
        'Painel autenticado que valida título, corpo, calendário bissexto e autoria antes de gravar em collection("noticias").',
    },
    DeleteNewsActivity: {
      file: 'app/src/main/java/com/unespar/notisparoptions/DeleteNewsActivity.kt',
      summary:
        'Lista comunicados via NewsCardViewBinder.createDeletableCard() e exige confirmação antes de executar NewsRepository.deleteNews().',
    },
  },
  en: {
    MainActivity: {
      file: 'app/src/main/java/com/unespar/notisparoptions/MainActivity.kt',
      summary:
        'Entry Activity routing students directly to NewsActivity and campus staff to FormLogin via explicit Intents.',
    },
    NewsActivity: {
      file: 'app/src/main/java/com/unespar/notisparoptions/NewsActivity.kt',
      summary:
        'Calls NewsRepository.fetchAllNews(), computes NewsArticle.estimatedReadingTimeMinutes(), and runs diacritic-insensitive search.',
    },
    FormLogin: {
      file: 'app/src/main/java/com/unespar/notisparoptions/FormLogin.kt',
      summary:
        'Validates non-empty inputs and email format via NewsValidator.validateLogin() prior to AuthRepository.signIn().',
    },
    FormCadastro: {
      file: 'app/src/main/java/com/unespar/notisparoptions/FormCadastro.kt',
      summary:
        'Checks blank inputs BEFORE comparing BuildConfig.ADMIN_INVITE_CODE ("unesparadm") in NewsValidator.validateRegistration().',
    },
    EnviarNoticias: {
      file: 'app/src/main/java/com/unespar/notisparoptions/EnviarNoticias.kt',
      summary:
        'Authenticated staff form validating title bounds, body length, leap-year calendar dates, and author prior to Firestore add().',
    },
    DeleteNewsActivity: {
      file: 'app/src/main/java/com/unespar/notisparoptions/DeleteNewsActivity.kt',
      summary:
        'Renders deletable items and requires explicit confirmation dialog approval before calling NewsRepository.deleteNews().',
    },
  },
};
