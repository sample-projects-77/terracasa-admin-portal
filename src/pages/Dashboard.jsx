import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';
import { getPartners, verifyPartner, blockPartner } from '../services/api';
import LanguageSelector from '../components/LanguageSelector';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { t, currentLanguage } = useTranslation();
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [verificationDocsPartner, setVerificationDocsPartner] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const loadPartners = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await getPartners();
      setPartners(list);
    } catch (err) {
      setError(err.message || t('dashboard.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPartners();
  }, []);

  const handleVerify = async (id) => {
    setActionLoading(id);
    try {
      await verifyPartner(id);
      setPartners((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isVerified: true } : p))
      );
    } catch (err) {
      alert(err.message || t('dashboard.verifyFailed'));
    } finally {
      setActionLoading(null);
    }
  };

  const handleBlock = async (id, currentlyActive) => {
    setActionLoading(id);
    try {
      await blockPartner(id, currentlyActive);
      setPartners((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, isActive: !currentlyActive } : p
        )
      );
    } catch (err) {
      alert(err.message || t('dashboard.updateFailed'));
    } finally {
      setActionLoading(null);
    }
  };

  const locale = currentLanguage === 'de' ? 'de-DE' : 'en';
  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="dashboard">
      <header className={`dashboard-header ${menuOpen ? 'menu-open' : ''}`}>
        <div className="dashboard-header-inner">
          <h1 className="dashboard-brand">{t('common.brand')}</h1>
          <span className="dashboard-header-email">{user?.email}</span>
          <button
            type="button"
            className="dashboard-menu-toggle"
            aria-label={menuOpen ? t('common.closeMenu') || 'Close menu' : t('common.openMenu') || 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="dashboard-menu-toggle-icon" aria-hidden="true" />
          </button>
          <div className="dashboard-user">
            <LanguageSelector />
            {user?.avatarUrl && (
              <img src={user.avatarUrl} alt="" className="dashboard-user-avatar" />
            )}
            <Link to="/profile" className="btn btn-outline btn-sm" onClick={() => setMenuOpen(false)}>
              {t('profile.editProfile')}
            </Link>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setMenuOpen(false); logout(); }}>
              {t('common.logout')}
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-hero">
          <h2 className="dashboard-title">{t('dashboard.title')}</h2>
          <p className="dashboard-subtitle">{t('dashboard.subtitle')}</p>
        </div>

        {error && (
          <div className="dashboard-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="dashboard-loading">{t('dashboard.loading')}</div>
        ) : (
          <div className="dashboard-card">
            <div className="partners-table-wrap">
              <table className="partners-table">
                <thead>
                  <tr>
                    <th>{t('dashboard.partner')}</th>
                    <th>{t('common.email')}</th>
                    <th>{t('dashboard.companyRole')}</th>
                    <th>{t('dashboard.location')}</th>
                    <th>{t('dashboard.signedUp')}</th>
                    <th>{t('dashboard.status')}</th>
                    <th>{t('dashboard.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {partners.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="partners-empty">
                        {t('dashboard.noPartners')}
                      </td>
                    </tr>
                  ) : (
                    partners.map((p) => (
                      <tr key={p.id} className={!p.isActive ? 'partners-row-blocked' : ''}>
                        <td>
                          <div className="partners-name">
                            {p.avatarUrl && (
                              <img
                                src={p.avatarUrl}
                                alt=""
                                className="partners-avatar"
                              />
                            )}
                            <span>{p.displayName || '—'}</span>
                          </div>
                        </td>
                        <td>{p.email || '—'}</td>
                        <td>
                          <div className="partners-meta">
                            {p.companyName && <span>{p.companyName}</span>}
                            {p.roleTitle && (
                              <span className="partners-role">{p.roleTitle}</span>
                            )}
                            {!p.companyName && !p.roleTitle && '—'}
                          </div>
                        </td>
                        <td>
                          {[p.baseCountry, p.baseCity].filter(Boolean).join(', ') || '—'}
                        </td>
                        <td>{formatDate(p.createdAt)}</td>
                        <td>
                          <span
                            className={`partners-badge ${
                              p.isVerified ? 'partners-badge-verified' : 'partners-badge-unverified'
                            }`}
                          >
                            {p.isVerified ? t('dashboard.verified') : t('dashboard.unverified')}
                          </span>
                          {!p.isActive && (
                            <span className="partners-badge partners-badge-blocked">
                              {t('dashboard.blocked')}
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="partners-actions">
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setVerificationDocsPartner(p)}
                              title={t('dashboard.verificationDocs')}
                            >
                              {t('dashboard.verificationDocs')}
                              {(p.verificationDocUrls && p.verificationDocUrls.length > 0)
                                ? ` (${p.verificationDocUrls.length})`
                                : ''}
                            </button>
                            {!p.isVerified && (
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => handleVerify(p.id)}
                                disabled={actionLoading === p.id}
                              >
                                {actionLoading === p.id ? '…' : t('dashboard.verify')}
                              </button>
                            )}
                            <button
                              type="button"
                              className={`btn btn-sm ${p.isActive ? 'btn-danger' : 'btn-outline'}`}
                              onClick={() => handleBlock(p.id, p.isActive)}
                              disabled={actionLoading === p.id}
                            >
                              {actionLoading === p.id
                                ? '…'
                                : p.isActive
                                  ? t('dashboard.block')
                                  : t('dashboard.unblock')}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {verificationDocsPartner && (
          <div
            className="verification-docs-overlay"
            onClick={() => setVerificationDocsPartner(null)}
            role="dialog"
            aria-modal="true"
            aria-label={t('dashboard.verificationDocs')}
          >
            <div
              className="verification-docs-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="verification-docs-modal-header">
                <h3>
                  {t('dashboard.verificationDocs')} – {verificationDocsPartner.displayName || verificationDocsPartner.email}
                </h3>
                <button
                  type="button"
                  className="verification-docs-close"
                  onClick={() => setVerificationDocsPartner(null)}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>
              <div className="verification-docs-modal-body">
                {verificationDocsPartner.verificationDocUrls && verificationDocsPartner.verificationDocUrls.length > 0 ? (
                  <div className="verification-docs-grid">
                    {verificationDocsPartner.verificationDocUrls.map((url, i) => (
                      <div key={i} className="verification-docs-item">
                        <a href={url} target="_blank" rel="noopener noreferrer" className="verification-docs-link">
                          <img src={url} alt={`Document ${i + 1}`} className="verification-docs-img" />
                        </a>
                        <span className="verification-docs-label">{t('dashboard.doc')} {i + 1}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="verification-docs-empty">{t('dashboard.noVerificationDocs')}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
