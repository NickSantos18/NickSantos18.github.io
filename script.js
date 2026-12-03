/* =========================================================
   Portfólio · Nicolas Fernandes Santos
   ========================================================= */
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const temGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
const animar = temGsap && !reduzir;
const mouseFino = matchMedia("(pointer: fine)").matches;

if (animar) {
  document.body.classList.replace("sem-js", "com-js");
  gsap.registerPlugin(ScrollTrigger);
}

/* ---------- Utilitários ---------- */
function el(tag, props = {}, ...filhos) {
  const n = document.createElement(tag);
  Object.assign(n, props);
  filhos.forEach(f => n.append(f));
  return n;
}

// Divide um título em letras (ou numa linha inteira, para textos em degradê)
function dividir(alvo) {
  if (alvo.dataset.split === "linha") {
    const interno = el("span", { className: "letra" });
    interno.append(...alvo.childNodes);
    alvo.append(interno);
    return [interno];
  }
  const texto = alvo.textContent;
  alvo.textContent = "";
  alvo.setAttribute("aria-label", texto);
  const letras = [];
  texto.split(" ").forEach((p, i, arr) => {
    const palavra = el("span", { className: "palavra" });
    palavra.setAttribute("aria-hidden", "true");
    [...p].forEach(c => {
      const l = el("span", { className: "letra", textContent: c });
      palavra.append(l);
      letras.push(l);
    });
    alvo.append(palavra);
    if (i < arr.length - 1) alvo.append(" ");
  });
  return letras;
}

// Efeito de "decodificar" texto, combinando com o tema de segurança
function embaralhar(alvo, duracao = 900) {
  const final = alvo.dataset.final || alvo.textContent;
  alvo.dataset.final = final;
  if (!alvo.getAttribute("aria-label")) alvo.setAttribute("aria-label", final);
  const simbolos = "!<>-_\\/[]{}=+*^?#01ABCDEF";
  const inicio = performance.now();
  (function quadro(agora) {
    const p = Math.min(1, (agora - inicio) / duracao);
    const prontas = Math.floor(p * final.length);
    let saida = final.slice(0, prontas);
    for (let i = prontas; i < final.length; i++) {
      saida += final[i] === " " ? " " : simbolos[(Math.random() * simbolos.length) | 0];
    }
    alvo.textContent = saida;
    if (p < 1) requestAnimationFrame(quadro);
    else alvo.textContent = final;
  })(inicio);
}

/* =========================================================
   Ondas do hero (canvas)
   ========================================================= */
(function ondas() {
  const canvas = document.querySelector(".hero-ondas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, dpr, t = 0, rodando = true;
  const mouse = { x: 0.5, y: 0.5, ax: 0.5, ay: 0.5 };
  const cores = [[63, 208, 224], [167, 139, 250], [240, 98, 192]];
  const mistura = f => {
    const i = Math.min(1, Math.floor(f * 2)), k = f * 2 - i, a = cores[i], b = cores[i + 1];
    return a.map((v, j) => Math.round(v + (b[j] - v) * k));
  };
  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function desenhar() {
    ctx.clearRect(0, 0, w, h);
    mouse.ax += (mouse.x - mouse.ax) * 0.05;
    mouse.ay += (mouse.y - mouse.ay) * 0.05;
    const linhas = w < 700 ? 18 : 30;
    for (let i = 0; i < linhas; i++) {
      const f = i / (linhas - 1);
      const [r, g, b] = mistura(f);
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${r},${g},${b},${0.10 + 0.35 * Math.sin(f * Math.PI)})`;
      ctx.lineWidth = 1.2;
      const base = h * (0.28 + f * 0.5), amp = 30 + 90 * mouse.ay;
      for (let x = 0; x <= w; x += 8) {
        const n = x / w;
        const perto = Math.exp(-Math.pow((n - mouse.ax) * 3, 2));
        const y = base
          + Math.sin(n * 6 + t * 0.9 + f * 2.2) * amp * 0.35
          + Math.sin(n * 13 - t * 0.6 + f * 5) * 12
          - perto * (70 + 60 * f) * Math.sin(t * 0.8 + f * 3);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  function quadro() {
    if (!rodando) return;
    t += 0.012;
    desenhar();
    requestAnimationFrame(quadro);
  }
  medir();
  addEventListener("resize", medir);
  if (reduzir) { desenhar(); return; }
  addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; });
  new IntersectionObserver(([e]) => {
    const antes = rodando;
    rodando = e.isIntersecting;
    if (rodando && !antes) quadro();
  }).observe(canvas);
  quadro();
})();

/* =========================================================
   Animações
   ========================================================= */
let lenis = null;

if (animar) {
  /* ---------- Rolagem suave ---------- */
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);

  /* ---------- Abertura ---------- */
  const abertura = document.querySelector(".abertura");
  const contador = document.getElementById("abertura-contador");
  const linhasNome = [...document.querySelectorAll(".hero-nome [data-split]")].map(dividir);
  const obj = { n: 0 };

  const intro = gsap.timeline({ onComplete: () => lenis && lenis.start() });
  intro
    .from(".abertura-nome", { y: 30, opacity: 0, duration: 0.6, ease: "power3.out" }, 0)
    .to(obj, { n: 100, duration: 1.2, ease: "power2.inOut", onUpdate: () => (contador.textContent = Math.round(obj.n)) }, 0)
    .to(".abertura-barra span", { scaleX: 1, duration: 1.2, ease: "power2.inOut" }, 0)
    .to(abertura, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "power4.inOut" })
    .set(abertura, { display: "none" });
  linhasNome.forEach((letras, i) => {
    intro.from(letras, { yPercent: 120, rotate: 8, duration: 1.1, ease: "power4.out", stagger: 0.035 }, 1.6 + i * 0.12);
  });
  intro
    .call(() => embaralhar(document.querySelector(".hero-status .embaralhar"), 1100), null, 2.0)
    .from(".hero-status", { opacity: 0, duration: 0.4 }, 2.0)
    .from(".hero-intro, .hero-acoes > *", { y: 30, opacity: 0, filter: "blur(8px)", duration: 0.9, ease: "power3.out", stagger: 0.08 }, 2.2)
    .from(".hero-foto", { scale: 0, rotate: -120, duration: 1.3, ease: "back.out(1.5)" }, 2.0)
    .from(".topo", { y: -40, opacity: 0, duration: 0.7, ease: "power3.out" }, 2.3)
    .from(".hero-rolar", { opacity: 0, y: 20, duration: 0.6 }, 2.8);
  // Se o navegador atrasar a animação (aba em segundo plano), não prende ninguém na abertura
  setTimeout(() => { if (intro.progress() < 1) intro.progress(1); }, 5000);

  /* ---------- Links internos com rolagem suave ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a =>
    a.addEventListener("click", e => {
      const alvo = document.querySelector(a.getAttribute("href"));
      if (!alvo || !lenis) return;
      e.preventDefault();
      lenis.scrollTo(alvo, { offset: -60, duration: 1.6 });
    })
  );

  /* ---------- Barra de progresso ---------- */
  gsap.to(".progresso-pagina span", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  /* ---------- Hero: nome reage ao mouse e se abre ao rolar ---------- */
  if (mouseFino) {
    const todas = linhasNome.flat().filter(l => !l.closest('[data-split="linha"]'));
    let px = -9999, py = -9999, pendente = false;
    const hero = document.querySelector(".hero");
    const atualizarPeso = () => {
      pendente = false;
      todas.forEach(l => {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
        const f = Math.max(0, 1 - d / 260);
        const base = l.closest(".contorno") ? 75 : 100;
        l.style.fontVariationSettings = `"wght" ${Math.round(800 - 420 * f)}, "wdth" ${Math.round(base - (base - 75) * f)}`;
        l.style.color = f > 0.55 ? "var(--ciano)" : "";
      });
    };
    hero.addEventListener("pointermove", e => {
      px = e.clientX; py = e.clientY;
      if (!pendente) { pendente = true; requestAnimationFrame(atualizarPeso); }
    });
    hero.addEventListener("pointerleave", () => { px = py = -9999; requestAnimationFrame(atualizarPeso); });

    // Foto inclina seguindo o mouse
    const foto = document.querySelector(".hero-foto");
    gsap.set(foto, { transformPerspective: 600 });
    const rx = gsap.quickTo(foto, "rotationX", { duration: 0.6, ease: "power3" });
    const ry = gsap.quickTo(foto, "rotationY", { duration: 0.6, ease: "power3" });
    hero.addEventListener("pointermove", e => {
      ry((e.clientX / innerWidth - 0.5) * 30);
      rx((e.clientY / innerHeight - 0.5) * -30);
    });
  }
  gsap.to(".hero-foto img", { y: -10, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });

  const rolHero = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".linha-nome:nth-child(1)", { xPercent: -14, ease: "none", scrollTrigger: rolHero });
  gsap.to(".linha-nome:nth-child(2)", { xPercent: 12, ease: "none", scrollTrigger: rolHero });
  gsap.to(".linha-nome:nth-child(3)", { xPercent: -8, ease: "none", scrollTrigger: rolHero });
  gsap.to(".hero-foto", { y: 160, rotate: 90, scale: 0.7, ease: "none", scrollTrigger: rolHero });
  gsap.to(".hero-rodape", { y: -60, opacity: 0, ease: "none", scrollTrigger: { ...rolHero, end: "60% top" } });
  gsap.to(".hero-ondas", { opacity: 0.15, ease: "none", scrollTrigger: { trigger: ".hero", start: "center top", end: "bottom top", scrub: true } });

  /* ---------- Faixa: velocidade e direção seguem a rolagem ---------- */
  const faixa = document.querySelector(".faixa-trilho");
  let xFaixa = 0, direcao = 1, impulso = 0;
  const inclinaveis = gsap.utils.toArray(".galeria-spectra, .reels, .menores-grade, .stack-lista");
  const inclinar = gsap.quickTo(inclinaveis, "skewY", { duration: 0.6, ease: "power3" });
  function aoRolar(vel) {
    if (vel) direcao = vel > 0 ? 1 : -1;
    impulso = Math.min(12, Math.abs(vel) / (lenis ? 6 : 250));
    inclinar(gsap.utils.clamp(-3.5, 3.5, vel / (lenis ? -25 : -900)));
  }
  if (lenis) lenis.on("scroll", ({ velocity }) => aoRolar(velocity));
  else ScrollTrigger.create({ start: 0, end: "max", onUpdate: s => aoRolar(s.getVelocity()) });
  gsap.ticker.add(() => {
    const meio = faixa.scrollWidth / 2;
    xFaixa -= (1 + impulso) * direcao * 0.8;
    impulso *= 0.94;
    if (xFaixa <= -meio) xFaixa += meio;
    if (xFaixa > 0) xFaixa -= meio;
    gsap.set(faixa, { x: xFaixa, skewX: -impulso * direcao * 0.8 });
  });

  /* ---------- Topo esconde ao descer e volta ao subir ---------- */
  ScrollTrigger.create({
    start: 300, end: "max",
    onUpdate: s => gsap.to(".topo", { yPercent: s.direction === 1 ? -110 : 0, duration: 0.35, ease: "power2.out", overwrite: true }),
    onLeaveBack: () => gsap.to(".topo", { yPercent: 0, duration: 0.3, overwrite: true }),
  });

  /* ---------- Números contando, com barra ---------- */
  document.querySelectorAll(".numero").forEach((caixa, i) => {
    const n = caixa.querySelector("[data-contar]");
    const fim = +n.dataset.contar, o = { v: 0 };
    const tl = gsap.timeline({ scrollTrigger: { trigger: caixa, start: "top 88%" } });
    tl.from(caixa.querySelector(".barra"), { scaleX: 0, duration: 1.2, ease: "power3.inOut" }, i * 0.1)
      .from(n, { y: 60, opacity: 0, duration: 0.8, ease: "power3.out" }, i * 0.1 + 0.1)
      .to(o, { v: fim, duration: 1.6, ease: "power2.out", onUpdate: () => (n.textContent = Math.round(o.v)) }, "<")
      .from(caixa.querySelector("span"), { opacity: 0, y: 14, duration: 0.6 }, "<0.3");
  });

  /* ---------- Títulos letra por letra ---------- */
  document.querySelectorAll("main > section:not(.hero) [data-split]").forEach(t => {
    const letras = dividir(t);
    gsap.from(letras, {
      yPercent: 110, rotationX: -80, opacity: 0, transformOrigin: "50% 100%",
      duration: 1, ease: "power4.out", stagger: 0.035,
      scrollTrigger: { trigger: t, start: "top 85%" },
    });
  });
  // "Spectra" se estica ao rolar
  gsap.fromTo(".spectra-cabeca .titulo-gigante .letra",
    { letterSpacing: "0.12em", fontVariationSettings: '"wdth" 75' },
    { letterSpacing: "-0.05em", fontVariationSettings: '"wdth" 100', ease: "none",
      scrollTrigger: { trigger: ".spectra-cabeca", start: "top 90%", end: "top 20%", scrub: true } });

  /* ---------- Textos que se decodificam ---------- */
  document.querySelectorAll(".rotulo.embaralhar, .menor-tipo, .linha-tempo time, .cartao-fim .cartao-selo").forEach(t =>
    ScrollTrigger.create({ trigger: t, start: "top 90%", onEnter: () => { if (!t.dataset.final) embaralhar(t); } })
  );

  /* ---------- Entradas com desfoque ---------- */
  gsap.utils.toArray(".spectra-lema, .spectra-texto, .spectra-cabeca .hero-acoes, .spectra-cabeca .nota, .videos-cabeca, .stack > .subtitulo, .analisador-texto, .titulo-grande, .titulo-medio, .contato > p, .recentes > .subtitulo")
    .forEach(e => gsap.from(e, {
      y: 60, opacity: 0, filter: "blur(10px)", duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: e, start: "top 88%" },
    }));

  /* ---------- Janela do navegador ---------- */
  gsap.fromTo(".navegador",
    { scale: 0.78, rotationX: 22, opacity: 0.3, transformPerspective: 1400 },
    { scale: 1, rotationX: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: ".navegador", start: "top 95%", end: "top 20%", scrub: 0.6 } });

  /* ---------- Scanner do Spectra ---------- */
  function montarScanner(comPin) {
    const etapas = gsap.utils.toArray(".scanner-etapas li");
    const sinais = gsap.utils.toArray(".scanner-sinais li");
    const num = document.querySelector(".scanner-num");
    const arco = document.querySelector(".scanner-nota .arco");
    const o = { v: 0 };
    const placar = () => { num.textContent = Math.round(o.v); arco.style.strokeDashoffset = 100 - o.v; };
    gsap.set(sinais, { opacity: 0, x: 50 });
    gsap.set(".scanner-veredito", { opacity: 0, scale: 0.8 });
    gsap.set(etapas, { opacity: 0.35 });
    gsap.set(".scanner-texto", { clipPath: "inset(0 100% 0 0)" });
    placar();

    const tl = gsap.timeline({
      scrollTrigger: comPin
        ? { trigger: ".scanner-pin", pin: true, start: "top top", end: "+=2800", scrub: 0.8, anticipatePin: 1 }
        : { trigger: ".scanner-tela", start: "top 75%" },
    });
    tl.from(".scanner-tela", { y: 60, opacity: 0, rotationY: -12, transformPerspective: 1200, duration: 0.8, ease: "power3.out" })
      .to(".scanner-texto", { clipPath: "inset(0 0% 0 0)", duration: 1.4, ease: "steps(46)" });
    const notas = [35, 50, 50, 85, 100];
    etapas.forEach((etapa, i) => {
      tl.to(etapa, { opacity: 1, backgroundColor: "rgba(63, 208, 224, .08)", borderColor: "rgba(63, 208, 224, .4)", duration: 0.3 })
        .to(etapa.querySelector("span"), { backgroundColor: "#a78bfa", color: "#1a1233", duration: 0.3 }, "<")
        .fromTo(".scanner-feixe", { top: -90, opacity: 1 }, { top: "100%", duration: 0.9, ease: "none" }, "<")
        .to(sinais[i], { opacity: 1, x: 0, duration: 0.45, ease: "back.out(1.6)" }, "-=0.45")
        .to(o, { v: notas[i], duration: 0.6, ease: "power2.out", onUpdate: placar }, "<")
        .to(etapa, { backgroundColor: "rgba(63, 208, 224, 0)", borderColor: "rgba(63, 208, 224, 0)", duration: 0.25 }, "+=0.25");
    });
    tl.set(".scanner-feixe", { opacity: 0 })
      .to(".scanner-veredito", { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(2.2)" })
      .to(".scanner-tela", { boxShadow: "0 50px 140px -40px rgba(255, 107, 122, .75)", duration: 0.6 }, "<")
      .fromTo(".scanner-nota", { scale: 1 }, { scale: 1.08, duration: 0.25, yoyo: true, repeat: 1 }, "<");
    if (!comPin) tl.timeScale(1.6);
  }

  /* ---------- Galeria de prints ---------- */
  gsap.utils.toArray(".galeria-spectra .print").forEach(p => {
    gsap.from(p, {
      clipPath: "inset(40% 40% 40% 40% round 14px)", opacity: 0, duration: 1.3, ease: "power4.out",
      scrollTrigger: { trigger: p, start: "top 90%" },
    });
    gsap.fromTo(p.querySelector("img"), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- Analisador: digita um exemplo sozinho ---------- */
  gsap.from(".analisador", { y: 80, opacity: 0, scale: 0.95, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: ".analisador", start: "top 85%" } });
  ScrollTrigger.create({
    trigger: ".analisador", start: "top 60%",
    onEnter: () => {
      const campo = document.getElementById("campo-link");
      if (campo.value || campo.dataset.digitado) return;
      campo.dataset.digitado = "1";
      const exemplo = "nubank-desbloqueio-pix.top/conta";
      let i = 0;
      const digitar = setInterval(() => {
        if (document.activeElement === campo) return clearInterval(digitar);
        campo.value = exemplo.slice(0, ++i);
        if (i >= exemplo.length) {
          clearInterval(digitar);
          setTimeout(() => mostrar(analisar(campo.value)), 350);
        }
      }, 55);
    },
  });

  /* ---------- Vídeos ---------- */
  gsap.from(".video-apresentacao", {
    clipPath: "inset(0 50% 0 50% round 18px)", duration: 1.4, ease: "power4.inOut",
    scrollTrigger: { trigger: ".videos-grade", start: "top 80%" },
  });
  gsap.from(".celular", {
    y: 160, rotate: i => [-18, 0, 18][i], x: i => [140, 0, -140][i], opacity: 0,
    duration: 1.3, ease: "back.out(1.3)", stagger: 0.12,
    scrollTrigger: { trigger: ".reels", start: "top 85%" },
  });

  /* ---------- Listas em cascata ---------- */
  gsap.from(".stack-lista li", { y: 40, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: ".stack-lista", start: "top 88%" } });
  gsap.from(".menor", {
    y: 80, rotationX: -30, opacity: 0, transformPerspective: 900, transformOrigin: "50% 0%",
    duration: 1, ease: "power3.out", stagger: 0.08,
    scrollTrigger: { trigger: ".menores-grade", start: "top 85%" },
  });

  /* ---------- Scanner e projetos (rolagem horizontal no computador) ---------- */
  ScrollTrigger.matchMedia({
    "(min-width: 901px)": () => {
      montarScanner(true);
      const trilho = document.querySelector(".trilho");
      const distancia = () => trilho.scrollWidth - innerWidth;
      const rolagem = { trigger: ".projetos-pin", start: "top top", end: () => "+=" + distancia(), invalidateOnRefresh: true };
      const tween = gsap.to(trilho, {
        x: () => -distancia(), ease: "none",
        scrollTrigger: { ...rolagem, pin: true, scrub: 0.8, anticipatePin: 1 },
      });
      gsap.to(".trilho-barra span", { scaleX: 1, ease: "none", scrollTrigger: { ...rolagem, scrub: true } });
      gsap.utils.toArray(".cartao").forEach(c => {
        gsap.from(c, { rotationY: -28, opacity: 0.25, scale: 0.88, transformPerspective: 1200, ease: "none",
          scrollTrigger: { trigger: c, containerAnimation: tween, start: "left right", end: "left 55%", scrub: true } });
        const principal = c.querySelector(".cartao-midia > .print:first-child img");
        if (principal) gsap.fromTo(principal, { xPercent: -6, scale: 1.18 }, { xPercent: 6, scale: 1.18, ease: "none",
          scrollTrigger: { trigger: c, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
        const mini = c.querySelector(".mini");
        if (mini) gsap.from(mini, { y: 90, rotate: 8, ease: "none",
          scrollTrigger: { trigger: c, containerAnimation: tween, start: "left right", end: "center center", scrub: true } });
        const texto = c.querySelectorAll(".cartao-texto > *");
        if (texto.length) gsap.from(texto, { y: 30, opacity: 0, stagger: 0.05, ease: "none",
          scrollTrigger: { trigger: c, containerAnimation: tween, start: "left 85%", end: "left 45%", scrub: true } });
      });
    },
    "(max-width: 900px)": () => {
      montarScanner(false);
      gsap.utils.toArray(".cartao").forEach(c =>
        gsap.from(c, { y: 80, opacity: 0, rotationX: -15, transformPerspective: 900, duration: 1, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 90%" } })
      );
    },
  });

  /* ---------- Linha do tempo ---------- */
  gsap.fromTo(".linha-progresso span", { scaleY: 0 }, {
    scaleY: 1, ease: "none", scrollTrigger: { trigger: ".linha-tempo ol", start: "top 65%", end: "bottom 55%", scrub: true },
  });
  const ano = document.querySelector(".ano-fundo");
  const trocarAno = novo => {
    if (ano.textContent === novo) return;
    gsap.fromTo(ano, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: "power3.out", overwrite: true, onStart: () => (ano.textContent = novo) });
  };
  const anoDe = li => li.querySelector("time").getAttribute("datetime").slice(0, 4);
  gsap.utils.toArray(".linha-tempo li").forEach((li, i, todos) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: li, start: "top 80%" } });
    tl.from(li, { x: -40, opacity: 0, duration: 0.8, ease: "power3.out" })
      .from(li.querySelector("p"), { clipPath: "inset(0 100% 0 0)", duration: 0.9, ease: "power3.inOut" }, "<0.1");
    ScrollTrigger.create({
      trigger: li, start: "top 65%",
      onEnter: () => trocarAno(anoDe(li)),
      onLeaveBack: () => trocarAno(anoDe(todos[Math.max(0, i - 1)])),
    });
  });

  /* ---------- Contato ---------- */
  gsap.fromTo(".contato-faixa span", { xPercent: 0 }, { xPercent: -45, ease: "none", scrollTrigger: { trigger: ".contato", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".contato-link", { y: 80, opacity: 0, rotate: i => (i ? 6 : -6), duration: 1, ease: "back.out(1.4)", stagger: 0.12, scrollTrigger: { trigger: ".contato-links", start: "top 90%" } });
  document.querySelectorAll(".contato-titulo .letra").forEach(l =>
    l.addEventListener("pointerenter", () => gsap.fromTo(l, { y: 0 }, { y: "-0.18em", color: "#3fd0e0", duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", onComplete: () => gsap.set(l, { clearProps: "color" }) }))
  );
  gsap.from(".rodape > *", { y: 20, opacity: 0, stagger: 0.1, duration: 0.6, scrollTrigger: { trigger: ".rodape", start: "top 98%" } });

  addEventListener("load", () => ScrollTrigger.refresh());
}

/* =========================================================
   Topo ganha fundo ao rolar
   ========================================================= */
const topo = document.querySelector(".topo");
const atualizarTopo = () => topo.classList.toggle("rolou", scrollY > 80);
addEventListener("scroll", atualizarTopo, { passive: true });
atualizarTopo();

/* =========================================================
   Mouse: cursor, botões magnéticos e cartões que inclinam
   ========================================================= */
if (animar && mouseFino) {
  const cursor = document.querySelector(".cursor");
  const rotuloCursor = cursor.querySelector("span");
  const xTo = gsap.quickTo(cursor, "x", { duration: 0.25, ease: "power3" });
  const yTo = gsap.quickTo(cursor, "y", { duration: 0.25, ease: "power3" });
  addEventListener("pointermove", e => { xTo(e.clientX); yTo(e.clientY); });
  document.addEventListener("pointerover", e => {
    const t = e.target;
    const rotulo = t.closest(".zoom") ? "Ampliar" : t.closest("video") ? "Assistir" : "";
    cursor.classList.toggle("rotulo", !!rotulo);
    rotuloCursor.textContent = rotulo;
    cursor.classList.toggle("grande", !rotulo && !!t.closest("a, button, input"));
  });

  document.querySelectorAll(".magnetico").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4, ease: "power3.out" });
    });
    b.addEventListener("pointerleave", () => gsap.to(b, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.35)" }));
  });

  // Inclinação 3D + holofote
  document.querySelectorAll(".menor, .galeria-spectra .print, .contato-link, .analisador, .scanner-tela").forEach(c => {
    const forca = c.matches(".analisador, .scanner-tela") ? 4 : 10;
    gsap.set(c, { transformPerspective: 900 });
    const rx = gsap.quickTo(c, "rotationX", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(c, "rotationY", { duration: 0.5, ease: "power3" });
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      ry((x - 0.5) * forca);
      rx((0.5 - y) * forca);
      c.style.setProperty("--mx", x * 100 + "%");
      c.style.setProperty("--my", y * 100 + "%");
    });
    c.addEventListener("pointerleave", () => { rx(0); ry(0); });
  });
}

/* =========================================================
   Visor de prints
   ========================================================= */
const visor = document.getElementById("visor");
const visorImg = visor.querySelector("img");
document.querySelectorAll(".zoom").forEach(b =>
  b.addEventListener("click", () => {
    visorImg.src = b.dataset.src;
    visorImg.alt = b.querySelector("img").alt;
    visor.showModal();
    lenis && lenis.stop();
  })
);
visor.addEventListener("close", () => lenis && lenis.start());
visor.addEventListener("click", e => { if (e.target === visor || e.target.closest(".visor-fechar")) visor.close(); });

/* Um vídeo por vez */
document.querySelectorAll(".videos video").forEach(v =>
  v.addEventListener("play", () => document.querySelectorAll(".videos video").forEach(o => o !== v && o.pause()))
);

/* =========================================================
   Mini analisador de links (versão de bolso do Spectra)
   Só olha a estrutura da URL. Nada é enviado nem acessado.
   ========================================================= */
const MARCAS = {
  nubank: ["nubank.com.br"], bradesco: ["bradesco.com.br"], itau: ["itau.com.br"], santander: ["santander.com.br"],
  caixa: ["caixa.gov.br"], bancodobrasil: ["bb.com.br"], inter: ["bancointer.com.br", "inter.co"], picpay: ["picpay.com"],
  mercadopago: ["mercadopago.com.br"], mercadolivre: ["mercadolivre.com.br"], correios: ["correios.com.br"],
  magalu: ["magazineluiza.com.br", "magalu.com"], netflix: ["netflix.com"], whatsapp: ["whatsapp.com"],
  instagram: ["instagram.com"], serasa: ["serasa.com.br"], shopee: ["shopee.com.br"], amazon: ["amazon.com.br", "amazon.com"],
};
const TLDS_SUSPEITOS = ["top", "xyz", "click", "zip", "mov", "icu", "buzz", "rest", "cam", "monster", "cfd", "sbs", "lol", "quest", "tk", "ml", "ga", "cf", "gq"];
const ENCURTADORES = ["bit.ly", "tinyurl.com", "cutt.ly", "is.gd", "t.co", "encurtador.com.br", "rebrand.ly", "shorturl.at", "ow.ly"];
const PALAVRAS_ISCA = ["desbloqueio", "desbloquear", "segunda-via", "segundavia", "atualizar", "atualizacao", "regularizar", "premio", "resgate", "resgatar", "bloqueado", "bloqueio", "confirmar", "verificar", "seguranca", "promocao", "brinde", "pix", "token", "login", "senha"];
const SUFIXOS_DUPLOS = ["com.br", "gov.br", "org.br", "net.br", "edu.br", "co.uk", "com.ar"];

function distanciaTexto(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function dominioRegistravel(host) {
  const partes = host.split(".");
  return SUFIXOS_DUPLOS.includes(partes.slice(-2).join(".")) ? partes.slice(-3).join(".") : partes.slice(-2).join(".");
}

function analisar(entrada) {
  let texto = entrada.trim();
  if (!texto) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(texto)) texto = "https://" + texto;

  let url;
  try { url = new URL(texto); } catch { return { erro: "Isso não parece um endereço. Confira se colou o link inteiro." }; }
  if (!["http:", "https:"].includes(url.protocol)) return { erro: "Só consigo analisar links que começam com http ou https." };

  const hostDigitado = (texto.match(/^[a-z]+:\/\/(?:[^@/?#]*@)?([^/:?#]+)/i) || [])[1] || "";
  const host = url.hostname.toLowerCase();
  const sinais = [];
  const add = (nivel, titulo, detalhe) => sinais.push({ nivel, titulo, detalhe });
  const ehIPv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  const ehIPv6 = host.startsWith("[");
  if (/\s/.test(entrada.trim()) || (!ehIPv4 && !ehIPv6 && !host.includes("."))) {
    return { erro: "Isso não parece um endereço. Confira se colou o link inteiro." };
  }

  if (ehIPv4 || ehIPv6) {
    if (hostDigitado.toLowerCase() !== host) add("perigo", "IP disfarçado", `“${hostDigitado}” é lido pelo navegador como ${host}. Esconder um IP assim é truque comum de golpe.`);
    else add("perigo", "Endereço é um IP, não um nome", "Sites legítimos quase sempre usam um domínio. Um IP direto esconde quem está do outro lado.");
    if (/^(127\.|10\.|192\.168\.|0\.)/.test(host)) add("atencao", "IP interno", "Esse IP aponta para dentro da sua própria rede ou máquina.");
  }
  if (url.username || url.password) add("perigo", "Tem um “@” antes do endereço real", `Tudo antes do @ é ignorado: o site de verdade é ${host}.`);
  if (url.protocol === "http:") add("atencao", "Sem HTTPS", "A conexão não é criptografada. Nunca digite senha ou cartão num link assim.");

  if (!ehIPv4 && !ehIPv6) {
    const registravel = dominioRegistravel(host);
    const tld = host.split(".").pop();
    const rotulos = host.replace(/\.(com|gov|org|net|edu)\.br$/, "").split(/[.-]/).filter(Boolean);
    for (const [marca, oficiais] of Object.entries(MARCAS)) {
      if (oficiais.some(o => registravel === o || host === o || host.endsWith("." + o))) break;
      const contem = rotulos.includes(marca) || (marca.length >= 6 && host.replace(/[.-]/g, "").includes(marca));
      const parecido = rotulos.find(r => r.length >= 5 && marca.length >= 5 && r !== marca && distanciaTexto(r, marca) === 1);
      if (contem) { add("perigo", `Usa o nome “${marca}” sem ser o site oficial`, `O domínio real é ${registravel}. O site oficial é ${oficiais[0]}.`); break; }
      if (parecido) { add("perigo", `“${parecido}” imita “${marca}”`, `Uma letra de diferença do nome verdadeiro. O site oficial é ${oficiais[0]}.`); break; }
    }
    if (TLDS_SUSPEITOS.includes(tld)) add("atencao", `Terminação “.${tld}”`, "É barata e muito usada em campanhas de golpe. Não prova nada sozinha, mas pede cuidado.");
    if (host.startsWith("xn--") || host.includes(".xn--")) add("atencao", "Letras de outro alfabeto (punycode)", "O endereço pode usar caracteres que parecem latinos mas não são.");
    if ((host.match(/-/g) || []).length >= 3) add("atencao", "Muitos hífens no domínio", "Golpes costumam juntar palavras soltas para parecer oficial.");
    if (host.split(".").length >= 5) add("atencao", "Muitos subdomínios", `O que vale é o final: ${registravel}.`);
    if (ENCURTADORES.includes(registravel)) add("atencao", "Link encurtado", "O destino real fica escondido até você clicar.");
    const isca = PALAVRAS_ISCA.filter(p => (host + url.pathname).toLowerCase().includes(p));
    if (isca.length) add("atencao", "Palavras de pressão ou de isca", `Encontrei: ${isca.slice(0, 4).join(", ")}. Golpes usam urgência para você não pensar.`);
  }
  if (texto.length > 120) add("atencao", "Endereço muito longo", "Links enormes podem empurrar a parte importante para fora da tela.");

  const risco = Math.min(99, sinais.reduce((t, s) => t + (s.nivel === "perigo" ? 35 : 12), 0));
  let veredito;
  if (sinais.some(s => s.nivel === "perigo") || risco >= 45) veredito = { cor: "var(--perigo)", texto: "Alto risco: não abra" };
  else if (sinais.length) veredito = { cor: "var(--ambar)", texto: "Atenção: confira antes de abrir" };
  else veredito = { cor: "var(--ok)", texto: "Nenhum sinal na estrutura" };
  return { host, sinais, risco, veredito };
}

const form = document.getElementById("form-link");
const campo = document.getElementById("campo-link");
const laudo = document.getElementById("laudo");

function mostrar(r) {
  laudo.replaceChildren();
  laudo.hidden = false;
  if (r.erro) {
    const cab = el("div", { className: "laudo-veredito" }, el("div", {}, el("strong", { textContent: "Não deu para analisar" }), el("span", { textContent: r.erro })));
    cab.style.setProperty("--cor", "var(--suave)");
    laudo.append(cab);
    return;
  }
  const medidor = el("div", { className: "medidor", textContent: "0", title: "Pontuação de risco de 0 a 99" });
  const cab = el("div", { className: "laudo-veredito" }, medidor,
    el("div", {}, el("strong", { textContent: r.veredito.texto }), el("span", { textContent: r.host })));
  cab.style.setProperty("--cor", r.veredito.cor);
  laudo.append(cab);

  const lista = el("ul");
  if (!r.sinais.length) {
    const li = el("li", {}, el("div", {}, el("b", { textContent: "Estrutura sem sinais conhecidos de golpe" }), el("small", { textContent: "Isso não garante que o site é seguro. O Spectra completo também checa certificado, reputação e idade do domínio." })));
    li.style.setProperty("--c", "var(--ok)");
    lista.append(li);
  }
  r.sinais.forEach(s => {
    const li = el("li", {}, el("div", {}, el("b", { textContent: s.titulo }), el("small", { textContent: s.detalhe })));
    li.style.setProperty("--c", s.nivel === "perigo" ? "var(--perigo)" : "var(--ambar)");
    lista.append(li);
  });
  laudo.append(lista, el("p", { className: "rodape-laudo", textContent: "Análise só da estrutura do endereço, feita no seu navegador." }));

  if (animar) {
    const o = { v: 0 };
    gsap.from(laudo, { height: 0, opacity: 0, duration: 0.5, ease: "power3.out", clearProps: "height" });
    gsap.from(medidor, { scale: 0, rotate: -180, duration: 0.7, ease: "back.out(2)" });
    gsap.to(o, { v: r.risco, duration: 1, ease: "power2.out", onUpdate: () => (medidor.textContent = Math.round(o.v)) });
    gsap.from(laudo.querySelectorAll("li"), { x: -24, opacity: 0, duration: 0.5, stagger: 0.1, delay: 0.2, ease: "power2.out" });
    if (r.veredito.cor === "var(--perigo)") gsap.fromTo(".analisador-caixa", { x: 0 }, { x: 8, duration: 0.06, repeat: 5, yoyo: true, clearProps: "x" });
    setTimeout(() => ScrollTrigger.refresh(), 600);
  } else {
    medidor.textContent = r.risco;
  }
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const r = analisar(campo.value);
  r ? mostrar(r) : campo.focus();
});
document.querySelectorAll("[data-exemplo]").forEach(b =>
  b.addEventListener("click", () => { campo.value = b.dataset.exemplo; mostrar(analisar(campo.value)); })
);

/* =========================================================
   Repositórios recentes (API pública do GitHub)
   ========================================================= */
const OCULTOS = new Set(["feliz_aniversario_amorr", "felizdiadosnamorado", "felizdiadosnamorados", "cart-o_aniversario_nerata", "nicksantos18", "moodbeat", "podcast", "python", "spectra_01", "spectra", "spectra-link-guard", "moodbeat-site", "nicksantos18.github.io"]);
const listaRecentes = document.getElementById("lista-recentes");

function tempoRelativo(data) {
  const dias = Math.floor((Date.now() - new Date(data)) / 86400000);
  if (dias <= 0) return "hoje";
  if (dias === 1) return "ontem";
  if (dias < 30) return `há ${dias} dias`;
  const meses = Math.floor(dias / 30);
  return meses === 1 ? "há 1 mês" : `há ${meses} meses`;
}

fetch("https://api.github.com/users/NickSantos18/repos?sort=pushed&per_page=20")
  .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
  .then(repos => {
    const filtrados = repos.filter(r => !r.fork && !OCULTOS.has(r.name.toLowerCase()) && r.size > 0).slice(0, 6);
    if (!filtrados.length) throw new Error("vazio");
    listaRecentes.replaceChildren(...filtrados.map(r =>
      el("li", {}, el("a", { href: r.html_url, target: "_blank", rel: "noopener" },
        el("strong", { textContent: r.name }),
        el("span", { textContent: tempoRelativo(r.pushed_at) })))
    ));
    if (animar) {
      gsap.from("#lista-recentes li", { y: 30, opacity: 0, stagger: 0.07, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: "#lista-recentes", start: "top 90%" } });
      ScrollTrigger.refresh();
    }
  })
  .catch(() => {
    listaRecentes.replaceChildren(el("li", { className: "aviso" }, "Não consegui falar com o GitHub agora. ",
      el("a", { href: "https://github.com/NickSantos18?tab=repositories", target: "_blank", rel: "noopener", textContent: "Ver todos os repositórios" }), "."));
  });
