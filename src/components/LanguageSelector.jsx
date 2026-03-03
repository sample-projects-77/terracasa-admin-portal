import { useTranslation } from '../context/TranslationContext';
import './LanguageSelector.css';

export default function LanguageSelector() {
  const { t, currentLanguage, changeLanguage, supportedLanguages } = useTranslation();

  return (
    <div className="language-selector" role="group" aria-label="Language">
      {supportedLanguages.map((lang) => (
        <button
          key={lang}
          type="button"
          className={`language-selector-btn ${currentLanguage === lang ? 'active' : ''}`}
          onClick={() => changeLanguage(lang)}
          title={t(`language.${lang}`)}
          aria-pressed={currentLanguage === lang}
        >
          {t(`language.${lang}`)}
        </button>
      ))}
    </div>
  );
}
