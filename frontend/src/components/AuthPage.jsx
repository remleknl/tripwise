import { useGoogleLogin } from "@react-oauth/google";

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
  onGoogleLogin,
}) {
  const authMessageText = getAuthMessageText(authMessage);

  const googleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => onGoogleLogin?.(tokenResponse),
    onError: () => {},
    flow: "implicit",
  });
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

            <div className="google-login-wrap" style={{ marginTop: "4px" }}>
              <div className="google-login-divider">
                <span>veya</span>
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
                Google ile devam et
              </button>
            </div>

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
