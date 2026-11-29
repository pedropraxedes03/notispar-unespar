import { useState, type JSX } from 'react';
import type { NewsArticle } from '../domain/newsArticle';
import { evaluateFirestoreRule } from '../domain/newsValidator';
import type {
  AndroidActivityName,
  ArchitectureTraceEntry,
} from '../data/firestoreStore';
import {
  ACTIVITY_DESCRIPTIONS,
  type UiLocale,
  type WorkbenchCopy,
} from '../i18n/translations';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  DatabaseIcon,
  RefreshIcon,
  ShieldIcon,
  TerminalIcon,
} from './Icons';

type InspectorTab = 'trace' | 'rules' | 'collection';
type CollectionViewMode = 'table' | 'json';

interface ArchitectureInspectorProps {
  readonly locale: UiLocale;
  readonly copy: WorkbenchCopy;
  readonly activeActivity: AndroidActivityName;
  readonly currentUserEmail: string | null;
  readonly articles: readonly NewsArticle[];
  readonly traces: readonly ArchitectureTraceEntry[];
  readonly onSimulateRuleProbe: () => void;
  readonly onResetDataset: () => void;
}

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticatedAdmin() {
      return request.auth != null;
    }
    match /noticias/{noticiaId} {
      allow read: if true;
      allow create, update: if isAuthenticatedAdmin()
        && isValidNewsPayload(request.resource.data);
      allow delete: if isAuthenticatedAdmin();
    }
  }
}`;

export function ArchitectureInspector({
  locale,
  copy,
  activeActivity,
  currentUserEmail,
  articles,
  traces,
  onSimulateRuleProbe,
  onResetDataset,
}: ArchitectureInspectorProps): JSX.Element {
  const [activeTab, setActiveTab] = useState<InspectorTab>('trace');
  const [collectionView, setCollectionView] =
    useState<CollectionViewMode>('table');

  const isAuthenticated = currentUserEmail !== null;
  const activeMeta = ACTIVITY_DESCRIPTIONS[locale][activeActivity];

  const readEval = evaluateFirestoreRule('list', isAuthenticated);
  const writeEval = evaluateFirestoreRule('create', isAuthenticated, {
    titulo: 'Edital UNESPAR',
    noticia: 'Conteúdo validado pelo domínio Kotlin.',
    data: '18/05/2026',
    autor: 'Coordenação',
  });
  const deleteEval = evaluateFirestoreRule('delete', isAuthenticated);

  return (
    <section
      className="inspector-pane"
      aria-labelledby="inspector-heading"
    >
      <div className="inspector-header">
        <h2 id="inspector-heading" className="inspector-title">
          {copy.inspectorHeading}
        </h2>
        <p className="inspector-subtitle">{copy.inspectorIntro}</p>
      </div>

      <div className="inspector-tabs" role="tablist" aria-label="Inspector views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'trace'}
          className="inspector-tab-btn"
          data-active={activeTab === 'trace'}
          onClick={() => setActiveTab('trace')}
        >
          <TerminalIcon size={15} />
          <span>{copy.tabTrace}</span>
          <span className="tab-count mono-num">{traces.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'rules'}
          className="inspector-tab-btn"
          data-active={activeTab === 'rules'}
          onClick={() => setActiveTab('rules')}
        >
          <ShieldIcon size={15} />
          <span>{copy.tabRules}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'collection'}
          className="inspector-tab-btn"
          data-active={activeTab === 'collection'}
          onClick={() => setActiveTab('collection')}
        >
          <DatabaseIcon size={15} />
          <span>{copy.tabCollection}</span>
          <span className="tab-count mono-num">{articles.length}</span>
        </button>
      </div>

      {activeTab === 'trace' ? (
        <div className="inspector-section" role="tabpanel">
          <div className="active-activity-summary">
            <div className="summary-top-line">
              <span className="summary-label">{copy.activeScreenTitle}</span>
              <code className="mono-code summary-path">{activeMeta.file}</code>
            </div>
            <p className="summary-description">{activeMeta.summary}</p>
          </div>

          <h3 className="subsection-heading">{copy.traceLogTitle}</h3>
          <ol className="trace-list">
            {traces.map((entry) => (
              <li key={entry.id} className="trace-row">
                <div className="trace-row-header">
                  <span className="mono-num trace-time">{entry.timestamp}</span>
                  <span
                    className="trace-status-badge"
                    data-outcome={entry.outcome}
                  >
                    {entry.outcome === 'ok' ? (
                      <CheckCircleIcon size={13} />
                    ) : (
                      <AlertCircleIcon size={13} />
                    )}
                    <span>{entry.outcome === 'ok' ? 'OK' : 'REJECTED'}</span>
                  </span>
                  <span className="mono-code trace-activity">
                    {entry.activity}
                  </span>
                </div>
                <pre className="mono-code trace-chain">{entry.callChain}</pre>
                <p className="trace-detail">{entry.detail}</p>
                {entry.ruleEvaluation ? (
                  <p className="mono-code trace-rule-line">
                    firestore.rules ({entry.ruleEvaluation.operation}):{' '}
                    {entry.ruleEvaluation.matchedRule}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {activeTab === 'rules' ? (
        <div className="inspector-section" role="tabpanel">
          <div className="rules-auth-bar">
            <div>
              <span className="rules-auth-caption">
                {copy.rulesAuthStatusLabel}
              </span>
              <p className="mono-code rules-auth-expr">
                {currentUserEmail
                  ? `request.auth != null (${currentUserEmail})`
                  : 'request.auth == null'}
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary btn-compact"
              onClick={onSimulateRuleProbe}
            >
              {copy.rulesSimulateWriteUnauth}
            </button>
          </div>

          <p className="rules-intro-text">{copy.rulesDescription}</p>

          <div className="rules-matrix">
            <div className="rule-row">
              <div className="rule-row-main">
                <h3 className="rule-row-title">{copy.rulesPublicReadTitle}</h3>
                <p className="rule-row-desc">{copy.rulesPublicReadExplain}</p>
                <code className="mono-code rule-clause">
                  {readEval.matchedRule}
                </code>
              </div>
              <span className="rule-verdict" data-allowed={readEval.allowed}>
                {readEval.allowed
                  ? copy.rulesAllowedLabel
                  : copy.rulesDeniedLabel}
              </span>
            </div>

            <div className="rule-row">
              <div className="rule-row-main">
                <h3 className="rule-row-title">{copy.rulesAdminWriteTitle}</h3>
                <p className="rule-row-desc">{copy.rulesAdminWriteExplain}</p>
                <code className="mono-code rule-clause">
                  {writeEval.matchedRule}
                </code>
              </div>
              <span className="rule-verdict" data-allowed={writeEval.allowed}>
                {writeEval.allowed
                  ? copy.rulesAllowedLabel
                  : copy.rulesDeniedLabel}
              </span>
            </div>

            <div className="rule-row">
              <div className="rule-row-main">
                <h3 className="rule-row-title">{copy.rulesAdminDeleteTitle}</h3>
                <p className="rule-row-desc">{copy.rulesAdminDeleteExplain}</p>
                <code className="mono-code rule-clause">
                  {deleteEval.matchedRule}
                </code>
              </div>
              <span className="rule-verdict" data-allowed={deleteEval.allowed}>
                {deleteEval.allowed
                  ? copy.rulesAllowedLabel
                  : copy.rulesDeniedLabel}
              </span>
            </div>
          </div>

          <pre className="mono-code rules-source-block">
            {FIRESTORE_RULES_SNIPPET}
          </pre>
        </div>
      ) : null}

      {activeTab === 'collection' ? (
        <div className="inspector-section" role="tabpanel">
          <div className="collection-toolbar">
            <div>
              <h3 className="subsection-heading">{copy.collectionHeading}</h3>
              <p className="collection-count-line">
                <strong className="mono-num">{articles.length}</strong>{' '}
                {copy.collectionCountSuffix}
              </p>
            </div>

            <div className="collection-controls">
              <div
                className="segmented-toggle"
                role="group"
                aria-label="Formato da coleção"
              >
                <button
                  type="button"
                  className="segment-btn"
                  data-selected={collectionView === 'table'}
                  onClick={() => setCollectionView('table')}
                >
                  {copy.viewModeTable}
                </button>
                <button
                  type="button"
                  className="segment-btn"
                  data-selected={collectionView === 'json'}
                  onClick={() => setCollectionView('json')}
                >
                  {copy.viewModeJson}
                </button>
              </div>

              <button
                type="button"
                className="btn-subtle btn-compact"
                onClick={onResetDataset}
              >
                <RefreshIcon size={14} />
                <span>{copy.resetDataLabel}</span>
              </button>
            </div>
          </div>

          {articles.length === 0 ? (
            <p className="empty-collection-msg">{copy.collectionEmpty}</p>
          ) : collectionView === 'table' ? (
            <div className="table-scroll-wrap">
              <table className="firestore-table">
                <thead>
                  <tr>
                    <th scope="col">{copy.colDocId}</th>
                    <th scope="col">{copy.colDate}</th>
                    <th scope="col">{copy.colTitle}</th>
                    <th scope="col">{copy.colAuthor}</th>
                  </tr>
                </thead>
                <tbody>
                  {articles.map((doc) => (
                    <tr key={doc.id}>
                      <td className="mono-code">{doc.id}</td>
                      <td className="mono-num">{doc.data}</td>
                      <td>{doc.titulo}</td>
                      <td>{doc.autor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <pre className="mono-code json-snapshot-block">
              {JSON.stringify(
                articles.map((doc) => ({
                  path: `noticias/${doc.id}`,
                  data: {
                    titulo: doc.titulo,
                    noticia: doc.noticia,
                    data: doc.data,
                    autor: doc.autor,
                  },
                })),
                null,
                2
              )}
            </pre>
          )}
        </div>
      ) : null}
    </section>
  );
}
