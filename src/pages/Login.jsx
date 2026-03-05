import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';
import { adminLogin } from '../services/api';
import LanguageSelector from '../components/LanguageSelector';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminLogin(email, password);
      login(res.user, res.token);
      navigate('/');
    } catch (err) {
      setError(err.message || t('login.loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-header">
        <div className="login-header-inner">
          <span className="login-logo">{t('common.brand')}</span>
          <LanguageSelector />
        </div>
      </div>
      <main className="login-main">
        <div className="login-hero">
          <h1 className="login-title">{t('login.title')}</h1>
          <p className="login-subtitle">{t('login.subtitle')}</p>
        </div>
        <div className="login-card">
          <div className="login-card-inner">
            <h2 className="login-form-title">{t('login.formTitle')}</h2>
            <p className="login-form-subtitle">{t('login.formSubtitle')}</p>
            <form className="login-form" onSubmit={handleSubmit}>
              {error && (
                <div className="login-error" role="alert">
                  {error}
                </div>
              )}
              <div className="form-group">
                <label htmlFor="email">{t('common.email')}</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="admin@terracasa.com"
                  required
                  autoComplete="email"
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">{t('common.password')}</label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
              </div>
              <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
                {loading ? t('login.signingIn') : t('login.signIn')}
              </button>
              <p className="login-forgot">
                <Link to="/forgot-password">{t('login.forgotPassword')}</Link>
              </p>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
