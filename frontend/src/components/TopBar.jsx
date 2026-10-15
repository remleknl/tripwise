import { useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import tripwiseLogo from "../assets/tripwise-mark.jpeg";
import { useLanguage } from "../i18n/LanguageContext";

function getAuthMessageText(authMessage) {
  if (!authMessage) {
    return "";
  }
  if (typeof authMessage === "string") {
    return authMessage;
  }
  if (typeof authMessage === "object") {
    return authMessage.message || authMessage.detail || "Bir sorun oluştu.";
  }
  return String(authMessage);
}

export default function TopBar({
  currentUser,
  authMode,
  setAuthMode,
  authName,
  setAuthName,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authMessage,
  profileName,
  setProfileName,
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  onAuthSubmit,
  onGoogleLogin,
  onProfileUpdate,
  onPasswordChange,
  onLogout,
}) {
  const { t, lang, setLang } = useLanguage();
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  const googleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => onGoogleLogin?.(tokenResponse),
    onError: () => {},
    flow: "implicit",
  });
  const authMessageText = getAuthMessageText(authMessage);
  const isErrorMessage =
    authMessageText &&
    ["hata", "olustu", "oluştu", "güncellenemedi", "dogrulama", "doğrulama", "error", "failed"].some(
      (token) => authMessageText.toLowerCase().includes(token)
    );

  const togglePanel = () => setIsPanelOpen((current) => !current);

  return (
    <header className="topbar-shell">
      <div className="topbar">
        <div className="topbar-brand">
          <div className="brand-lockup">
            <img className="brand-logo" src={tripwiseLogo} alt="TripWise" />
            <div className="brand-copy">
              <span className="brand-mark">TripWise</span>
              <span className="brand-sub">{t("brandSub")}</span>
            </div>
          </div>
        </div>

        <div className="topbar-user">
          <button type="button" className="account-trigger" onClick={togglePanel}>
            <div className="topbar-user-info">
              {currentUser ? (
                <strong>{currentUser.name}</strong>
              ) : (
                <>
                  <strong>{t("account")}</strong>
                  <span>{t("signInOrRegister")}</span>
                </>
              )}
            </div>
            <span className={`account-chevron ${isPanelOpen ? "is-open" : ""}`}>⌄</span>
          </button>
        </div>
      </div>

      {isPanelOpen && (
        <div className="topbar-panel-wrap">
          <div className="topbar-panel">
            {currentUser ? (
              <div className="account-grid">
                <div className="account-summary">
                  <strong>{currentUser.name}</strong>
                  <span>{currentUser.email}</span>
                </div>

                {currentUser?.has_password && (
                  <section className="account-section-card">
                    <button
                      type="button"
                      className="account-section-toggle"
                      onClick={() => setIsPasswordOpen((c) => !c)}
                    >
                      <div className="account-section-head">
                        <h3>{t("changePassword")}</h3>
                      </div>
                      <span className={`account-chevron ${isPasswordOpen ? "is-open" : ""}`}>⌄</span>
                    </button>
                    {isPasswordOpen && (
                      <form className="auth-form" onSubmit={onPasswordChange}>
                        <label className="field">
                          <span>{t("currentPassword")}</span>
                          <input value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} type="password" />
                        </label>
                        <label className="field">
                          <span>{t("newPassword")}</span>
                          <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" />
                        </label>
                        <button className="secondary-button" type="submit">{t("changePasswordBtn")}</button>
                      </form>
                    )}
                  </section>
                )}

                <section className="account-section-card">
                  <button
                    type="button"
                    className="account-section-toggle"
                    onClick={() => setIsLangOpen((c) => !c)}
                  >
                    <div className="account-section-head">
                      <h3>{t("languageLabel")}</h3>
                    </div>
                    <span className="account-lang-current">{lang === "tr" ? "🇹🇷 TR" : "🇬🇧 EN"}</span>
                  </button>
                  {isLangOpen && (
                    <div className="route-switcher">
                      <button type="button" className={`route-option-button ${lang === "tr" ? "is-active" : ""}`} onClick={() => { setLang("tr"); setIsLangOpen(false); }}>🇹🇷 Türkçe</button>
                      <button type="button" className={`route-option-button ${lang === "en" ? "is-active" : ""}`} onClick={() => { setLang("en"); setIsLangOpen(false); }}>🇬🇧 English</button>
                    </div>
                  )}
                </section>

                <button type="button" className="small-button is-danger" onClick={onLogout}>
                  {t("signOut")}
                </button>

                {authMessageText && (
                  <p className={isErrorMessage ? "save-text is-error" : "save-text"}>{authMessageText}</p>
                )}
              </div>
            ) : (
              <div className="account-grid">
                <form className="auth-form topbar-auth-form" onSubmit={onAuthSubmit}>
                  <div className="route-switcher">
                    <button
                      type="button"
                      className={`route-option-button ${authMode === "login" ? "is-active" : ""}`}
                      onClick={() => setAuthMode("login")}
                    >
                      {t("signInTab")}
                    </button>
                    <button
                      type="button"
                      className={`route-option-button ${authMode === "register" ? "is-active" : ""}`}
                      onClick={() => setAuthMode("register")}
                    >
                      {t("registerTab")}
                    </button>
                  </div>
                  {authMode === "register" && (
                    <label className="field">
                      <span>{t("fullName")}</span>
                      <input value={authName} onChange={(e) => setAuthName(e.target.value)} />
                    </label>
                  )}
                  <label className="field">
                    <span>{t("email")}</span>
                    <input
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      type="email"
                    />
                  </label>
                  <label className="field">
                    <span>{t("password")}</span>
                    <input
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      type="password"
                    />
                  </label>
                  <button className="submit-button" type="submit">
                    {authMode === "register" ? t("registerBtn") : t("signInBtn")}
                  </button>
                  {authMessageText && (
                    <p className={isErrorMessage ? "save-text is-error" : "save-text"}>{authMessageText}</p>
                  )}
                </form>

                <div className="google-login-wrap">
                  <div className="google-login-divider">
                    <span>{lang === "tr" ? "veya" : "or"}</span>
                  </div>
                  <button
                    type="button"
                    className="google-login-button"
                    onClick={() => googleLogin()}
                  >
                    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                      <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z" fill="#34A853"/>
                      <path d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" fill="#FBBC05"/>
                      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.962L3.964 6.294C4.672 4.167 6.656 3.58 9 3.58z" fill="#EA4335"/>
                    </svg>
                    {lang === "tr" ? "Google ile devam et" : "Continue with Google"}
                  </button>
                </div>

                {/* ── Language Settings (logged-out) ── */}
                <section className="account-section-card">
                  <div className="account-section-head" style={{ padding: "12px 0 8px" }}>
                    <h3>{t("languageLabel")}</h3>
                  </div>
                  <div className="route-switcher">
                    <button
                      type="button"
                      className={`route-option-button ${lang === "tr" ? "is-active" : ""}`}
                      onClick={() => setLang("tr")}
                    >
                      🇹🇷 Türkçe
                    </button>
                    <button
                      type="button"
                      className={`route-option-button ${lang === "en" ? "is-active" : ""}`}
                      onClick={() => setLang("en")}
                    >
                      🇬🇧 English
                    </button>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
