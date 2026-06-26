import { useState } from "react";
import tripwiseLogo from "../assets/tripwise-mark.jpeg";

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
  onProfileUpdate,
  onPasswordChange,
  onLogout,
  activeSection = "routes",
  onSectionChange,
}) {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const authMessageText = getAuthMessageText(authMessage);
  const isErrorMessage =
    authMessageText &&
    ["hata", "olustu", "oluştu", "gecellenemedi", "güncellenemedi", "dogrulama", "doğrulama"].some(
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
              <span className="brand-sub">smart route planner</span>
            </div>
          </div>
        </div>

        <nav className="topbar-nav">
          <button
            type="button"
            className={`topbar-nav-item ${activeSection === "routes" ? "is-active" : ""}`}
            onClick={() => onSectionChange?.("routes")}
          >
            Rotalar
          </button>
          <button
            type="button"
            className={`topbar-nav-item ${activeSection === "saved" ? "is-active" : ""}`}
            onClick={() => onSectionChange?.("saved")}
          >
            Kayıtlı Planlar
          </button>
          <button
            type="button"
            className={`topbar-nav-item ${activeSection === "favorites" ? "is-active" : ""}`}
            onClick={() => onSectionChange?.("favorites")}
          >
            Favoriler
          </button>
          <button
            type="button"
            className={`topbar-nav-item ${activeSection === "ai" ? "is-active" : ""}`}
            onClick={() => onSectionChange?.("ai")}
          >
            AI
          </button>
          <button
            type="button"
            className={`topbar-nav-item ${activeSection === "hotels" ? "is-active" : ""}`}
            onClick={() => onSectionChange?.("hotels")}
          >
            Hotels
          </button>
        </nav>

        <div className="topbar-user">
          <button type="button" className="account-trigger" onClick={togglePanel}>
            <div className="topbar-user-info">
              {currentUser ? (
                <>
                  <strong>{currentUser.name}</strong>
                  <span>{currentUser.email}</span>
                </>
              ) : (
                <>
                  <strong>Hesap</strong>
                  <span>Giriş yap veya kayıt ol</span>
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

                <section className="account-section-card">
                  <button
                    type="button"
                    className="account-section-toggle"
                    onClick={() => setIsProfileOpen((current) => !current)}
                  >
                    <div className="account-section-head">
                      <h3>Profil Güncelle</h3>
                      <p>Gorunen adini guncelle.</p>
                    </div>
                    <span className={`account-chevron ${isProfileOpen ? "is-open" : ""}`}>⌄</span>
                  </button>
                  {isProfileOpen && (
                    <form className="auth-form" onSubmit={onProfileUpdate}>
                      <label className="field">
                        <span>Ad Soyad</span>
                        <input value={profileName} onChange={(e) => setProfileName(e.target.value)} />
                      </label>
                      <button className="secondary-button" type="submit">
                        Profili Güncelle
                      </button>
                    </form>
                  )}
                </section>

                <section className="account-section-card">
                  <button
                    type="button"
                    className="account-section-toggle"
                    onClick={() => setIsPasswordOpen((current) => !current)}
                  >
                    <div className="account-section-head">
                      <h3>Şifre Değiştir</h3>
                      <p>Mevcut sifreni dogrulayip yeni sifre belirle.</p>
                    </div>
                    <span className={`account-chevron ${isPasswordOpen ? "is-open" : ""}`}>⌄</span>
                  </button>
                  {isPasswordOpen && (
                    <form className="auth-form" onSubmit={onPasswordChange}>
                      <label className="field">
                        <span>Mevcut Şifre</span>
                        <input
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          type="password"
                        />
                      </label>
                      <label className="field">
                        <span>Yeni Şifre</span>
                        <input
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          type="password"
                        />
                      </label>
                      <div className="topbar-actions">
                        <button className="secondary-button" type="submit">
                          Şifreyi Değiştir
                        </button>
                      </div>
                    </form>
                  )}
                </section>

                <div className="topbar-logout-row">
                  <button type="button" className="small-button is-danger" onClick={onLogout}>
                    Çıkış yap
                  </button>
                </div>

                {authMessageText && (
                  <p className={isErrorMessage ? "save-text is-error" : "save-text"}>{authMessageText}</p>
                )}
              </div>
            ) : (
              <form className="auth-form topbar-auth-form" onSubmit={onAuthSubmit}>
                <div className="route-switcher">
                  <button
                    type="button"
                    className={`route-option-button ${authMode === "login" ? "is-active" : ""}`}
                    onClick={() => setAuthMode("login")}
                  >
                    Giriş
                  </button>
                  <button
                    type="button"
                    className={`route-option-button ${authMode === "register" ? "is-active" : ""}`}
                    onClick={() => setAuthMode("register")}
                  >
                    Kayıt Ol
                  </button>
                </div>
                {authMode === "register" && (
                  <label className="field">
                    <span>Ad Soyad</span>
                    <input value={authName} onChange={(e) => setAuthName(e.target.value)} />
                  </label>
                )}
                <label className="field">
                  <span>E-posta</span>
                  <input
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    type="email"
                  />
                </label>
                <label className="field">
                  <span>Şifre</span>
                  <input
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    type="password"
                  />
                </label>
                <button className="submit-button" type="submit">
                  {authMode === "register" ? "Kayıt Ol" : "Giriş Yap"}
                </button>
                {authMessageText && (
                  <p className={isErrorMessage ? "save-text is-error" : "save-text"}>{authMessageText}</p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
