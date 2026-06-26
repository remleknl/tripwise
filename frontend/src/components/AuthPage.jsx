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

export default function AuthPage({
  authMode,
  setAuthMode,
  authName,
  setAuthName,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authPasswordConfirm,
  setAuthPasswordConfirm,
  authMessage,
  onSubmit,
}) {
  const authMessageText = getAuthMessageText(authMessage);
  const isErrorMessage =
    authMessageText &&
    ["hata", "olustu", "oluştu", "gecellenemedi", "güncellenemedi", "dogrulama", "doğrulama", "eslesmiyor", "eşleşmiyor"].some(
      (token) => authMessageText.toLowerCase().includes(token)
    );

  return (
    <main className="auth-page">
      <section className="auth-shell">
        <div className="auth-brand-panel">
          <div className="auth-brand-badge">TripWise</div>
          <h1>Şehir keşfini tek ekranda planla.</h1>
          <p>
            TripWise; rota oluşturma, favorileri toplama ve kayıtlı planlarını yönetme deneyimini
            harita odaklı tek bir akışta birleştirir.
          </p>

          <div className="auth-feature-list">
            <article className="auth-feature-card">
              <strong>Akıllı rota kurgusu</strong>
              <span>İlgi alanına göre optimize edilen günlük planlar üret.</span>
            </article>
            <article className="auth-feature-card">
              <strong>Harita + panel deneyimi</strong>
              <span>Durakları harita üstünde gör, aynı anda detaylarını incele.</span>
            </article>
            <article className="auth-feature-card">
              <strong>Kayıtlı plan ve favoriler</strong>
              <span>Beğendiğin rotaları sakla, mekanları daha sonra tekrar aç.</span>
            </article>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-card">
            <div className="auth-form-head">
              <span className="auth-eyebrow">Welcome back</span>
              <h2>{authMode === "register" ? "Yeni hesap oluştur" : "Hesabına giriş yap"}</h2>
              <p>
                {authMode === "register"
                  ? "TripWise deneyimini başlatmak için bilgilerini gir."
                  : "Kaydedilmiş planlarına ve rota oluşturma ekranına devam et."}
              </p>
            </div>

            <form className="auth-form auth-form-standalone" onSubmit={onSubmit}>
              {authMode === "register" && (
                <label className="field">
                  <span>Ad Soyad</span>
                  <input value={authName} onChange={(e) => setAuthName(e.target.value)} />
                </label>
              )}

              <label className="field">
                <span>E-posta</span>
                <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} type="email" />
              </label>

              <label className="field">
                <span>Şifre</span>
                <input
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  type="password"
                />
              </label>

              {authMode === "register" && (
                <label className="field">
                  <span>Şifre tekrar</span>
                  <input
                    value={authPasswordConfirm}
                    onChange={(e) => setAuthPasswordConfirm(e.target.value)}
                    type="password"
                  />
                </label>
              )}

              <button className="submit-button auth-submit-button" type="submit">
                {authMode === "register" ? "Kayıt Ol" : "Giriş Yap"}
              </button>

              {authMessageText && (
                <p className={isErrorMessage ? "save-text is-error" : "save-text"}>{authMessageText}</p>
              )}
            </form>

            <div className="auth-switch-row">
              {authMode === "register" ? (
                <p>
                  Zaten hesabın var mı?{" "}
                  <button type="button" className="auth-text-button" onClick={() => setAuthMode("login")}>
                    Giriş yap
                  </button>
                </p>
              ) : (
                <p>
                  Hesabın yok mu?{" "}
                  <button
                    type="button"
                    className="auth-text-button"
                    onClick={() => setAuthMode("register")}
                  >
                    Kayıt ol
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
