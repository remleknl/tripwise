import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import LandingMap from "../components/LandingMap";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show:   { opacity: 1, y: 0,  transition: { duration: 0.55, ease: "easeOut" } },
};

const stagger = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.1 } },
};

const STEPS = [
  { n: "01", title: "Şehir Seç",              desc: "İstanbul'dan Tokyo'ya, istediğin şehri gir." },
  { n: "02", title: "İlgi Alanlarını Belirt", desc: "Müze, yemek, doğa, alışveriş — sen seç."    },
  { n: "03", title: "Rotanı Keşfet",          desc: "Gün gün plan, harita görünümü, alternatif rotalar." },
];

export default function Landing({ onGetStarted, onSignIn }) {
  const scrollRef = useRef(null);
  const { scrollYProgress } = useScroll();

  return (
    <div ref={scrollRef} className="landing-root">
      {/* ── Fixed background map ── */}
      <div className="landing-map-bg">
        <LandingMap scrollProgress={scrollYProgress} />
      </div>

      {/* ── Fixed top nav ── */}
      <nav className="landing-nav">
        <span className="landing-brand">TripWise</span>
        <div className="landing-nav-actions">
          <button className="landing-nav-ghost" onClick={onSignIn}>
            Giriş Yap
          </button>
          <button className="landing-nav-pill" onClick={onGetStarted}>
            Kayıt Ol
          </button>
        </div>
      </nav>

      {/* ── Scrollable content (300vh) ── */}
      <div className="landing-flow">
        {/* Panel 1 — Hero (İstanbul) */}
        <motion.div
          className="landing-panel landing-panel-hero"
          initial="hidden"
          animate="show"
          variants={stagger}
        >
          <motion.p className="landing-eyebrow" variants={fadeUp}>
            AI Destekli Seyahat Planlayıcı
          </motion.p>
          <motion.h1 className="landing-headline" variants={fadeUp}>
            Hayalindeki<br />Seyahati Planla
          </motion.h1>
          <motion.p className="landing-subhead" variants={fadeUp}>
            Şehir seç, ilgi alanlarını belirt — dakikalar içinde kişisel günlük rota hazır.
          </motion.p>
          <motion.div variants={fadeUp}>
            <button className="landing-cta-primary" onClick={onGetStarted}>
              Ücretsiz Başla
            </button>
          </motion.div>
        </motion.div>

        {/* Panel 2 — Features (Atina) */}
        <motion.div
          className="landing-panel landing-panel-features"
          initial="hidden"
          whileInView="show"
          viewport={{ amount: 0.25 }}
          variants={stagger}
        >
          <motion.h2 className="landing-panel-title" variants={fadeUp}>
            Nasıl Çalışır?
          </motion.h2>
          <div className="landing-steps">
            {STEPS.map((step) => (
              <motion.div key={step.n} className="landing-step" variants={fadeUp}>
                <span className="landing-step-n">{step.n}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Panel 3 — CTA (Roma) */}
        <motion.div
          className="landing-panel landing-panel-cta"
          initial="hidden"
          whileInView="show"
          viewport={{ amount: 0.3 }}
          variants={stagger}
        >
          <motion.h2 className="landing-cta-title" variants={fadeUp}>
            Seyahatine Başla
          </motion.h2>
          <motion.p className="landing-cta-sub" variants={fadeUp}>
            Tamamen ücretsiz. Kayıt olman yeterli.
          </motion.p>
          <motion.div className="landing-cta-actions" variants={fadeUp}>
            <button className="landing-cta-primary landing-cta-primary-wide" onClick={onGetStarted}>
              Ücretsiz Dene
            </button>
            <button className="landing-cta-ghost" onClick={onSignIn}>
              Zaten hesabın var mı? Giriş Yap
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
