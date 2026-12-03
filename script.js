/* =========================================================
   Portfólio · Nicolas Fernandes Santos
   ========================================================= */
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const temGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
const animar = temGsap && !reduzir;

if (animar) {
  document.body.classList.replace("sem-js", "com-js");
  gsap.registerPlugin(ScrollTrigger);
}

/* ---------- Utilitário para criar elementos ---------- */
function el(tag, props = {}, ...filhos) {
  const n = document.createElement(tag);
  Object.assign(n, props);
  filhos.forEach(f => n.append(f));
  return n;
}

/* ---------- Divide títulos em letras ---------- */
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

  function mistura(f) {
    const i = Math.min(1, Math.floor(f * 2));
    const k = f * 2 - i;
    const a = cores[i], b = cores[i + 1];
    return a.map((v, j) => Math.round(v + (b[j] - v) * k));
  }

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
      const base = h * (0.28 + f * 0.5);
      const amp = 30 + 90 * mouse.ay;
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
   Animações com GSAP
   ========================================================= */
if (animar) {
  // Abertura: contador de 0 a 100 e cortina subindo
  const abertura = document.querySelector(".abertura");
  const contador = document.getElementById("abertura-contador");
  const nomeLetras = [...document.querySelectorAll(".hero-nome [data-split]")].map(dividir);
  const obj = { n: 0 };

  const tl = gsap.timeline();
  tl.to(obj, { n: 100, duration: 1.1, ease: "power2.inOut", onUpdate: () => (contador.textContent = Math.round(obj.n)) })
    .to(abertura, { yPercent: -100, duration: 0.9, ease: "power4.inOut" })
    .set(abertura, { display: "none" });
  nomeLetras.forEach((letras, i) => {
    tl.from(letras, { yPercent: 115, rotate: 6, duration: 1, ease: "power4.out", stagger: 0.035 }, 1.55 + i * 0.12);
  });
  tl.from(".hero-status, .hero-intro, .hero-acoes > *", { y: 24, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.07 }, 2.1)
    .from(".hero-foto", { scale: 0.6, opacity: 0, duration: 1, ease: "back.out(1.6)" }, 2.0)
    .from(".topo", { y: -30, opacity: 0, duration: 0.6 }, 2.2);
  // Se o navegador atrasar a animação (aba em segundo plano), não prende a pessoa na abertura
  setTimeout(() => { if (tl.progress() < 1) tl.progress(1); }, 5000);

  // Hero sai em parallax
  gsap.to(".hero-nome", { yPercent: -18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero-ondas", { opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "center top", end: "bottom top", scrub: true } });

  // Topo muda ao rolar


  // Números contando
  document.querySelectorAll("[data-contar]").forEach(n => {
    const fim = +n.dataset.contar, o = { v: 0 };
    gsap.to(o, {
      v: fim, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: n, start: "top 88%" },
      onUpdate: () => (n.textContent = Math.round(o.v)),
    });
  });

  // Títulos grandes letra por letra
  document.querySelectorAll("main > section:not(.hero) [data-split]").forEach(t => {
    const letras = dividir(t);
    gsap.from(letras, {
      yPercent: 100, opacity: 0, duration: 0.9, ease: "power4.out", stagger: 0.03,
      scrollTrigger: { trigger: t, start: "top 85%" },
    });
  });

  // Entradas suaves de blocos
  const entra = (sel, extra = {}) => gsap.utils.toArray(sel).forEach(e =>
    gsap.from(e, { y: 50, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: e, start: "top 88%" }, ...extra })
  );
  entra(".spectra-lema, .spectra-texto, .spectra-cabeca .hero-acoes, .camadas > .subtitulo, .videos-cabeca, .stack > .subtitulo, .titulo-grande, .titulo-medio, .contato > p, .contato-links");

  // Janela do navegador cresce ao rolar
  gsap.fromTo(".navegador", { scale: 0.82, rotateX: 14, opacity: 0.4 }, {
    scale: 1, rotateX: 0, opacity: 1, ease: "none",
    scrollTrigger: { trigger: ".navegador", start: "top 95%", end: "top 25%", scrub: 0.6 },
  });
  gsap.set(".spectra", { perspective: 1400 });

  // Cartões em cascata
  [".camadas-lista li", ".stack-lista li", ".menor", ".numero"].forEach(sel => {
    gsap.from(sel, {
      y: 40, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08,
      scrollTrigger: { trigger: document.querySelector(sel), start: "top 88%" },
    });
  });

  // Prints com parallax
  gsap.utils.toArray(".galeria-spectra .print").forEach((p, i) => {
    gsap.from(p, { y: 80 + i * 30, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 92%" } });
  });
  gsap.from(".analisador", { y: 60, opacity: 0, scale: 0.97, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".analisador", start: "top 85%" } });
  gsap.from(".video-apresentacao, .celular", { y: 70, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.12, scrollTrigger: { trigger: ".videos-grade", start: "top 85%" } });

  // Rolagem horizontal dos projetos (só em telas largas)
  ScrollTrigger.matchMedia({
    "(min-width: 901px)": () => {
      const trilho = document.querySelector(".trilho");
      const distancia = () => trilho.scrollWidth - innerWidth;
      const tween = gsap.to(trilho, {
        x: () => -distancia(), ease: "none",
        scrollTrigger: {
          trigger: ".projetos-pin", pin: true, start: "top top",
          end: () => "+=" + distancia(), scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        },
      });
      gsap.utils.toArray(".cartao-midia .mini").forEach(m => {
        gsap.from(m, { y: 60, rotate: 4, ease: "none", scrollTrigger: { trigger: m.closest(".cartao"), containerAnimation: tween, start: "left right", end: "center center", scrub: true } });
      });
    },
    "(max-width: 900px)": () => {
      gsap.utils.toArray(".cartao").forEach(c =>
        gsap.from(c, { y: 60, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 90%" } })
      );
    },
  });

  // Linha do tempo desenhando
  gsap.fromTo(".linha-progresso span", { scaleY: 0 }, {
    scaleY: 1, ease: "none",
    scrollTrigger: { trigger: ".linha-tempo", start: "top 70%", end: "bottom 60%", scrub: true },
  });
  gsap.utils.toArray(".linha-tempo li").forEach(li =>
    gsap.from(li, { x: -30, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: li, start: "top 80%" } })
  );

  addEventListener("load", () => ScrollTrigger.refresh());
}

/* Topo ganha fundo ao rolar */
const topo = document.querySelector(".topo");
const atualizarTopo = () => topo.classList.toggle("rolou", scrollY > 80);
addEventListener("scroll", atualizarTopo, { passive: true });
atualizarTopo();

/* =========================================================
   Cursor e botões magnéticos (mouse)
   ========================================================= */
if (animar && matchMedia("(pointer: fine)").matches) {
  const cursor = document.querySelector(".cursor");
  const xTo = gsap.quickTo(cursor, "x", { duration: 0.25, ease: "power3" });
  const yTo = gsap.quickTo(cursor, "y", { duration: 0.25, ease: "power3" });
  addEventListener("pointermove", e => { xTo(e.clientX); yTo(e.clientY); });
  document.addEventListener("pointerover", e => cursor.classList.toggle("grande", !!e.target.closest("a, button, video, input")));

  document.querySelectorAll(".magnetico").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4, ease: "power3.out" });
    });
    b.addEventListener("pointerleave", () => gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" }));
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
  })
);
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
    gsap.to(o, { v: r.risco, duration: 0.9, ease: "power2.out", onUpdate: () => (medidor.textContent = Math.round(o.v)) });
    gsap.from(laudo.querySelectorAll("li"), { x: -16, opacity: 0, duration: 0.45, stagger: 0.08, ease: "power2.out" });
    ScrollTrigger.refresh();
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
const OCULTOS = new Set(["feliz_aniversario_amorr", "felizdiadosnamorado", "felizdiadosnamorados", "cart-o_aniversario_nerata", "nicksantos18", "moodbeat", "podcast", "python", "spectra_01", "spectra", "spectra-link-guard", "moodbeat-site"]);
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
    if (animar) ScrollTrigger.refresh();
  })
  .catch(() => {
    listaRecentes.replaceChildren(el("li", { className: "aviso" }, "Não consegui falar com o GitHub agora. ",
      el("a", { href: "https://github.com/NickSantos18?tab=repositories", target: "_blank", rel: "noopener", textContent: "Ver todos os repositórios" }), "."));
  });
