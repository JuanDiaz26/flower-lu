import { useEffect, useRef, useMemo } from "react";
import "./primavera.css";

export default function Primavera() {
  const audioRef = useRef(null);

useEffect(() => {
  const a = audioRef.current;
  if (!a) return;

  a.preload = "auto";
  a.loop = true;
  a.playsInline = true;

  let unlocked = false;
  let retryId = null;   // setInterval id
  let fadeId  = null;   // fade interval id

  const clearFade = () => { if (fadeId) { clearInterval(fadeId); fadeId = null; } };

  const fadeTo = (target = 0.5, step = 0.05, ms = 80) => {
    clearFade();
    let v = a.volume || 0;
    fadeId = setInterval(() => {
      v = Math.min(target, v + step);
      a.volume = v;
      if (v >= target) clearFade();
    }, ms);
  };

  const tryPlay = async () => {
    try {
      a.muted = false;            // queremos sonido real
      a.volume = a.volume || 0;   // arranca bajito
      await a.play();
      fadeTo(0.5);
      unlocked = true;
      if (retryId) { clearInterval(retryId); retryId = null; }
    } catch (e) {
      // si falla, reintenta cada 2s cuando la pestaña esté visible
      if (!retryId) {
        retryId = setInterval(() => {
          if (!document.hidden) tryPlay();
        }, 2000);
      }
    }
  };

  // Handlers nombrados para poder removerlos
  const onVisibility = () => { if (!document.hidden) tryPlay(); };
  const onFocus      = () => tryPlay();
  const onPageShow   = () => tryPlay();
  const onUnlock     = () => { if (!unlocked) tryPlay(); };

  // Intento inmediato + en momentos típicos
  tryPlay();
  a.addEventListener("canplay", tryPlay, { once: true });
  window.addEventListener("focus", onFocus);
  window.addEventListener("pageshow", onPageShow);
  document.addEventListener("visibilitychange", onVisibility);

  // Cualquier gesto desbloquea (sin botón)
  const passiveOnce = { once: true, passive: true };
  window.addEventListener("pointerdown", onUnlock, passiveOnce);
  window.addEventListener("pointermove", onUnlock, passiveOnce);
  window.addEventListener("wheel",      onUnlock, passiveOnce);
  window.addEventListener("keydown",    onUnlock, { once: true });
  window.addEventListener("touchstart", onUnlock, passiveOnce);
  window.addEventListener("scroll",     onUnlock, passiveOnce);

  // Fallback WebAudio (iOS)
  const unlockCtx = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      if (ctx.state === "suspended") ctx.resume();
    } catch {}
  };
  window.addEventListener("pointerdown", unlockCtx, passiveOnce);

  return () => {
    if (retryId) clearInterval(retryId);
    clearFade();

    a.removeEventListener("canplay", tryPlay);
    window.removeEventListener("focus", onFocus);
    window.removeEventListener("pageshow", onPageShow);
    document.removeEventListener("visibilitychange", onVisibility);

    window.removeEventListener("pointerdown", onUnlock);
    window.removeEventListener("pointermove", onUnlock);
    window.removeEventListener("wheel",      onUnlock);
    window.removeEventListener("keydown",    onUnlock);
    window.removeEventListener("touchstart", onUnlock);
    window.removeEventListener("scroll",     onUnlock);

    window.removeEventListener("pointerdown", unlockCtx);
  };
}, []);

  // === COSTADOS: dos filas por lado (baja + media) para llenar mejor ===
  // Fila baja (más cerca del césped): muchas y más chicas
  const izquierdaBaja = useMemo(() => {
    const N = 34;
    return Array.from({ length: N }, (_, i) => {
      const t = i / (N - 1);
      return {
        x: 2 + t * 30,                 // 2% → 32%
        startY: 20,                    // vh (punto de partida)
        rise: 24 + t * 10,             // vh (hasta dónde suben)
        scale: 0.22 + t * 0.26,        // 0.22x → 0.48x
        delay: i * 0.045,
        wig: 3 + Math.random() * 4,
        dur: 6 + Math.random() * 3,
        drift: 8 + Math.random() * 10,
        driftDur: 10 + Math.random() * 8,
      };
    });
  }, []);

  const derechaBaja = useMemo(() => {
    const N = 34;
    return Array.from({ length: N }, (_, i) => {
      const t = i / (N - 1);
      return {
        x: 68 + t * 30,                // 68% → 98%
        startY: 20,
        rise: 24 + t * 10,
        scale: 0.22 + t * 0.26,
        delay: i * 0.045,
        wig: 3 + Math.random() * 4,
        dur: 6 + Math.random() * 3,
        drift: 8 + Math.random() * 10,
        driftDur: 10 + Math.random() * 8,
      };
    });
  }, []);

  // Fila media (un poco más alta): menos densidad para no tapar centro
  const izquierdaMedia = useMemo(() => {
    const N = 22;
    return Array.from({ length: N }, (_, i) => {
      const t = i / (N - 1);
      return {
        x: 4 + t * 28,                 // 4% → 32%
        startY: 16,
        rise: 28 + t * 12,
        scale: 0.28 + t * 0.28,        // 0.28x → 0.56x
        delay: 0.6 + i * 0.06,         // arranca un toque después
        wig: 4 + Math.random() * 4,
        dur: 6 + Math.random() * 3,
        drift: 10 + Math.random() * 12,
        driftDur: 11 + Math.random() * 8,
      };
    });
  }, []);

  const derechaMedia = useMemo(() => {
    const N = 22;
    return Array.from({ length: N }, (_, i) => {
      const t = i / (N - 1);
      return {
        x: 66 + t * 30,                // 66% → 96%
        startY: 16,
        rise: 28 + t * 12,
        scale: 0.28 + t * 0.28,
        delay: 0.6 + i * 0.06,
        wig: 4 + Math.random() * 4,
        dur: 6 + Math.random() * 3,
        drift: 10 + Math.random() * 12,
        driftDur: 11 + Math.random() * 8,
      };
    });
  }, []);

  return (
    <div className="primavera-page">
      <audio ref={audioRef} src="/cancion.mp3" autoPlay loop playsInline preload="auto" />

      <div className="primavera-glow" />

      <header className="primavera-header">
        <h1>
          <span className="titulo-gradient">FELIZ DÍA DE LA PRIMAVERA, COSITA HERMOSA</span>
          <br />
          <span className="titulo-sub">para la flor más linda de todas (y dramática)</span>
        </h1>
      </header>

      {/* Foto circular (por delante de TODO lo demás) */}
      <section className="foto-section">
        <div className="foto-circulo">
          <img src="/chica.png" alt="La flor más linda" className="foto-redonda" loading="eager" decoding="async" />
        </div>
      </section>

      {/* Campo + Flores PNG */}
      <section className="campo">
        <div className="cesped" />

        {/* Flor central (dejada tal cual) */}
        <img
          className="flor-hero"
          src="/flores/amarillas.png"
          alt=""
          style={{
            ["--heroRise"]: "18vh",
            ["--heroDur"]: "12s",
            ["--heroDelay"]: "0.6s",
            ["--heroScale"]: 1.10,
          }}
        />

        {/* Costados: fila BAJA (densa) */}
        <div className="ramas">
          {[...izquierdaBaja, ...derechaBaja].map((r, i) => (
            <div
              key={`B${i}`}
              className="rama-wrap"
              style={{
                left: `${r.x}%`,
                ["--delay"]: `${r.delay}s`,
                ["--drift"]: `${r.drift}px`,
                ["--driftDur"]: `${r.driftDur}s`,
              }}
            >
              <img
                className="rama"
                src="/flores/amarillas.png"
                alt=""
                style={{
                  ["--startY"]: `${r.startY}vh`,
                  ["--rise"]: `${r.rise}vh`,
                  ["--s"]: r.scale,
                  ["--wig"]:`${r.wig}deg`,
                  ["--dur"]:`${r.dur}s`,
                }}
              />
            </div>
          ))}
        </div>

        {/* Costados: fila MEDIA (menos densa) */}
        <div className="ramas">
          {[...izquierdaMedia, ...derechaMedia].map((r, i) => (
            <div
              key={`M${i}`}
              className="rama-wrap"
              style={{
                left: `${r.x}%`,
                ["--delay"]: `${r.delay}s`,
                ["--drift"]: `${r.drift}px`,
                ["--driftDur"]: `${r.driftDur}s`,
              }}
            >
              <img
                className="rama"
                src="/flores/amarilla.png"
                alt=""
                style={{
                  ["--startY"]: `${r.startY}vh`,
                  ["--rise"]: `${r.rise}vh`,
                  ["--s"]: r.scale,
                  ["--wig"]:`${r.wig}deg`,
                  ["--dur"]:`${r.dur}s`,
                }}
              />
            </div>
          ))}
        </div>

        {/* Pétalos flotando (los dejo) */}
        <div className="petalos">
          {Array.from({ length: 26 }).map((_, i) => {
            const left = Math.random() * 100;
            const size = 10 + Math.random() * 14;
            const delay = Math.random() * 2;
            const dur = 6 + Math.random() * 5;
            const rot = Math.random() * 40 - 20;
            return (
              <div
                key={i}
                className="petalo"
                style={{
                  left: `${left}%`,
                  ["--delay"]: `${delay}s`,
                  ["--dur"]: `${dur}s`,
                  ["--rot"]: `${rot}deg`,
                  width: `${size}px`,
                  height: `${size}px`,
                }}
              >
                <svg viewBox="0 0 20 20" aria-hidden>
                  <path d="M10 0 C12 4, 16 6, 10 10 C4 6, 8 4, 10 0 Z" fill="#FDE68A" stroke="#F59E0B" strokeWidth="0.6" />
                </svg>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
