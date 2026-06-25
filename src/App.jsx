import { useState, useEffect, useRef, useCallback } from "react";

const TOTAL_FRAMES = 35;
const frames = Array.from({ length: TOTAL_FRAMES }, (_, i) => {
  const n = String(i + 1).padStart(3, "0");
  return `/images/ezgif-frame-${n}.png`;
});

const GOLD = "#C9A96E";
const DARK = "#1A0F08";
const DARK_MID = "#2C1A0E";
const CREAM = "#F5EDD9";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  return isMobile;
}

export default function App() {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadedCount, setLoadedCount] = useState(0);
  const [formData, setFormData] = useState({ nome: "", telefone: "", email: "", mensagem: "" });
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePlanta, setActivePlanta] = useState(0);
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const frameRef = useRef(0);
  const isMobile = useIsMobile();

  // Preload images
  useEffect(() => {
    let loaded = 0;
    const imgs = frames.map((src, i) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        loaded++;
        setLoadedCount(loaded);
        if (loaded === TOTAL_FRAMES) setImagesLoaded(true);
        if (i === 0 && canvasRef.current) drawFrame(img);
      };
      img.onerror = () => {
        loaded++;
        setLoadedCount(loaded);
        if (loaded === TOTAL_FRAMES) setImagesLoaded(true);
      };
      return img;
    });
    imagesRef.current = imgs;
  }, []);

  const drawFrame = useCallback((img) => {
    const canvas = canvasRef.current;
    if (!canvas || !img || !img.complete) return;
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = width / height;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (imgRatio > canvasRatio) {
      sw = img.naturalHeight * canvasRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / canvasRatio;
      sy = (img.naturalHeight - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
  }, []);

  useEffect(() => {
    let ticking = false;
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      lastScrollY = window.scrollY;
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!heroRef.current) {
            ticking = false;
            return;
          }
          const animScroll = window.innerHeight * 1.2;
          const progress = Math.min(Math.max(lastScrollY / (animScroll > 0 ? animScroll : 1), 0), 1);
          setScrollProgress(progress);
          const frameIndex = Math.min(Math.floor(progress * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);
          if (frameIndex !== frameRef.current) {
            frameRef.current = frameIndex;
            setCurrentFrame(frameIndex);
            if (imagesRef.current[frameIndex]?.complete) drawFrame(imagesRef.current[frameIndex]);
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [drawFrame]);

  useEffect(() => {
    if (imagesLoaded && imagesRef.current[currentFrame]) drawFrame(imagesRef.current[currentFrame]);
  }, [currentFrame, imagesLoaded, drawFrame]);

  useEffect(() => {
    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      if (imagesRef.current[frameRef.current]?.complete) drawFrame(imagesRef.current[frameRef.current]);
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [drawFrame]);

  // Close menu on scroll
  useEffect(() => {
    const onScroll = () => { if (menuOpen) setMenuOpen(false); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  const handleInput = (e) => setFormData(p => ({ ...p, [e.target.name]: e.target.value }));

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const loadPct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
  const textOpacity = Math.max(0, 1 - scrollProgress * 3);
  const scrollIndicatorOpacity = Math.max(0, 1 - scrollProgress * 5);

  const amenities = [
    { icon: "🏊", titulo: "Piscina Coberta", desc: "Raia de 25m com deck e solário" },
    { icon: "🎾", titulo: "Quadra de Tênis", desc: "Medidas oficiais 36×18m" },
    { icon: "🧘", titulo: "Pilates & Fitness", desc: "Equipamentos Technogym" },
    { icon: "♨️", titulo: "Spa Completo", desc: "Sauna seca, vapor e vitality pool" },
    { icon: "❄️", titulo: "Recovery Pool", desc: "Banheira de gelo exclusiva" },
    { icon: "💆", titulo: "Sala de Massagem", desc: "Beauty room integrado" },
    { icon: "🍽️", titulo: "Espaço Omakase", desc: "Gastronomia de alto nível" },
    { icon: "👶", titulo: "Área Kids", desc: "Brinquedoteca e playground" },
  ];

  const plantas = [
    { tipo: "TIPO", area: "293", vagas: "4 vagas", suites: "3 ou 4 suítes" },
    { tipo: "TIPO", area: "373", vagas: "4 vagas", suites: "3 ou 4 suítes" },
    { tipo: "DUPLEX", area: "488", vagas: "6 vagas", suites: "4 suítes" },
    { tipo: "DUPLEX", area: "620", vagas: "6 vagas", suites: "Premium" },
  ];

  const ficha = [
    ["Arquitetura", "PSA Arquitetos"],
    ["Interiores", "Roberto Migotto"],
    ["Paisagismo", "Orsini Paisagismo"],
    ["Incorporação", "Lindenberg"],
    ["Endereço", "Rua Inhambu, 375"],
    ["Bairro", "Moema · São Paulo"],
  ];

  const numeros = [
    ["60", "Unidades"],
    ["29", "Pavimentos"],
    ["3.400", "m² Terreno"],
    ["70", "Anos Lindenberg"],
  ];

  const distancias = [
    ["2", "Quadras do Ibirapuera"],
    ["2", "Quadras da Av. República do Líbano"],
    ["15min", "Da Av. Paulista"],
    ["5min", "Do Shopping Ibirapuera"],
  ];

  return (
    <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", background: DARK, color: CREAM, overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Montserrat:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: ${DARK}; -webkit-tap-highlight-color: transparent; }
        ::selection { background: ${GOLD}40; color: ${CREAM}; }

        /* ── TYPOGRAPHY ── */
        .mono { font-family: 'Montserrat', sans-serif; }
        .serif { font-family: 'Cormorant Garamond', serif; }
        .tag { font-family: 'Montserrat', sans-serif; font-size: 10px; letter-spacing: 4px; text-transform: uppercase; color: ${GOLD}; display: block; margin-bottom: 14px; }
        .sec-title { font-size: clamp(1.9rem, 5vw, 3.4rem); font-weight: 300; line-height: 1.12; color: ${CREAM}; }
        .sec-title em { font-style: italic; color: ${GOLD}; }

        /* ── GOLD LINES ── */
        .gold-line-h { height: 1px; background: linear-gradient(90deg, transparent, ${GOLD}, transparent); }
        .gold-line-v { width: 1px; background: ${GOLD}; }

        /* ── NAV ── */
        .nav-link { font-family: 'Montserrat', sans-serif; font-size: 11px; font-weight: 500; letter-spacing: 2.5px; text-transform: uppercase; color: ${CREAM}; cursor: pointer; opacity: 0.8; transition: opacity 0.3s, color 0.3s; }
        .nav-link:hover { opacity: 1; color: ${GOLD}; }

        /* ── BUTTONS ── */
        .btn { font-family: 'Montserrat', sans-serif; font-size: 10px; letter-spacing: 2.5px; text-transform: uppercase; border: 1px solid ${GOLD}; color: ${GOLD}; background: transparent; padding: 14px 32px; cursor: pointer; transition: background 0.3s, color 0.3s; display: inline-block; text-align: center; }
        .btn:hover, .btn:active { background: ${GOLD}; color: ${DARK}; }
        .btn-solid { background: ${GOLD}; color: ${DARK}; }
        .btn-solid:hover, .btn-solid:active { background: transparent; color: ${GOLD}; }
        .btn-full { width: 100%; padding: 17px 32px; }

        /* ── CARDS ── */
        .amenity-card { background: rgba(201,169,110,0.06); border: 1px solid rgba(201,169,110,0.14); padding: 28px 20px; transition: background 0.3s, border-color 0.3s, transform 0.3s; }
        .amenity-card:hover { background: rgba(201,169,110,0.11); border-color: rgba(201,169,110,0.32); transform: translateY(-3px); }
        .planta-card { border: 1px solid rgba(201,169,110,0.18); padding: 28px 22px; position: relative; overflow: hidden; transition: border-color 0.3s; cursor: pointer; }
        .planta-card::before { content:''; position:absolute; top:0; left:0; width:3px; height:0; background:${GOLD}; transition:height 0.4s; }
        .planta-card:hover::before, .planta-card.active::before { height:100%; }
        .planta-card.active { border-color: rgba(201,169,110,0.5); }
        .dist-card { padding: 28px 16px; border: 1px solid rgba(201,169,110,0.12); text-align: center; }

        /* ── FORM ── */
        .finput { width:100%; background:rgba(255,255,255,0.04); border:1px solid rgba(201,169,110,0.18); color:${CREAM}; padding:14px 16px; font-family:'Montserrat',sans-serif; font-size:13px; outline:none; transition:border-color 0.3s; border-radius:0; -webkit-appearance:none; }
        .finput:focus { border-color:${GOLD}; }
        .finput::placeholder { color:rgba(245,237,217,0.35); }
        .ftextarea { resize:vertical; min-height:110px; }

        /* ── MOBILE MENU ── */
        .mobile-menu { position:fixed; inset:0; background:rgba(18,8,4,0.97); z-index:998; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:40px; transform:translateY(-100%); transition:transform 0.4s cubic-bezier(0.4,0,0.2,1); pointer-events:none; }
        .mobile-menu.open { transform:translateY(0); pointer-events:auto; }
        .mobile-menu .nav-link { font-size:13px; letter-spacing:4px; }

        /* ── HAMBURGER ── */
        .ham { display:flex; flex-direction:column; gap:5px; cursor:pointer; padding:6px; }
        .ham span { display:block; width:22px; height:1px; background:${CREAM}; transition:transform 0.3s, opacity 0.3s; transform-origin:center; }
        .ham.open span:nth-child(1) { transform:translateY(6px) rotate(45deg); }
        .ham.open span:nth-child(2) { opacity:0; }
        .ham.open span:nth-child(3) { transform:translateY(-6px) rotate(-45deg); }

        /* ── SCROLL INDICATOR ── */
        @keyframes scrollPulse { 0%,100%{opacity:0.3;transform:scaleY(0.5)} 50%{opacity:1;transform:scaleY(1)} }
        .scroll-pulse { animation:scrollPulse 2s ease-in-out infinite; }

        /* ── WHATSAPP FLOAT ── */
        .wa-btn { position:fixed; bottom:24px; right:20px; z-index:900; width:52px; height:52px; border-radius:50%; background:#25D366; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 20px rgba(37,211,102,0.4); cursor:pointer; transition:transform 0.2s; text-decoration:none; }
        .wa-btn:hover { transform:scale(1.08); }
        .wa-btn svg { width:26px; height:26px; }

        /* ── SECTION PADDING ── */
        .sec { padding: clamp(60px,10vw,120px) clamp(20px,8vw,80px); }

        /* ── MOBILE FIXES ── */
        @media (max-width: 768px) {
          .hide-desk { display:none !important; }
          .grid-desk-2 { grid-template-columns:1fr !important; gap:40px !important; }
          .grid-desk-4 { grid-template-columns:repeat(2,1fr) !important; gap:12px !important; }
          .grid-desk-3 { grid-template-columns:1fr !important; gap:20px !important; }
          .text-center-mobile { text-align:center !important; }
          .gold-line-h-mobile { margin:0 auto; max-width:60px; }
        }
        @media (min-width: 769px) {
          .hide-mobile { display:none !important; }
        }

        /* ── HERO OVERLAY ── */
        .hero-text-container {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 0 clamp(20px, 8vw, 80px) clamp(60px, 8vh, 100px);
          pointer-events: none;
        }
        .hero-text-container > * {
          pointer-events: auto;
        }
        @media (min-width: 769px) {
          .hero-text-container {
            padding: 0 clamp(20px, 8vw, 80px) clamp(80px, 10vh, 120px);
          }
        }

        .hero-tag {
          font-family: 'Montserrat', sans-serif;
          font-size: 8px;
          letter-spacing: 4px;
          text-transform: uppercase;
          color: ${GOLD};
          margin-bottom: 12px;
          text-shadow: 0 2px 10px rgba(18, 8, 4, 0.6);
        }
        @media (min-width: 769px) {
          .hero-tag {
            font-size: 9px;
            letter-spacing: 5px;
            margin-bottom: 16px;
          }
        }

        .hero-line {
          width: 40px;
          height: 1px;
          background: linear-gradient(90deg, ${GOLD}, transparent);
          margin-bottom: 16px;
        }
        @media (min-width: 769px) {
          .hero-line {
            width: 50px;
            margin-bottom: 22px;
          }
        }

        .hero-title {
          font-size: clamp(2rem, 5vw, 3.5rem);
          font-weight: 300;
          line-height: 1.05;
          color: ${CREAM};
          margin-bottom: 6px;
          text-shadow: 0 2px 15px rgba(18, 8, 4, 0.7);
        }
        .hero-title em {
          font-style: italic;
          color: ${GOLD};
        }
        @media (min-width: 769px) {
          .hero-title {
            font-size: clamp(2.6rem, 9vw, 5.8rem);
          }
        }

        .hero-subtitle {
          font-family: 'Montserrat', sans-serif;
          font-size: 8px;
          letter-spacing: 3px;
          color: rgba(245, 237, 217, 0.8);
          margin-bottom: 24px;
          font-weight: 300;
          text-shadow: 0 2px 10px rgba(18, 8, 4, 0.6);
        }
        @media (min-width: 769px) {
          .hero-subtitle {
            font-size: 9px;
            letter-spacing: 4px;
            margin-bottom: 32px;
          }
        }

        /* ── FADE IN ── */
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        .fade-in { animation:fadeUp 0.9s ease forwards; }
      `}</style>

      {/* ── LOADING ── */}
      <div style={{
        position: "fixed",
        inset: 0,
        background: DARK,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
        opacity: imagesLoaded ? 0 : 1,
        pointerEvents: imagesLoaded ? "none" : "auto",
        transition: "opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1)"
      }}>
        <div style={{ textAlign: "center" }}>
          <div className="mono" style={{ fontSize: 9, letterSpacing: 5, color: GOLD, marginBottom: 20 }}>LINDENBERG MOEMA</div>
          <div className="serif" style={{ fontSize: "clamp(1.6rem,4vw,2.6rem)", fontWeight: 300, color: CREAM }}>
            Wellness <em style={{ fontStyle: "italic", color: GOLD }}>Design</em>
          </div>
        </div>
        <div style={{ width: "min(200px, 60vw)", margin: "0 auto" }}>
          <div style={{ height: 1, background: GOLD, width: `${loadPct}%`, transition: "width 0.3s", boxShadow: `0 0 8px ${GOLD}` }} />
          <div className="mono" style={{ fontSize: 10, letterSpacing: 3, color: `${GOLD}70`, marginTop: 12, textAlign: "center" }}>{loadPct}%</div>
        </div>
      </div>

      {/* ── NAV ── */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:1000, padding:`16px clamp(16px,5vw,48px)`, display:"flex", alignItems:"center", justifyContent:"space-between", background:"linear-gradient(180deg,rgba(18,8,4,0.88) 0%,transparent 100%)" }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <img src="/images/Si_mbolo.png" alt="3Quadras" style={{ height:32, width:32, objectFit:"contain" }} onError={e=>e.target.style.display="none"} />
          <div>
            <div className="mono" style={{ fontSize:10, letterSpacing:3, color:GOLD, fontWeight:600, lineHeight:1 }}>3QUADRAS</div>
            <div className="mono" style={{ fontSize:7, letterSpacing:2, color:`${CREAM}50`, fontWeight:300 }}>IMOBILIÁRIA</div>
          </div>
        </div>

        {/* Desktop links */}
        <div className="hide-mobile" style={{ display:"flex", gap:36 }}>
          {[["O Projeto","projeto"],["Lazer","lazer"],["Plantas","plantas"],["Contato","contato"],["Keldya","keldya"]].map(([l,id])=>(
            <span key={id} className="nav-link" onClick={()=>scrollTo(id)}>{l}</span>
          ))}
        </div>

        {/* Desktop CTA */}
        <button className="btn hide-mobile" style={{ fontSize:9, padding:"10px 22px" }} onClick={()=>scrollTo("contato")}>Saiba Mais</button>

        {/* Hamburger */}
        <div className={`ham hide-desk ${menuOpen?"open":""}`} onClick={()=>setMenuOpen(o=>!o)} aria-label="Menu">
          <span /><span /><span />
        </div>
      </nav>

      {/* ── MOBILE MENU ── */}
      <div className={`mobile-menu ${menuOpen?"open":""}`}>
        <div style={{ width:40, height:1, background:`linear-gradient(90deg,transparent,${GOLD},transparent)`, marginBottom:8 }} />
        {[["O Projeto","projeto"],["Lazer","lazer"],["Plantas","plantas"],["Localização","localizacao"],["Contato","contato"],["Keldya","keldya"]].map(([l,id])=>(
          <span key={id} className="nav-link" style={{ fontSize:14 }} onClick={()=>scrollTo(id)}>{l}</span>
        ))}
        <div style={{ width:40, height:1, background:`linear-gradient(90deg,transparent,${GOLD},transparent)`, marginTop:8 }} />
        <a href="https://wa.me/5511942130909" className="btn btn-solid" style={{ marginTop:8, fontSize:10, letterSpacing:2 }}>WhatsApp</a>
      </div>

      {/* ── FIXED BACKGROUND CANVAS ── */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
        {/* Gradient overlay */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(18,8,4,0.35) 0%,rgba(18,8,4,0.08) 45%,rgba(18,8,4,0.6) 100%)" }} />
      </div>

      {/* ── HERO ── */}
      <div ref={heroRef} style={{ position: "relative", height: "180vh", zIndex: 1 }}>
        <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", pointerEvents: "none" }}>
          {/* Hero text */}
          <div className="hero-text-container" style={{ opacity: textOpacity, transition: "opacity 0.1s" }}>
            <div style={{ maxWidth:560 }}>
              <div className="hero-tag">LANÇAMENTO · MOEMA · SÃO PAULO</div>
              <div className="hero-line" />
              <h1 className="serif hero-title">
                Lindenberg<br /><em style={{ fontStyle:"italic", color:GOLD }}>Moema</em>
              </h1>
              <p className="hero-subtitle">WELLNESS DESIGN · INHAMBU 375</p>
              <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
                <button className="btn btn-solid" onClick={()=>scrollTo("contato")}>Quero Conhecer</button>
                <button className="btn" onClick={()=>scrollTo("projeto")}>Ver o Projeto</button>
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="hide-desk" style={{ position:"absolute", bottom:32, left:"50%", transform:"translateX(-50%)", opacity:scrollIndicatorOpacity, transition:"opacity 0.2s", display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
            <span className="mono" style={{ fontSize:8, letterSpacing:3, color:GOLD }}>ROLE</span>
            <div className="gold-line-v scroll-pulse" style={{ height:48 }} />
          </div>

          {/* Frame counter */}
          <div className="hide-mobile mono" style={{ position:"absolute", bottom:28, right:40, fontSize:9, letterSpacing:2, color:`${GOLD}50` }}>
            {String(currentFrame+1).padStart(2,"0")} / {String(TOTAL_FRAMES).padStart(2,"0")}
          </div>
        </div>
      </div>

      {/* ── CONTENT WRAPPER ── */}
      <div style={{ position: "relative", zIndex: 2, background: DARK }}>
        {/* ── O PROJETO ── */}
        <section id="projeto" className="sec" style={{ background: DARK }}>
        <div style={{ maxWidth:1080, margin:"0 auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:60, alignItems:"center" }} className="grid-desk-2">

            {/* Texto */}
            <div className="text-center-mobile">
              <span className="tag">O Projeto</span>
              <h2 className="sec-title" style={{ marginBottom:24 }}>
                Onde o bem-estar<br />se torna <em>arquitetura</em>
              </h2>
              <div className="gold-line-h" style={{ width:60, marginBottom:28, marginLeft:0 }} />
              <p className="mono" style={{ fontSize:13, lineHeight:2, color:`${CREAM}75`, marginBottom:20, fontWeight:300 }}>
                Na Rua Inhambu, 375 — um dos endereços mais nobres de Moema — a Lindenberg apresenta um empreendimento de referência internacional, a duas quadras do Parque Ibirapuera.
              </p>
              <p className="mono" style={{ fontSize:13, lineHeight:2, color:`${CREAM}75`, marginBottom:36, fontWeight:300 }}>
                Arquitetura PSA Arquitetos · Interiores Roberto Migotto · Paisagismo Orsini. Terreno de 3.400 m², 60 unidades exclusivas, pé-direito de 3,18 m.
              </p>
              {/* Números */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:20 }}>
                {numeros.map(([n,l])=>(
                  <div key={l}>
                    <div className="serif" style={{ fontSize:"2.2rem", fontWeight:300, color:GOLD, lineHeight:1 }}>{n}</div>
                    <div className="mono" style={{ fontSize:9, letterSpacing:2, color:`${CREAM}50`, marginTop:5 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ficha */}
            <div style={{ border:`1px solid ${GOLD}25`, padding:"28px 24px", position:"relative" }}>
              <div style={{ position:"absolute", top:-1, left:24, right:24, height:1, background:`linear-gradient(90deg,transparent,${GOLD},transparent)` }} />
              {ficha.map(([k,v])=>(
                <div key={k} style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", padding:"13px 0", borderBottom:`1px solid ${GOLD}10` }}>
                  <span className="mono" style={{ fontSize:9, letterSpacing:2, color:`${CREAM}45`, textTransform:"uppercase" }}>{k}</span>
                  <span className="serif" style={{ fontSize:15, color:CREAM, fontWeight:300 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div style={{ padding:"0 clamp(20px,8vw,80px)" }}><div className="gold-line-h" style={{ opacity:0.35 }} /></div>

      {/* ── LAZER ── */}
      <section id="lazer" className="sec" style={{ background:DARK_MID }}>
        <div style={{ maxWidth:1080, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:56 }}>
            <span className="tag">Wellness Design</span>
            <h2 className="sec-title">Lazer de <em>referência internacional</em></h2>
            <div className="gold-line-h" style={{ marginTop:20, maxWidth:60, margin:"20px auto 0" }} />
          </div>

          {/* Grid amenities */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:1 }} className="grid-desk-4">
            {amenities.map(a=>(
              <div key={a.titulo} className="amenity-card">
                <div style={{ fontSize:isMobile?24:28, marginBottom:14 }}>{a.icon}</div>
                <div className="serif" style={{ fontSize:17, color:CREAM, marginBottom:7, fontWeight:400 }}>{a.titulo}</div>
                <div className="mono" style={{ fontSize:10, color:`${CREAM}55`, lineHeight:1.6, letterSpacing:0.3 }}>{a.desc}</div>
              </div>
            ))}
          </div>

          {/* Destaques */}
          <div style={{ marginTop:48, padding:"32px 24px", background:`rgba(201,169,110,0.05)`, border:`1px solid ${GOLD}15`, display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:24 }} className="grid-desk-3">
            {[
              ["Piscina Coberta","Raia 25m · Jardim tropical"],
              ["Quadra de Tênis","Medidas oficiais · Surface rápida"],
              ["Recovery Pool","Banheira de gelo · Longevidade"],
            ].map(([t,d])=>(
              <div key={t} style={{ textAlign:"center" }}>
                <div style={{ width:1, height:28, background:GOLD, margin:"0 auto 16px" }} />
                <div className="serif" style={{ fontSize:18, color:GOLD, marginBottom:7 }}>{t}</div>
                <div className="mono" style={{ fontSize:10, color:`${CREAM}55`, letterSpacing:0.5 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PLANTAS ── */}
      <section id="plantas" className="sec" style={{ background:DARK }}>
        <div style={{ maxWidth:1080, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:56 }}>
            <span className="tag">Plantas</span>
            <h2 className="sec-title">Espaços que <em>respiram</em></h2>
            <div className="gold-line-h" style={{ marginTop:20, maxWidth:60, margin:"20px auto 0" }} />
          </div>

          {/* Desktop: grid; Mobile: tabs */}
          <div className="hide-mobile" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16 }}>
            {plantas.map((p,i)=>(
              <div key={i} className="planta-card">
                <div className="mono" style={{ fontSize:8, letterSpacing:3, color:GOLD, marginBottom:18 }}>{p.tipo}</div>
                <div className="serif" style={{ fontSize:"3rem", fontWeight:300, color:CREAM, lineHeight:1 }}>{p.area}</div>
                <div className="mono" style={{ fontSize:11, color:GOLD, marginBottom:20, letterSpacing:1 }}>m²</div>
                <div style={{ height:1, background:`${GOLD}18`, marginBottom:20 }} />
                <div className="mono" style={{ fontSize:11, color:`${CREAM}65`, marginBottom:8 }}>📦 {p.vagas}</div>
                <div className="mono" style={{ fontSize:11, color:`${CREAM}65` }}>🛏 {p.suites}</div>
              </div>
            ))}
          </div>

          {/* Mobile: card tabs */}
          <div className="hide-desk">
            <div style={{ display:"flex", gap:8, marginBottom:20, overflowX:"auto", paddingBottom:4 }}>
              {plantas.map((p,i)=>(
                <button key={i} onClick={()=>setActivePlanta(i)} className="mono" style={{ flexShrink:0, padding:"8px 18px", border:`1px solid ${activePlanta===i?GOLD:`${GOLD}30`}`, background:activePlanta===i?`${GOLD}18`:"transparent", color:activePlanta===i?GOLD:`${CREAM}70`, fontSize:10, letterSpacing:2, cursor:"pointer", whiteSpace:"nowrap" }}>
                  {p.area} m²
                </button>
              ))}
            </div>
            {(() => {
              const p = plantas[activePlanta];
              return (
                <div className="planta-card active" style={{ padding:"32px 24px" }}>
                  <div className="mono" style={{ fontSize:8, letterSpacing:3, color:GOLD, marginBottom:20 }}>{p.tipo}</div>
                  <div className="serif" style={{ fontSize:"4rem", fontWeight:300, color:CREAM, lineHeight:1 }}>{p.area}</div>
                  <div className="mono" style={{ fontSize:14, color:GOLD, marginBottom:24, letterSpacing:1 }}>m²</div>
                  <div style={{ height:1, background:`${GOLD}18`, marginBottom:24 }} />
                  <div style={{ display:"flex", gap:32 }}>
                    <div>
                      <div className="mono" style={{ fontSize:8, letterSpacing:2, color:GOLD, marginBottom:6 }}>VAGAS</div>
                      <div className="serif" style={{ fontSize:18, color:CREAM }}>{p.vagas}</div>
                    </div>
                    <div>
                      <div className="mono" style={{ fontSize:8, letterSpacing:2, color:GOLD, marginBottom:6 }}>SUÍTES</div>
                      <div className="serif" style={{ fontSize:18, color:CREAM }}>{p.suites}</div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          <div style={{ marginTop:40, textAlign:"center" }}>
            <button className="btn" onClick={()=>scrollTo("contato")}>Solicitar Plantas Completas</button>
          </div>
        </div>
      </section>

      {/* ── LOCALIZAÇÃO ── */}
      <section id="localizacao" className="sec" style={{ background:DARK_MID }}>
        <div style={{ maxWidth:1080, margin:"0 auto", textAlign:"center" }}>
          <span className="tag">Localização</span>
          <h2 className="sec-title" style={{ marginBottom:14 }}>A distância de <em>um respiro</em></h2>
          <p className="mono" style={{ fontSize:12, color:`${CREAM}55`, marginBottom:48, lineHeight:1.9 }}>
            A duas quadras do Parque Ibirapuera<br />Entre Jardim Luzitânia e Vila Nova Conceição
          </p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:48 }} className="grid-desk-4">
            {distancias.map(([n,l])=>(
              <div key={l} className="dist-card">
                <div className="serif" style={{ fontSize:"2rem", fontWeight:300, color:GOLD }}>{n}</div>
                <div className="mono" style={{ fontSize:10, color:`${CREAM}45`, letterSpacing:0.5, marginTop:8, lineHeight:1.5 }}>{l}</div>
              </div>
            ))}
          </div>
          <div className="mono" style={{ fontSize:11, color:`${CREAM}40`, letterSpacing:1.5 }}>Rua Inhambu, 375 — Moema, São Paulo</div>
        </div>
      </section>

      {/* ── CONTATO ── */}
      <section id="contato" className="sec" style={{ background:DARK }}>
        <div style={{ maxWidth:860, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:56 }}>
            <span className="tag">Contato</span>
            <h2 className="sec-title">Agende sua <em>visita</em></h2>
            <div className="gold-line-h" style={{ maxWidth:60, margin:"20px auto 0" }} />
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:isMobile?40:60, alignItems:"start" }} className="grid-desk-2">

            {/* Info 3Quadras */}
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
                <img src="/images/Si_mbolo.png" alt="3Quadras" style={{ height:44, width:44, objectFit:"contain" }} onError={e=>e.target.style.display="none"} />
                <div>
                  <div className="mono" style={{ fontSize:12, letterSpacing:2, color:GOLD, fontWeight:600 }}>3QUADRAS</div>
                  <div className="mono" style={{ fontSize:9, color:`${CREAM}45`, letterSpacing:1 }}>IMOBILIÁRIA</div>
                </div>
              </div>
              <p className="mono" style={{ fontSize:13, lineHeight:1.9, color:`${CREAM}65`, marginBottom:32, fontWeight:300 }}>
                Especialistas nos melhores lançamentos de Moema e Jardins. Nossa equipe está pronta para apresentar o Lindenberg Moema com exclusividade.
              </p>
              <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
                {[
                  ["📞","Telefone","(11) 94213-0909","tel:+5511942130909"],
                  ["💬","WhatsApp","(11) 94213-0909","https://wa.me/5511942130909"],
                  ["📍","Endereço","Alameda Jauaperi, 417\nMoema · São Paulo · SP · 04523-011",null],
                ].map(([icon,label,val,href])=>(
                  <div key={label} style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
                    <span style={{ fontSize:15, marginTop:2 }}>{icon}</span>
                    <div>
                      <div className="mono" style={{ fontSize:8, letterSpacing:2, color:GOLD, marginBottom:4 }}>{label}</div>
                      {href
                        ? <a href={href} className="mono" style={{ fontSize:13, color:CREAM, lineHeight:1.6, textDecoration:"none" }}>{val}</a>
                        : <div className="mono" style={{ fontSize:13, color:CREAM, lineHeight:1.7, whiteSpace:"pre-line" }}>{val}</div>
                      }
                    </div>
                  </div>
                ))}
              </div>

              {/* WhatsApp CTA mobile */}
              <a href="https://wa.me/5511942130909" className="btn btn-solid hide-desk" style={{ marginTop:32, display:"flex", alignItems:"center", justifyContent:"center", gap:10, padding:"16px 24px", textDecoration:"none", fontSize:10, letterSpacing:2 }}>
                <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.554 4.122 1.523 5.855L0 24l6.293-1.493A11.953 11.953 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.887 0-3.66-.487-5.2-1.34l-.372-.22-3.865.917.975-3.763-.243-.386A9.937 9.937 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
                Falar no WhatsApp
              </a>
            </div>

            {/* Formulário */}
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <input className="finput" name="nome" placeholder="Seu nome completo" value={formData.nome} onChange={handleInput} />
              <input className="finput" name="telefone" placeholder="Telefone / WhatsApp" value={formData.telefone} onChange={handleInput} />
              <input className="finput" name="email" placeholder="E-mail" value={formData.email} onChange={handleInput} />
              <textarea className="finput ftextarea" name="mensagem" placeholder="Como podemos ajudar?" value={formData.mensagem} onChange={handleInput} />
              <button className="btn btn-solid btn-full" onClick={()=>alert("Mensagem enviada! Em breve entraremos em contato.")}>
                Enviar Mensagem
              </button>
              <p className="mono" style={{ fontSize:9, color:`${CREAM}35`, textAlign:"center", letterSpacing:0.8, lineHeight:1.6 }}>
                Seus dados estão seguros. Não compartilhamos informações.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── KELDYA ── */}
      <section id="keldya" className="sec" style={{ background: DARK_MID }}>
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          {/* Section Header */}
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <span className="tag">Diretoria</span>
            <h2 className="sec-title">A Força por Trás do Seu <em>Próximo Lar</em></h2>
            <div className="gold-line-h" style={{ marginTop: 20, maxWidth: 60, margin: "20px auto 0" }} />
          </div>

          {/* Grid: Photo & Biography */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 60, alignItems: "center", marginBottom: 56 }} className="grid-desk-2">
            {/* Left: Image Container with Gold Accent Border */}
            <div style={{ position: "relative", padding: "12px", border: `1px solid ${GOLD}25` }}>
              <div style={{ position: "absolute", top: -1, left: 16, right: 16, height: 1, background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />
              <div style={{ position: "absolute", bottom: -1, left: 16, right: 16, height: 1, background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />
              <img 
                src="/images/keldya.png" 
                alt="Keldya - Diretora 3Quadras" 
                style={{ width: "100%", height: "auto", display: "block", filter: "contrast(1.05) brightness(0.95)" }} 
              />
            </div>

            {/* Right: Biography */}
            <div className="text-center-mobile">
              <span className="tag" style={{ color: CREAM, opacity: 0.6 }}>Conheça Keldya</span>
              <h3 className="serif" style={{ fontSize: "2.2rem", fontWeight: 300, color: GOLD, marginBottom: 20 }}>
                A mente estratégica e o coração pulsante da 3Quadras
              </h3>
              <p className="mono" style={{ fontSize: 13, lineHeight: 2, color: `${CREAM}80`, marginBottom: 16, fontWeight: 300 }}>
                O mercado imobiliário não é feito apenas de tijolos, contratos e metros quadrados. Ele é feito de sonhos, recomeços e conquistas. Ninguém entende isso tão bem quanto Keldya, a mente estratégica e o coração pulsante por trás da 3Quadras.
              </p>
              
              <h4 className="serif" style={{ fontSize: "1.4rem", fontWeight: 300, color: CREAM, marginTop: 24, marginBottom: 12 }}>
                A Trajetória de uma Líder
              </h4>
              <p className="mono" style={{ fontSize: 13, lineHeight: 2, color: `${CREAM}75`, marginBottom: 16, fontWeight: 300 }}>
                A história de Keldya no setor imobiliário não começou por acaso. Foi desenhada com muita dedicação, olhar clínico para as tendências de mercado e, acima de tudo, uma paixão genuína por conectar pessoas aos seus lugares ideais.
              </p>
              <p className="mono" style={{ fontSize: 13, lineHeight: 2, color: `${CREAM}75`, fontWeight: 300 }}>
                Como corretora, ela aprendeu a ouvir o que não é dito: o desejo de uma família por mais espaço, a busca de um jovem empreendedor pela localização perfeita ou a necessidade de um investidor por segurança e rentabilidade. Essa sensibilidade a transformou em uma profissional de destaque.
              </p>
            </div>
          </div>

          {/* Quote Banner */}
          <div style={{ background: `rgba(201,169,110,0.04)`, border: `1px solid ${GOLD}20`, padding: "40px 32px", textAlign: "center", marginBottom: 56 }}>
            <p className="serif" style={{ fontSize: "clamp(1.4rem, 3vw, 1.9rem)", fontStyle: "italic", color: CREAM, lineHeight: 1.5, marginBottom: 16 }}>
              "A 3Quadras não vende apenas imóveis. Nós encurtamos a distância entre onde você está hoje e onde você quer construir o seu futuro."
            </p>
            <div className="mono" style={{ fontSize: 10, letterSpacing: 2, color: GOLD, fontWeight: 600 }}>— KELDYA</div>
          </div>

          {/* Subsection: Nascimento & Pillars */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start", marginBottom: 56 }} className="grid-desk-2">
            <div>
              <h4 className="serif" style={{ fontSize: "1.8rem", fontWeight: 300, color: GOLD, marginBottom: 16 }}>
                O Nascimento da 3Quadras
              </h4>
              <p className="mono" style={{ fontSize: 13, lineHeight: 2, color: `${CREAM}75`, fontWeight: 300 }}>
                Foi essa mesma visão que a levou a dar um passo adiante e assumir a diretoria da 3Quadras. Sob a liderança de Keldya, a imobiliária nasceu com um propósito claro: descomplicar o mercado imobiliário e torná-lo mais humano, ágil e transparente.
              </p>
            </div>
            <div>
              <h4 className="serif" style={{ fontSize: "1.8rem", fontWeight: 300, color: GOLD, marginBottom: 16 }}>
                Muito Mais que uma Diretora
              </h4>
              <p className="mono" style={{ fontSize: 13, lineHeight: 2, color: `${CREAM}75`, fontWeight: 300 }}>
                Hoje, Keldya lidera uma equipe de corretores de alta performance, inspirando-os diariamente a entregar excelência. Para ela, o maior indicador de sucesso não são os números de vendas no fim do mês, mas sim o brilho nos olhos de cada cliente ao receber as chaves na mão.
              </p>
            </div>
          </div>

          {/* Pillars Title */}
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <h4 className="serif" style={{ fontSize: "2rem", fontWeight: 300, color: CREAM }}>
              Os Pilares de Gestão da Keldya
            </h4>
            <p className="mono" style={{ fontSize: 10, letterSpacing: 2, color: GOLD, marginTop: 8 }}>MOLDANDO A EXPERIÊNCIA DA 3QUADRAS</p>
          </div>

          {/* Pillars Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, marginBottom: 56 }} className="grid-desk-3">
            {[
              { icon: "✨", titulo: "Atendimento Sob Medida", desc: "Cada cliente é único. A equipe é treinada para entender as dores e os desejos de quem compra, vende ou aluga." },
              { icon: "⚡", titulo: "Inovação e Agilidade", desc: "Processos modernos que evitam burocracias desnecessárias, garantindo segurança jurídica com rapidez." },
              { icon: "📍", titulo: "Presença Local e Conectada", desc: "O nome 3Quadras reflete essa proximidade — a certeza de estar sempre perto, conhecendo cada bairro e oportunidade como a palma da mão." }
            ].map((p, i) => (
              <div key={i} className="amenity-card" style={{ padding: "32px 24px", height: "100%" }}>
                <div style={{ fontSize: 28, marginBottom: 14 }}>{p.icon}</div>
                <div className="serif" style={{ fontSize: 18, color: GOLD, marginBottom: 10, fontWeight: 400 }}>{p.titulo}</div>
                <div className="mono" style={{ fontSize: 11, color: `${CREAM}65`, lineHeight: 1.8, letterSpacing: 0.3, fontWeight: 300 }}>{p.desc}</div>
              </div>
            ))}
          </div>

          {/* Contact Call to Action */}
          <div style={{ textAlign: "center" }}>
            <p className="mono" style={{ fontSize: 12, color: `${CREAM}50`, marginBottom: 24, fontWeight: 300 }}>
              Keldya e o time da 3Quadras estão prontos para te guiar nessa jornada.
            </p>
            <button className="btn btn-solid" onClick={() => scrollTo("contato")}>
              Falar com Keldya e Equipe
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding:`40px clamp(20px,8vw,80px) 28px`, background:"#0D0700", borderTop:`1px solid ${GOLD}12` }}>
        <div style={{ maxWidth:1080, margin:"0 auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:20, marginBottom:32 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <img src="/images/Si_mbolo.png" alt="3Quadras" style={{ height:28, objectFit:"contain" }} onError={e=>e.target.style.display="none"} />
              <div>
                <div className="mono" style={{ fontSize:10, letterSpacing:3, color:GOLD }}>3QUADRAS IMOBILIÁRIA</div>
                <div className="mono" style={{ fontSize:8, letterSpacing:2, color:`${CREAM}35` }}>MOEMA · JARDINS · SÃO PAULO</div>
              </div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div className="serif" style={{ fontSize:20, fontWeight:300, color:CREAM }}>Lindenberg <em style={{ fontStyle:"italic", color:GOLD }}>Moema</em></div>
              <div className="mono" style={{ fontSize:8, letterSpacing:3, color:`${CREAM}35` }}>WELLNESS DESIGN · INHAMBU 375</div>
            </div>
          </div>
          <div className="gold-line-h" style={{ marginBottom:20, opacity:0.25 }} />
          <div style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
            <p className="mono" style={{ fontSize:9, color:`${CREAM}28`, lineHeight:1.8, maxWidth:560 }}>
              As perspectivas e plantas são ilustrativas, sujeitas a alterações. Imagens meramente ilustrativas. Consulte o Memorial Descritivo. CRECI-SP. Intermediação: 3Quadras Imobiliária.
            </p>
            <p className="mono" style={{ fontSize:9, color:`${CREAM}28` }}>© {new Date().getFullYear()} 3Quadras</p>
          </div>
        </div>
      </footer>
      </div>

      {/* ── WHATSAPP FLOAT (mobile) ── */}
      <a href="https://wa.me/5511942130909" className="wa-btn hide-desk" aria-label="WhatsApp" target="_blank" rel="noreferrer">
        <svg viewBox="0 0 24 24" fill="white">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.554 4.122 1.523 5.855L0 24l6.293-1.493A11.953 11.953 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.887 0-3.66-.487-5.2-1.34l-.372-.22-3.865.917.975-3.763-.243-.386A9.937 9.937 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
        </svg>
      </a>
    </div>
  );
}
