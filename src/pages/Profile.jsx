import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';
import { getMe, updateProfile, uploadProfileAvatar, changePassword } from '../services/api';
import './Dashboard.css';
import './Profile.css';

export default function Profile() {
  const { updateUser, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await getMe();
        if (!cancelled) {
          setProfile(me);
          setAvatarPreview(me.avatarUrl || null);
        }
      } catch (err) {
        if (!cancelled) setProfileError(err.message || t('profile.loadFailed'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [t]);

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setAvatarFile(file);
    const url = URL.createObjectURL(file);
    setAvatarPreview(url);
    setProfileError('');
    setProfileSuccess('');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setSavingProfile(true);
    try {
      if (avatarFile) {
        const { avatarUrl } = await uploadProfileAvatar(avatarFile);
        setAvatarPreview(avatarUrl);
        setAvatarFile(null);
        updateUser({ avatarUrl });
      }
      setProfileSuccess(t('profile.saved'));
    } catch (err) {
      setProfileError(err.message || t('profile.saveFailed'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    const { oldPassword, newPassword, confirmPassword } = passwordForm;
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError(t('profile.passwordRequired'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t('forgotPassword.passwordMismatch'));
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError(t('forgotPassword.passwordTooShort'));
      return;
    }
    setChangingPassword(true);
    try {
      await changePassword(oldPassword, newPassword);
      setPasswordSuccess(t('profile.passwordChanged'));
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordError(err.message || t('profile.passwordChangeFailed'));
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">{t('profile.loading')}</div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <header className={`dashboard-header ${menuOpen ? 'menu-open' : ''}`}>
        <div className="dashboard-header-inner">
          <Link to="/" className="dashboard-brand">{t('common.brand')}</Link>
          <button
            type="button"
            className="dashboard-menu-toggle"
            aria-label={menuOpen ? t('common.closeMenu') || 'Close menu' : t('common.openMenu') || 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="dashboard-menu-toggle-icon" aria-hidden="true" />
          </button>
          <div className="dashboard-user">
            <Link to="/profile" className="profile-header-link profile-header-link-active" onClick={() => setMenuOpen(false)}>
              {t('profile.title')}
            </Link>
            <Link to="/" className="btn btn-outline btn-sm" onClick={() => setMenuOpen(false)}>{t('profile.backToDashboard')}</Link>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setMenuOpen(false); handleLogout(); }}>
              {t('common.logout')}
            </button>
          </div>
        </div>
      </header>

      <main className="profile-main">
        <h1 className="profile-title">{t('profile.title')}</h1>

        <section className="profile-section profile-section-avatar">
          <h2 className="profile-section-title">{t('profile.profilePicture')}</h2>
          <div className="profile-avatar-row">
            <div className="profile-avatar-wrap">
              {avatarPreview ? (
                <img src={avatarPreview} alt="" className="profile-avatar-img" />
              ) : (
                <div className="profile-avatar-placeholder">
                  {profile?.firstName?.[0] || profile?.email?.[0] || '?'}
                </div>
              )}
            </div>
            <div className="profile-avatar-actions">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="profile-avatar-input"
                onChange={handleAvatarSelect}
                aria-label={t('profile.uploadAvatar')}
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                {t('profile.uploadAvatar')}
              </button>
              {(avatarFile || avatarPreview) && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleSaveProfile}
                  disabled={savingProfile}
                >
                  {savingProfile ? t('profile.saving') : t('profile.savePicture')}
                </button>
              )}
            </div>
          </div>
          {(profileError || profileSuccess) && (
            <p className={`profile-msg ${profileError ? 'profile-msg-error' : 'profile-msg-success'}`}>
              {profileError || profileSuccess}
            </p>
          )}
        </section>

        <section className="profile-section profile-section-password">
          <h2 className="profile-section-title">{t('profile.changePassword')}</h2>
          <form className="profile-form" onSubmit={handleChangePassword}>
            <div className="form-group">
              <label htmlFor="oldPassword">{t('profile.currentPassword')}</label>
              <input
                id="oldPassword"
                type="password"
                value={passwordForm.oldPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, oldPassword: e.target.value }))}
                autoComplete="current-password"
              />
            </div>
            <div className="form-group">
              <label htmlFor="newPassword">{t('forgotPassword.newPassword')}</label>
              <input
                id="newPassword"
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                autoComplete="new-password"
                minLength={6}
              />
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">{t('forgotPassword.confirmPassword')}</label>
              <input
                id="confirmPassword"
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                autoComplete="new-password"
                minLength={6}
              />
            </div>
            {passwordError && (
              <p className="profile-msg profile-msg-error">{passwordError}</p>
            )}
            {passwordSuccess && (
              <p className="profile-msg profile-msg-success">{passwordSuccess}</p>
            )}
            <button type="submit" className="btn btn-primary" disabled={changingPassword}>
              {changingPassword ? t('profile.changingPassword') : t('profile.updatePassword')}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
