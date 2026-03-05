import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from '../context/TranslationContext';
import { forgotPassword, resetPassword } from '../services/api';
import LanguageSelector from '../components/LanguageSelector';
import './ForgotPassword.css';

const STEP_EMAIL = 1;
const STEP_RESET = 2;
const STEP_DONE = 3;

export default function ForgotPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(STEP_EMAIL);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await forgotPassword(email);
      setStep(STEP_RESET);
    } catch (err) {
      setError(err.message || t('forgotPassword.sendFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError(t('forgotPassword.passwordMismatch'));
      return;
    }
    if (newPassword.length < 6) {
      setError(t('forgotPassword.passwordTooShort'));
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email, code, newPassword);
      setStep(STEP_DONE);
    } catch (err) {
      setError(err.message || t('forgotPassword.resetFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="login-header">
        <div className="login-header-inner">
          <Link to="/login" className="login-logo">{t('common.brand')}</Link>
          <LanguageSelector />
        </div>
      </div>
      <main className="forgot-password-main">
        <div className="forgot-password-hero">
          <h1 className="forgot-password-title">{t('forgotPassword.title')}</h1>
          <p className="forgot-password-subtitle">{t('forgotPassword.subtitle')}</p>
        </div>
        <div className="login-card forgot-password-card">
          <div className="login-card-inner">
            {step === STEP_EMAIL && (
              <>
                <h2 className="login-form-title">{t('forgotPassword.enterEmail')}</h2>
                <p className="login-form-subtitle">{t('forgotPassword.enterEmailHint')}</p>
                <form className="login-form" onSubmit={handleSendCode}>
                  {error && (
                    <div className="login-error" role="alert">{error}</div>
                  )}
                  <div className="form-group">
                    <label htmlFor="email">{t('common.email')}</label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setError(''); }}
                      placeholder="admin@terracasa.com"
                      required
                      autoComplete="email"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
                    {loading ? t('forgotPassword.sending') : t('forgotPassword.sendCode')}
                  </button>
                </form>
              </>
            )}
            {step === STEP_RESET && (
              <>
                <h2 className="login-form-title">{t('forgotPassword.enterCodeAndPassword')}</h2>
                <p className="login-form-subtitle">{t('forgotPassword.enterCodeHint')}</p>
                <form className="login-form" onSubmit={handleResetPassword}>
                  {error && (
                    <div className="login-error" role="alert">{error}</div>
                  )}
                  <input type="hidden" value={email} readOnly />
                  <div className="form-group">
                    <label htmlFor="code">{t('forgotPassword.code')}</label>
                    <input
                      id="code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setError(''); }}
                      placeholder="123456"
                      required
                      autoComplete="one-time-code"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="newPassword">{t('forgotPassword.newPassword')}</label>
                    <input
                      id="newPassword"
                      type="password"
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setError(''); }}
                      required
                      autoComplete="new-password"
                      minLength={6}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="confirmPassword">{t('forgotPassword.confirmPassword')}</label>
                    <input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                      required
                      autoComplete="new-password"
                      minLength={6}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
                    {loading ? t('forgotPassword.resetting') : t('forgotPassword.resetPassword')}
                  </button>
                </form>
              </>
            )}
            {step === STEP_DONE && (
              <>
                <h2 className="login-form-title">{t('forgotPassword.doneTitle')}</h2>
                <p className="login-form-subtitle">{t('forgotPassword.doneSubtitle')}</p>
                <Link to="/login" className="btn btn-primary login-btn">
                  {t('forgotPassword.backToLogin')}
                </Link>
              </>
            )}
            {step !== STEP_DONE && (
              <p className="forgot-password-back">
                <Link to="/login">{t('forgotPassword.backToLogin')}</Link>
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
