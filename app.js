/* Défi Automatismes – interface */
(function () {
  "use strict";

  // Prénom affiché sur l'accueil (laisser vide pour un simple « Salut ! »)
  const PRENOM = "Laura";
  const STORE_KEY = "defi-automatismes-historique";

  const $ = (id) => document.getElementById(id);
  const screens = ["home", "quiz", "result"];
  const show = (id) => {
    screens.forEach((s) => ($(s).hidden = s !== id));
    $("tabbar").hidden = id !== "home";
    document.body.classList.toggle("avec-onglets", id === "home");
    window.scrollTo(0, 0);
  };
  // ---------- onglets (barre du bas) ----------
  let ongletActuel = "jouer";
  function goTab(nom) {
    ongletActuel = nom;
    document.querySelectorAll("#home .tab").forEach((t) => (t.hidden = t.dataset.tab !== nom));
    document.querySelectorAll("#tabbar button").forEach((b) => {
      if (b.dataset.go === nom) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
  }

  // ---------- stockage (protégé : peut échouer en navigation privée) ----------
  const load = () => {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; }
  };
  const save = (list) => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(-200))); } catch (e) { /* ignoré */ }
  };
  // Progression : jour du programme, questions à revoir, questions déjà vues
  const PROG_KEY = "defi-automatismes-progression";
  const loadProg = () => {
    let p = {};
    try { p = JSON.parse(localStorage.getItem(PROG_KEY)) || {}; } catch (e) { p = {}; }
    return { joursFaits: p.joursFaits || 0, aRevoir: p.aRevoir || [], vus: p.vus || [] };
  };
  const saveProg = (p) => {
    try { localStorage.setItem(PROG_KEY, JSON.stringify({ ...p, vus: p.vus.slice(-400) })); } catch (e) { /* ignoré */ }
  };
  const MAX_REVISIONS = 5;

  // ---------- couche « fun » : points, niveaux, séries, badges ----------
  const FUN_KEY = "defi-automatismes-fun";
  const loadFun = () => {
    let f = {};
    try { f = JSON.parse(localStorage.getItem(FUN_KEY)) || {}; } catch (e) { f = {}; }
    return { xp: f.xp || 0, badges: f.badges || [], totalOk: f.totalOk || 0, bestCombo: f.bestCombo || 0, themes: f.themes || [], okByTheme: f.okByTheme || {}, tryByTheme: f.tryByTheme || {}, chronoBest: f.chronoBest || 0, week: f.week || null, examDate: f.examDate || "", examLabel: f.examLabel || "" };
  };
  const saveFun = (f) => { try { localStorage.setItem(FUN_KEY, JSON.stringify(f)); } catch (e) { /* ignoré */ } };
  const TITRES = ["Stagiaire du calcul", "Codeuse en herbe", "Chasseuse de bugs", "Débogueuse de fractions", "Hackeuse des équations",
    "Ingénieure des suites", "Experte des dérivées", "Maîtresse des exponentielles", "Légende du bac"];
  const seuil = (L) => 25 * L * (L - 1); // XP nécessaire pour atteindre le niveau L
  const niveau = (xp) => { let L = 1; while (xp >= seuil(L + 1)) L++; return L; };
  const titre = (L) => TITRES[Math.min(L, TITRES.length) - 1];
  const BADGES = [
    { id: "premier", ico: "🌱", nom: "Premier pas", desc: "Terminer une première séance", test: (c) => c.hist.length >= 1 },
    { id: "sansfaute", ico: "💯", nom: "Sans faute", desc: "Toutes les réponses justes", test: (c) => c.score === c.total },
    { id: "feu", ico: "🔥", nom: "En feu", desc: "5 bonnes réponses d'affilée", test: (c) => c.maxCombo >= 5 },
    { id: "inarretable", ico: "⚡", nom: "Inarrêtable", desc: "10 bonnes réponses d'affilée", test: (c) => c.maxCombo >= 10 },
    { id: "reguliere", ico: "📅", nom: "Régulière", desc: "3 jours d'affilée", test: (c) => c.streak >= 3 },
    { id: "semaine", ico: "🏆", nom: "Semaine parfaite", desc: "7 jours d'affilée", test: (c) => c.streak >= 7 },
    { id: "eclair", ico: "⏱️", nom: "Éclair", desc: "8/10 ou plus en moins de 3 min", test: (c) => c.mode !== "Chrono" && c.time < 180 && c.score >= 0.8 * c.total },
    { id: "revanche", ico: "🎯", nom: "Revanche", desc: "Réussir 3 questions « à revoir »", test: (c) => c.reussiesRevues >= 3 },
    { id: "exploratrice", ico: "🧭", nom: "Exploratrice", desc: "Essayer 5 thèmes différents", test: (c) => c.fun.themes.length >= 5 },
    { id: "centurion", ico: "💪", nom: "Centurion", desc: "100 bonnes réponses au total", test: (c) => c.fun.totalOk >= 100 },
    { id: "expo", ico: "📈", nom: "Reine de l'expo", desc: "20 bonnes réponses sur l'exponentielle", test: (c) => (c.fun.okByTheme["Exponentielle"] || 0) >= 20 },
    { id: "fusee", ico: "🚀", nom: "Fusée", desc: "15 bonnes réponses en contre-la-montre", test: (c) => c.mode === "Chrono" && c.score >= 15 },
    { id: "studieuse", ico: "📚", nom: "Studieuse", desc: "Faire une révision avant contrôle", test: (c) => c.mode === "Révision" },
    { id: "mission", ico: "🎓", nom: "Mission accomplie", desc: "Terminer un défi du prof", test: (c) => c.mode === "Défi du prof" },
    { id: "complexe", ico: "🌀", nom: "Imaginaire", desc: "20 bonnes réponses sur les nombres complexes", test: (c) => (c.fun.okByTheme["Nombres complexes"] || 0) >= 20 },
    { id: "complexe2", ico: "🔮", nom: "Maîtresse de i", desc: "60 bonnes réponses sur les nombres complexes", test: (c) => (c.fun.okByTheme["Nombres complexes"] || 0) >= 60 },
    { id: "derivee", ico: "📐", nom: "As des dérivées", desc: "20 bonnes réponses sur les dérivées", test: (c) => (c.fun.okByTheme["Dérivées"] || 0) >= 20 },
    { id: "suites", ico: "🔢", nom: "Suites logiques", desc: "20 bonnes réponses sur les suites", test: (c) => (c.fun.okByTheme["Suites"] || 0) >= 20 },
    { id: "equilibre", ico: "⚖️", nom: "Équilibriste", desc: "30 bonnes réponses sur les équations", test: (c) => (c.fun.okByTheme["Équations"] || 0) >= 30 },
    { id: "bac", ico: "🏁", nom: "Objectif bac", desc: "20 bonnes réponses type bac", test: (c) => (c.fun.okByTheme["Type bac"] || 0) >= 20 },
    { id: "infini", ico: "♾️", nom: "Vers l'infini", desc: "20 bonnes réponses sur les limites", test: (c) => (c.fun.okByTheme["Limites"] || 0) >= 20 },
  ];
  const BRAVO = ["Bravo !", "Trop forte !", "Yes !", "Parfait !", "Excellent !", "Bien vu !", "Impeccable !", "Ça, c'est fait ✔"];
  const OUPS = ["Pas tout à fait.", "Presque !", "Oups, pas cette fois.", "Pas grave, c'est comme ça qu'on apprend."];
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
  const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- sons (synthétisés, aucun fichier audio) ----------
  const SON_KEY = "defi-automatismes-son";
  let sonOn = true;
  try { sonOn = localStorage.getItem(SON_KEY) !== "off"; } catch (e) { /* ignoré */ }
  let actx = null;
  const audio = () => {
    if (!sonOn) return null;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) { return null; }
    return actx;
  };
  // Une note : fréquence (Hz), début (s), durée (s), volume, forme d'onde
  function note(f, t, d, v = 0.18, type = "triangle") {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + d + 0.02);
  }
  const semi = (base, n) => base * Math.pow(2, n / 12);
  const SONS = {
    // Bonne réponse : « ding-ding » qui monte d'un demi-ton à chaque réponse de la série
    juste(combo) { const b = semi(880, Math.min(combo - 1, 12)); note(b, 0, 0.12); note(semi(b, 7), 0.08, 0.22); },
    // Erreur : petit « bloup » grave et doux, pas punitif
    faux() { note(330, 0, 0.12, 0.12, "sine"); note(247, 0.1, 0.22, 0.12, "sine"); },
    // Série de 5 : arpège montant + scintillement
    serie5() { [523, 659, 784, 1047].forEach((f, i) => note(f, 0.12 + i * 0.07, 0.25, 0.16)); [2093, 2637, 3136].forEach((f, i) => note(f, 0.45 + i * 0.05, 0.12, 0.06, "sine")); },
    // Série de 10 : fanfare plus longue
    serie10() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note(f, 0.12 + i * 0.08, i === 6 ? 0.5 : 0.18, 0.16, "square")); },
    // Fin de défi réussi / nouveau niveau / nouveau badge
    victoire() { [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]].forEach(([f, t]) => note(f, t, 0.3, 0.16)); note(1047, 0.5, 0.6, 0.14); note(1319, 0.5, 0.6, 0.1); note(1568, 0.5, 0.6, 0.08); },
  };
  const jouer = (nom, ...args) => { if (sonOn) try { SONS[nom](...args); } catch (e) { /* ignoré */ } };
  function majSonBtn() {
    const b2 = $("sonBtn2"); if (b2) b2.textContent = sonOn ? "🔊 Son activé · toucher pour couper" : "🔇 Son coupé · toucher pour activer";
    const b = $("sonBtn"); if (b) { b.textContent = sonOn ? "🔊" : "🔇"; b.setAttribute("aria-label", sonOn ? "Couper le son" : "Activer le son"); } }

  function confetti(n = 120) {
    if (reduceMotion()) return;
    const cv = document.createElement("canvas"); cv.id = "confetti";
    cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
    const ctx = cv.getContext("2d"), cols = ["#ffd166", "#ef476f", "#06d6a0", "#4a87c4", "#7b5ea7", "#f4a261"];
    const ps = Array.from({ length: n }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.3,
      vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 5, a: Math.random() * 6, c: pickOne(cols) }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.a += 0.15;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
      if (t - t0 < 2200) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }
  function floatXp(n, el) {
    if (!el || reduceMotion()) return;
    const r = el.getBoundingClientRect(), f = document.createElement("div");
    f.className = "xpfloat"; f.textContent = `+${n} XP`;
    f.style.left = `${r.left + r.width / 2 - 25}px`; f.style.top = `${r.top - 10}px`;
    document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
  }
  function anim(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  // ---------- coup de pouce : un indice par thème (ou propre à la question) ----------
  const INDICES = {
    "Carrés": "Un carré, c'est un nombre multiplié par lui-même : 13² = 13 × 13.",
    "Fractions": "Pour + et −, mets d'abord au même dénominateur. Pour ×, multiplie en haut et en bas. Pour ÷, multiplie par l'inverse.",
    "Nombres négatifs": "Soustraire, c'est ajouter l'opposé : a − (−b) = a + b. Pour × et ÷, deux signes identiques donnent +.",
    "Puissances": "aⁿ × aᵐ = aⁿ⁺ᵐ ; aⁿ ÷ aᵐ = aⁿ⁻ᵐ ; (aⁿ)ᵐ = aⁿˣᵐ ; a⁻ⁿ = 1 ÷ aⁿ ; a⁰ = 1.",
    "Notation scientifique": "On écrit a × 10ⁿ avec 1 ≤ a < 10 : compte de combien de rangs la virgule se déplace.",
    "Pourcentages": "Augmenter de t %, c'est multiplier par 1 + t/100 ; baisser de t %, c'est multiplier par 1 − t/100.",
    "Développer": "(a + b)² = a² + 2ab + b² ; (a − b)² = a² − 2ab + b² ; (a + b)(a − b) = a² − b². Attention : (2x)² = 4x².",
    "Factoriser": "Cherche une identité remarquable : a² − b² = (a − b)(a + b) ; a² + 2ab + b² = (a + b)². De quoi chaque terme est-il le carré ?",
    "Suites": "Arithmétique : on ajoute r, uₙ = u₀ + n × r. Géométrique : on multiplie par q, uₙ = u₀ × qⁿ.",
    "Équations": "La balance : ajoute ou enlève le même nombre des deux côtés, puis divise par le nombre devant x (avec son signe).",
    "Second degré": "Produit nul : chaque facteur peut valoir 0. Sinon, calcule Δ = b² − 4ac : Δ > 0 deux solutions, Δ = 0 une, Δ < 0 aucune.",
    "Exponentielle": "eᵃ × eᵇ = eᵃ⁺ᵇ ; eᵃ ÷ eᵇ = eᵃ⁻ᵇ ; eᵃ = eᵇ ⟺ a = b ; 1 = e⁰ ; eˣ est toujours > 0 ; (eˣ)′ = eˣ.",
    "Limites": "Remplace chaque morceau par sa limite. En +∞, eˣ → +∞ ; en −∞, eˣ → 0. Un nombre ÷ (très grand) → 0.",
    "Nombres complexes": "z = a + bi : a est la partie réelle, b la partie imaginaire (sans le i). i² = −1. Conjugué : a − bi. Module : √(a² + b²). Forme trigonométrique : z = r(cos θ + i sin θ), avec a = r cos θ et b = r sin θ.",
    "Dérivées": "(xⁿ)′ = n xⁿ⁻¹ ; une constante se dérive en 0 ; f ′(x) > 0 → f croissante ; la tangente en a a pour pente f ′(a).",
  };
  const indice = (q) => Gen.indice(q) || INDICES[q.theme] || "Relis la fiche rappel (bouton en haut) : la méthode y est.";

  // ---------- cours express ----------
  const COURS = [
    { t: "Suites", titre: "Les suites", html: `<p><b>Arithmétique</b> : on ajoute toujours le même nombre r (la raison). u<sub>n+1</sub> = u<sub>n</sub> + r et <b>u<sub>n</sub> = u<sub>0</sub> + n × r</b>.</p>
      <p><b>Géométrique</b> : on multiplie toujours par le même nombre q. u<sub>n+1</sub> = u<sub>n</sub> × q et <b>u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup></b>.</p>
      <p>Une hausse de t % donne q = 1 + t/100 ; une baisse de t % donne q = 1 − t/100.</p>
      <div class="ex"><b>Exemple</b> : u<sub>0</sub> = 500, on ajoute 30 par an. u<sub>10</sub> = 500 + 10 × 30 = 800.</div>` },
    { t: "Équations", titre: "Équations du premier degré", html: `<p>La <b>balance</b> : ce que je fais d'un côté du =, je le fais de l'autre.</p>
      <p>1. Je regroupe les x d'un côté et les nombres de l'autre. 2. Je divise par le nombre devant x. 3. Je vérifie.</p>
      <div class="ex"><b>Exemple</b> : 3x − 4 = 11 → 3x = 15 → x = 5. Vérification : 3 × 5 − 4 = 11 ✔</div>` },
    { t: "Fractions", titre: "Les fractions", html: `<p><b>+ et −</b> : même dénominateur obligatoire. a/b + c/d = (ad + cb)/(bd).</p>
      <p><b>×</b> : haut × haut, bas × bas. <b>÷</b> : on multiplie par l'inverse. On simplifie toujours.</p>
      <div class="ex"><b>Exemple</b> : 2/3 + 1/4 = 8/12 + 3/12 = 11/12.</div>` },
    { t: "Dérivées", titre: "Les dérivées", html: `<p>(k)′ = 0 · (x)′ = 1 · (x²)′ = 2x · (x³)′ = 3x² · (xⁿ)′ = n xⁿ⁻¹ · on dérive terme par terme.</p>
      <p>f ′ &gt; 0 → f croissante ; f ′ &lt; 0 → f décroissante. Tangente en a : <b>y = f ′(a)(x − a) + f(a)</b>.</p>
      <div class="ex"><b>Exemple</b> : f(x) = x³ − 6x + 1 → f ′(x) = 3x² − 6.</div>` },
    { t: "Exponentielle", titre: "La fonction exponentielle", html: `<p>e⁰ = 1 · eᵃ × eᵇ = eᵃ⁺ᵇ · eᵃ ÷ eᵇ = eᵃ⁻ᵇ · (eᵃ)ⁿ = eⁿᵃ · e⁻ᵃ = 1 ÷ eᵃ.</p>
      <p>eˣ &gt; 0 pour tout x. <b>eᵃ = eᵇ ⟺ a = b</b>. Dérivées : (eˣ)′ = eˣ, (e<sup>kx</sup>)′ = k e<sup>kx</sup>.</p>
      <div class="ex"><b>Exemple</b> : e<sup>2x − 4</sup> = 1 = e⁰ → 2x − 4 = 0 → x = 2.</div>` },
    { t: "Limites", titre: "Les limites", html: `<p>À retenir : en +∞, eˣ → +∞, x² → +∞, 1/x → 0. En −∞, <b>eˣ → 0</b>.</p>
      <p>Méthode : remplace chaque morceau par sa limite. Attention : si x → −∞, alors −x → +∞.</p>
      <div class="ex"><b>Exemple</b> : en −∞, eˣ + 3 → 0 + 3 = 3.</div>` },
    { t: "Second degré", titre: "Le second degré", html: `<p>Produit nul : A × B = 0 ⟺ A = 0 ou B = 0.</p>
      <p>ax² + bx + c = 0 : <b>Δ = b² − 4ac</b>. Δ &gt; 0 : x = (−b ± √Δ)/(2a) ; Δ = 0 : x = −b/(2a) ; Δ &lt; 0 : aucune solution.</p>
      <div class="ex"><b>Exemple</b> : x² − 5x + 6 = 0 : Δ = 1, x = 2 ou x = 3.</div>` },
    { t: "Nombres complexes", titre: "Les nombres complexes", html: `<p>On invente un nombre <b>i</b> tel que <b>i² = −1</b>. Un complexe s'écrit <b>z = a + bi</b> : a est la partie réelle, b la partie imaginaire.</p>
      <p>On calcule comme d'habitude, en remplaçant i² par −1. <b>Conjugué</b> : z̄ = a − bi. <b>Module</b> : |z| = √(a² + b²). Et z × z̄ = a² + b².</p>
      <p><b>Forme trigonométrique</b> : z = r(cos θ + i sin θ), avec r = |z| et θ un <b>argument</b> : cos θ = a / r et sin θ = b / r. Dans l'autre sens : a = r cos θ et b = r sin θ.</p>
      <div class="ex"><b>Exemple</b> : z = 1 + i√3 : r = √(1 + 3) = 2, cos θ = 1/2 et sin θ = √3/2, donc θ = π/3 et z = 2(cos π/3 + i sin π/3).</div>
      <div class="ex"><b>Exemple</b> : (2 + i)(3 − i) = 6 − 2i + 3i − i² = 6 + i + 1 = 7 + i.</div>` },
    { t: "Pourcentages", titre: "Les pourcentages", html: `<p>Hausse de t % : × (1 + t/100). Baisse de t % : × (1 − t/100). Évolutions successives : on multiplie les coefficients.</p>
      <p>Taux d'évolution = (valeur finale − valeur initiale) ÷ valeur initiale.</p>
      <div class="ex"><b>Exemple</b> : +20 % puis −20 % : 1,2 × 0,8 = 0,96, soit une baisse de 4 %.</div>` },
  ];
  let coursTheme = null;
  function renderCours() {
    $("coursList").innerHTML = COURS.map((c, k) => `<button type="button" class="theme" data-c="${k}">📖 ${c.titre}</button>`).join("");
    $("coursList").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      const c = COURS[Number(b.dataset.c)]; coursTheme = c.t;
      $("coursTitle").textContent = c.titre; $("coursBody").innerHTML = c.html;
      const d = $("coursDlg"); if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    }));
  }
  const fermerCours = () => { const d = $("coursDlg"); if (typeof d.close === "function") d.close(); else d.removeAttribute("open"); };

  // ---------- Défi du prof : un code qui donne une série choisie ----------
  const CODES = { CAR: "Carrés", FRAC: "Fractions", NEG: "Nombres négatifs", PUIS: "Puissances", SCI: "Notation scientifique", POUR: "Pourcentages",
    DEV: "Développer", FACT: "Factoriser", SUITE: "Suites", EQ: "Équations", DEG2: "Second degré", EXPO: "Exponentielle", LIM: "Limites", DER: "Dérivées", BAC: "Type bac", CPLX: "Nombres complexes" };
  function lireCode(code) {
    const parts = code.toUpperCase().replace(/\s+/g, "").split(/[-_.]/).filter(Boolean);
    let n = 10; const themes = [];
    for (const p of parts) { if (/^\d+$/.test(p)) n = Math.min(30, Math.max(3, parseInt(p, 10))); else if (CODES[p] && Gen.THEMES[CODES[p]]) themes.push(CODES[p]); else return null; }
    return themes.length ? { themes: [...new Set(themes)], n } : null;
  }

  // ---------- quêtes de la semaine ----------
  const semaineId = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d); }; // lundi
  const QUETES = [
    { id: "defis3", txt: "Fais 3 Défis du jour", but: 3, val: (w) => w.defis },
    { id: "chrono1", txt: "Fais un contre-la-montre", but: 1, val: (w) => w.chrono },
    { id: "xp300", txt: "Gagne 300 XP", but: 300, val: (w) => w.xp },
    { id: "serie5", txt: "Fais une série de 5 bonnes réponses", but: 5, val: (w) => w.combo },
    { id: "theme2", txt: "Termine 2 séries sur un thème", but: 2, val: (w) => w.themes },
    { id: "expo15", txt: "Réussis 15 questions d'exponentielle ou de limites", but: 15, val: (w) => (w.ok["Exponentielle"] || 0) + (w.ok["Limites"] || 0) },
    { id: "cplx10", txt: "Réussis 10 questions sur les nombres complexes", but: 10, val: (w) => w.ok["Nombres complexes"] || 0 },
    { id: "bac5", txt: "Réussis 5 questions type bac", but: 5, val: (w) => w.ok["Type bac"] || 0 },
    { id: "cours", txt: "Fais une révision avant contrôle ou un défi du prof", but: 1, val: (w) => w.speciaux },
  ];
  function semaine(fun) {
    const id = semaineId();
    if (!fun.week || fun.week.id !== id) fun.week = { id, defis: 0, chrono: 0, xp: 0, combo: 0, themes: 0, ok: {}, speciaux: 0, faites: [] };
    return fun.week;
  }
  function quetesDeLaSemaine(id) { // 3 quêtes, toujours les mêmes pour une semaine donnée
    let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const pool = QUETES.slice(), out = [];
    while (out.length < 3) { out.push(pool.splice(h % pool.length, 1)[0]); h = Math.floor(h / 7) + 13; }
    return out;
  }
  function renderQuetes() {
    const fun = loadFun(), w = semaine(fun);
    $("quests").innerHTML = quetesDeLaSemaine(w.id).map((q) => {
      const v = Math.min(q.val(w), q.but), done = w.faites.includes(q.id);
      return `<div class="quest ${done ? "done" : ""}"><span>${done ? "✅ " : ""}${q.txt}</span><span class="qr">${done ? "+50 XP" : `${v} / ${q.but}`}</span>
        <span class="qbar"><span style="width:${Math.round((v / q.but) * 100)}%"></span></span></div>`;
    }).join("") + `<p class="muted small">Nouvelles quêtes chaque lundi. Chaque quête terminée rapporte 50 XP.</p>`;
  }
  // ---------- compte à rebours ----------
  function renderCountdown() {
    const f = loadFun(), el = $("countdown");
    $("examLabel").value = f.examLabel || ""; $("examDate").value = f.examDate || "";
    if (!f.examDate) { el.hidden = true; return; }
    const j = Math.round((new Date(f.examDate + "T00:00:00") - new Date(dayKey(new Date()) + "T00:00:00")) / 86400000);
    const nom = f.examLabel || "Contrôle";
    el.hidden = j < 0;
    el.textContent = j === 0 ? `📅 ${nom} : c'est aujourd'hui, tu vas assurer !` : j === 1 ? `📅 ${nom} : demain !` : `📅 ${nom} dans ${j} jours`;
  }

  // ---------- clavier maths (écrans tactiles seulement) ----------
  const KB_KEY = "defi-automatismes-clavier";
  const tactile = () => !!window.matchMedia && (window.matchMedia("(pointer: coarse)").matches || (navigator.maxTouchPoints > 0 && !window.matchMedia("(pointer: fine)").matches));
  const clavierMaths = () => { if (!tactile()) return false; try { return localStorage.getItem(KB_KEY) !== "natif"; } catch (e) { return true; } };

  // ---------- thèmes de couleurs ----------
  const THEMES_COULEUR = [
    ["lavande", "Lavande", "linear-gradient(135deg,#6b3fa0,#c86dd7,#ff8fab)"],
    ["peche", "Pêche", "linear-gradient(135deg,#c23a52,#f28482,#f6bd60)"],
    ["matcha", "Matcha", "linear-gradient(135deg,#2f6b4f,#5fa67f,#9cc9a6)"],
    ["neon", "Nuit néon", "linear-gradient(135deg,#7b2ff7,#ff5fcb,#38e1ff)"],
    ["ocean", "Océan", "linear-gradient(135deg,#1f4e79,#4a87c4,#7b5ea7)"],
  ];
  const THEME_KEY = "defi-automatismes-theme";
  const themeActuel = () => { try { return localStorage.getItem(THEME_KEY) || "lavande"; } catch (e) { return "lavande"; } };
  function appliquerTheme(t) {
    if (t === "ocean") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
    try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignoré */ }
    renderSwatches();
  }
  function renderSwatches() {
    const cur = themeActuel();
    $("swatches").innerHTML = THEMES_COULEUR.map(([id, nom, g]) =>
      `<button type="button" class="swatch" data-t="${id}" aria-pressed="${id === cur}"><span class="dot" style="background:${g}"></span>${nom}</button>`).join("");
    $("swatches").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { appliquerTheme(b.dataset.t); jouer("juste", 1); }));
  }

  // ---------- où j'en suis : réussite par thème ----------
  function renderBilan() {
    const f = loadFun();
    const rows = Object.keys(f.tryByTheme).filter((t) => Gen.THEMES[t] && f.tryByTheme[t] > 0)
      .map((t) => ({ t, n: f.tryByTheme[t], r: Math.round(100 * (f.okByTheme[t] || 0) / f.tryByTheme[t]) }))
      .sort((a, b) => a.r - b.r);
    if (!rows.length) { $("bilan").innerHTML = `<p class="muted small">Fais quelques défis : tu verras ici tes points forts et ce qu'il reste à renforcer.</p>`; $("faibleBtn").hidden = true; return; }
    $("bilan").innerHTML = rows.map(({ t, n, r }) => `<div class="bilanrow"><span class="bt">${t}</span>
      <span class="bbar"><span style="width:${r}%" class="${r >= 80 ? "fort" : r >= 50 ? "moyen" : "faible"}"></span></span><span class="br">${r} %</span></div>`).join("")
      + `<p class="muted small">Calculé sur toutes tes réponses. Les thèmes en haut sont ceux à renforcer en priorité.</p>`;
    const faible = rows.find((x) => x.n >= 5 && x.r < 80);
    $("faibleBtn").hidden = !faible;
    if (faible) { $("faibleBtn").textContent = `S'entraîner sur « ${faible.t} »`; $("faibleBtn").onclick = () => start(faible.t); }
  }
  // ---------- révision avant contrôle ----------
  function renderRevision() {
    $("revThemes").innerHTML = Object.keys(Gen.THEMES).map((t) => `<label class="chk"><input type="checkbox" value="${t}"><span>${t}</span></label>`).join("");
    const maj = () => { $("revBtn").disabled = !$("revThemes").querySelectorAll("input:checked").length; };
    $("revThemes").querySelectorAll("input").forEach((i) => i.addEventListener("change", maj)); maj();
  }
  // ---------- sauvegarde / restauration (changer de téléphone, sans serveur) ----------
  const KEYS = [STORE_KEY, PROG_KEY, FUN_KEY, "defi-automatismes-theme", "defi-automatismes-son"];
  function exporter() {
    const data = {}; KEYS.forEach((k) => { try { const v = localStorage.getItem(k); if (v !== null) data[k] = v; } catch (e) { /* ignoré */ } });
    if (data[PROG_KEY]) { try { const pr = JSON.parse(data[PROG_KEY]); pr.vus = []; data[PROG_KEY] = JSON.stringify(pr); } catch (e) { /* ignoré */ } } // allège le code
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
    $("saveCode").value = code; $("saveCode").select();
    const ok = () => { $("saveMsg").textContent = "Code copié ! Garde-le (dans tes notes par exemple) et colle-le sur ton nouveau téléphone."; };
    const ko = () => { $("saveMsg").textContent = "Copie ce code (il est sélectionné) et garde-le précieusement."; };
    try { navigator.clipboard.writeText(code).then(ok, ko); } catch (e) { ko(); }
  }
  function importer() {
    try {
      const data = JSON.parse(decodeURIComponent(escape(atob($("saveCode").value.trim()))));
      Object.entries(data).forEach(([k, v]) => { if (KEYS.includes(k)) localStorage.setItem(k, v); });
      $("saveMsg").textContent = "Progression restaurée ✔"; location.reload();
    } catch (e) { $("saveMsg").textContent = "Ce code ne fonctionne pas. Vérifie que tu l'as copié en entier."; }
  }

  function renderXp() {
    const f = loadFun(), L = niveau(f.xp), lo = seuil(L), hi = seuil(L + 1);
    const today = load().some((h) => h.mode.startsWith("Défi") && dayKey(h.date) === dayKey(new Date()));
    const xpHtml = `<div class="lvl"><div class="lvlnum">${L}</div><div><div class="lvltitle">${titre(L)}</div>
      <div class="lvlsub">Niveau ${L} · ${f.xp} XP · encore ${hi - f.xp} XP pour le niveau ${L + 1}</div></div></div>
      <div class="xpbar"><div style="width:${Math.round(((f.xp - lo) / (hi - lo)) * 100)}%"></div></div>
      ${today ? '<span class="done-today">✅ Défi du jour fait aujourd\'hui</span>' : ""}`;
    $("xpCard").innerHTML = xpHtml; $("xpCard2").innerHTML = xpHtml;
    const nb = f.badges.length, tb = document.querySelector('#tabbar [data-go="badges"]');
    if (tb) tb.dataset.count = nb ? String(nb) : "";
    $("defiBtn").classList.toggle("pulse", !today);
    $("badgeCount").textContent = `${f.badges.length} / ${BADGES.length}`;
    $("badges").innerHTML = BADGES.map((b) => `<div class="badge ${f.badges.includes(b.id) ? "" : "locked"}" title="${b.desc}"><span class="ico">${b.ico}</span><b>${b.nom}</b><br><span class="muted">${b.desc}</span></div>`).join("");
  }

  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const dayKey = (d) => {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  };

  function streak(hist) {
    const days = new Set(hist.map((h) => dayKey(h.date)));
    let n = 0;
    const d = new Date();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1); // la série continue si on n'a pas encore joué aujourd'hui
    while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // ---------- accueil ----------
  function renderHome() {
    $("hello").textContent = PRENOM ? `Salut ${PRENOM} !` : "Salut !";
    const hist = load();
    const defis = hist.filter((h) => h.mode.startsWith("Défi"));
    const best = defis.filter((h) => h.score === h.total).sort((a, b) => a.time - b.time)[0];
    const bestDefi = defis.slice().sort((x, y) => y.score / y.total - x.score / x.total)[0];
    const bestScore = bestDefi ? `${bestDefi.score}/${bestDefi.total}` : null;
    const s = streak(hist);
    const prog = loadProg();
    const jour = prog.joursFaits + 1;
    $("defiInfo").textContent = jour <= Gen.NB_JOURS && Gen.programmeActif()
      ? `Programme de la semaine : jour ${jour} / ${Gen.NB_JOURS}`
      : "10 questions nouvelles · chrono";
    $("revoirInfo").hidden = !prog.aRevoir.length;
    $("revoirInfo").textContent = prog.aRevoir.length === 1
      ? "1 question ratée reviendra dans ton prochain défi."
      : `${prog.aRevoir.length} questions ratées reviendront dans tes prochains défis (${MAX_REVISIONS} maximum par séance).`;
    renderXp();
    renderSwatches();
    renderBilan();
    renderQuetes();
    renderCountdown();
    $("chronoInfo").textContent = loadFun().chronoBest ? `Ton record : ${loadFun().chronoBest} bonnes réponses en 60 s` : "Un maximum de bonnes réponses en 60 secondes";
    $("stats").innerHTML = `
      <div class="stat"><span class="bignum">${s}</span><span class="muted">jour${s > 1 ? "s" : ""} d'affilée</span></div>
      <div class="stat"><span class="bignum">${bestScore === null ? "–" : bestScore}</span><span class="muted">meilleur défi</span></div>
      <div class="stat"><span class="bignum">${best ? fmtTime(best.time) : "–"}</span><span class="muted">record sans faute</span></div>`;

    $("themes").innerHTML = Object.keys(Gen.THEMES)
      .map((t) => `<button type="button" class="theme" data-theme="${t}">${t}</button>`).join("");
    $("themes").querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => start(b.dataset.theme)));

    if (!hist.length) {
      $("history").innerHTML = `<p class="muted">Pas encore de séance. Lance ton premier défi !</p>`;
    } else {
      $("history").innerHTML = `<table><thead><tr><th>Date</th><th>Séance</th><th>Score</th><th>Temps</th></tr></thead><tbody>${
        hist.slice(-10).reverse().map((h) => `<tr><td>${new Date(h.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</td><td>${h.mode}</td><td>${h.score}/${h.total}</td><td>${fmtTime(h.time)}</td></tr>`).join("")
      }</tbody></table>`;
    }
    show("home");
  }

  // ---------- quiz ----------
  let state = null;
  let timerId = null;

  const CHRONO_THEMES = ["Carrés", "Fractions", "Nombres négatifs", "Puissances", "Exponentielle", "Limites", "Dérivées", "Équations", "Nombres complexes"];
  function start(mode, opts = {}) {
    const prog = loadProg();
    const avoid = new Set(prog.vus);
    let qs, jour = null;
    if (mode === "Défi du jour" && prog.joursFaits < Gen.NB_JOURS && Gen.programmeActif()) {
      jour = prog.joursFaits + 1;
      qs = Gen.programme(jour);
    } else if (mode === "Défi du jour") {
      qs = Gen.defiDuJour(avoid);
    } else if (mode === "Révision") {
      const ts = opts.themes; qs = [];
      ts.forEach((t, k) => { const n = Math.floor(20 / ts.length) + (k < 20 % ts.length ? 1 : 0); if (n) qs.push(...Gen.serieTheme(t, n, avoid)); });
      qs = qs.sort(() => Math.random() - 0.5);
    } else if (mode === "Défi du prof") {
      const ts = opts.themes; qs = [];
      ts.forEach((t, k) => { const n = Math.floor(opts.n / ts.length) + (k < opts.n % ts.length ? 1 : 0); if (n) qs.push(...Gen.serieTheme(t, n, avoid)); });
      qs = qs.sort(() => Math.random() - 0.5);
    } else if (mode === "Chrono") {
      qs = [Gen.fresh(Gen.THEMES[pickOne(CHRONO_THEMES)], avoid)];
    } else {
      qs = Gen.serieTheme(mode, 10, avoid);
    }
    // Les questions ratées précédemment reviennent en début de séance
    const prompts = new Set(qs.map((q) => q.prompt));
    const revisions = prog.aRevoir
      .filter((q) => mode !== "Chrono" && mode !== "Révision" && mode !== "Défi du prof" && (mode === "Défi du jour" || q.theme === mode) && !prompts.has(q.prompt))
      .slice(0, MAX_REVISIONS)
      .map((q) => ({ ...Gen.revive(q), review: true }));
    qs = [...revisions, ...qs];
    state = { mode, jour, qs, i: 0, score: 0, errors: [], reussiesRevues: 0, nbRevues: revisions.length, t0: Date.now(), answered: false, combo: 0, maxCombo: 0, xpGain: 0, okThemes: {}, tryThemes: {}, chrono: mode === "Chrono", avoid, done: false, opts, hint: false };
    $("combo").textContent = "";
    clearInterval(timerId);
    timerId = setInterval(() => {
      const el = Math.floor((Date.now() - state.t0) / 1000);
      if (state.chrono) {
        const reste = Math.max(0, 60 - el);
        $("qTimer").textContent = fmtTime(reste);
        $("qTimer").classList.toggle("urgent", reste <= 10);
        $("qBar").style.width = `${((Date.now() - state.t0) / 600)}%`;
        if (reste <= 0 && !state.done) finish();
      } else $("qTimer").textContent = fmtTime(el);
    }, 250);
    $("qTimer").textContent = "0:00";
    show("quiz");
    renderQuestion();
  }

  function renderQuestion() {
    const q = state.qs[state.i];
    state.answered = false;
    $("qTheme").textContent = q.review ? `À revoir · ${q.theme}` : q.theme;
    $("qTheme").classList.toggle("review", !!q.review);
    if (state.chrono) $("qCount").textContent = `⏱️ Contre-la-montre · ${state.score} juste${state.score > 1 ? "s" : ""}`;
    else {
      $("qCount").textContent = `Question ${state.i + 1} / ${state.qs.length}`;
      $("qBar").style.width = `${(state.i / state.qs.length) * 100}%`;
    }
    $("qPrompt").innerHTML = q.prompt;
    $("feedback").hidden = true;
    $("nextBtn").hidden = true;
    state.hint = false;
    $("hintBox").hidden = true;
    $("hintBtn").hidden = !!state.chrono;
    $("hintBtn").disabled = false;
    $("keypad").hidden = true;
    $("kbToggle").hidden = true;

    if (q.type === "input") {
      $("inputForm").hidden = false;
      $("inputHelp").hidden = false;
      $("choices").hidden = true;
      const inp = $("answerInput");
      inp.value = "";
      inp.disabled = false;
      $("inputForm").querySelector("button").disabled = false;
      const kb = clavierMaths();
      inp.readOnly = kb;
      inp.setAttribute("inputmode", kb ? "none" : "text");
      $("keypad").hidden = !kb;
      $("inputForm").querySelector("button").hidden = kb;
      $("inputHelp").hidden = kb;
      $("kbToggle").hidden = !tactile();
      $("kbToggle").textContent = kb ? "⌨️ Utiliser le clavier du téléphone" : "🔢 Utiliser le clavier maths";
      if (!kb) setTimeout(() => inp.focus(), 50);
    } else {
      $("inputForm").hidden = true;
      $("inputHelp").hidden = true;
      $("choices").hidden = false;
      $("choices").innerHTML = q.choices
        .map((c, k) => `<button type="button" class="choice" data-k="${k}">${c.html}</button>`).join("");
      $("choices").querySelectorAll("button").forEach((b) =>
        b.addEventListener("click", () => answerChoice(Number(b.dataset.k))));
    }
  }

  function feedback(ok, html, court) {
    const f = $("feedback");
    $("keypad").hidden = true; $("kbToggle").hidden = true; $("hintBtn").hidden = true;
    if (state.chrono) {
      f.className = "feedback " + (ok ? "ok" : "ko");
      f.innerHTML = ok ? "<p><b>✔ Juste !</b></p>" : `<p><b>✘</b> Réponse : ${court}</p>`;
      f.hidden = false; $("nextBtn").hidden = true;
      setTimeout(() => { if (!state.done) next(); }, ok ? 450 : 1300);
      return;
    }
    f.className = "feedback " + (ok ? "ok" : "ko");
    f.innerHTML = html;
    f.hidden = false;
    $("nextBtn").hidden = false;
    $("nextBtn").textContent = state.i + 1 < state.qs.length ? "Suivant" : "Voir mon résultat";
    $("nextBtn").focus();
  }

  function record(ok, q, given) {
    state.answered = true;
    state.tryThemes[q.theme] = (state.tryThemes[q.theme] || 0) + 1;
    if (ok) {
      state.score++;
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      const gain = (state.hint ? 5 : 10) + (state.combo >= 3 ? 5 : 0) + (q.review ? 5 : 0);
      state.xpGain += gain;
      state.okThemes[q.theme] = (state.okThemes[q.theme] || 0) + 1;
      floatXp(gain, $("qPrompt"));
      anim(document.querySelector("#quiz .card"), "pop");
      if (state.combo === 5 || state.combo === 10) confetti(60);
      if (state.combo === 10) jouer("serie10");
      else if (state.combo === 5) jouer("serie5");
      else jouer("juste", state.combo);
    } else {
      state.errors.push({ q, given });
      state.combo = 0;
      jouer("faux");
      anim(document.querySelector("#quiz .card"), "shake");
    }
    $("combo").textContent = state.combo >= 2 ? `🔥 ×${state.combo}` : "";
    if (state.combo >= 2) anim($("combo"), "bump");
    // Mise à jour de la liste « à revoir »
    const prog = loadProg();
    const idx = prog.aRevoir.findIndex((r) => r.prompt === q.prompt);
    if (ok && idx >= 0) { prog.aRevoir.splice(idx, 1); if (q.review) state.reussiesRevues++; }
    if (!ok && idx < 0) prog.aRevoir.push(Gen.serialize(q));
    if (!ok && idx >= 0) { const [r] = prog.aRevoir.splice(idx, 1); prog.aRevoir.push(r); } // repasse en fin de file
    saveProg(prog);
  }

  function answerInput(e) {
    e.preventDefault();
    if (state.answered) return;
    const q = state.qs[state.i];
    const p = Gen.parseAnswer($("answerInput").value);
    if (!p) {
      const f = $("feedback");
      f.className = "feedback info";
      f.innerHTML = "Je n'ai pas compris ta réponse. Écris un nombre entier, un décimal ou une fraction comme <b>3/4</b>.";
      f.hidden = false;
      return;
    }
    $("answerInput").disabled = true;
    $("inputForm").querySelector("button").disabled = true;
    const ok = Gen.sameValue(p, q.answer);
    const good = q.display || Gen.frac(q.answer.n, q.answer.d);
    record(ok, q, Gen.frac(p.n, p.d));
    if (state.chrono) return feedback(ok, "", good);
    if (ok) {
      const note = q.theme === "Fractions" && !Gen.isReduced(p) && p.d !== 1
        ? `<p class="small">Pense à simplifier : la forme irréductible est ${good}.</p>` : "";
      feedback(true, `<p><b>${state.combo >= 3 ? `🔥 Série de ${state.combo} ! ` : ""}${pickOne(BRAVO)}</b></p>${note}<p class="small">${q.explain}</p>`);
    } else {
      feedback(false, `<p><b>${pickOne(OUPS)}</b> La bonne réponse est ${good}.</p><p class="small">${q.explain}</p>`);
    }
  }

  function answerChoice(k) {
    if (state.answered) return;
    const q = state.qs[state.i];
    const c = q.choices[k];
    const btns = $("choices").querySelectorAll("button");
    btns.forEach((b, j) => {
      b.disabled = true;
      if (q.choices[j].correct) b.classList.add("good");
    });
    if (!c.correct) btns[k].classList.add("bad");
    record(c.correct, q, c.html);
    if (state.chrono) return feedback(c.correct, "", q.choices.find((x) => x.correct).html);
    if (c.correct) feedback(true, `<p><b>${state.combo >= 3 ? `🔥 Série de ${state.combo} ! ` : ""}${pickOne(BRAVO)}</b></p><p class="small">${q.explain}</p>`);
    else feedback(false, `<p><b>${pickOne(OUPS)}</b> ${c.why || ""}</p><p class="small">${q.explain}</p>`);
  }

  function next() {
    if (state.done) return;
    if (state.chrono) state.qs.push(Gen.fresh(Gen.THEMES[pickOne(CHRONO_THEMES)], state.avoid));
    state.i++;
    if (state.i < state.qs.length) renderQuestion();
    else finish();
  }

  function finish() {
    if (state.done) return;
    state.done = true;
    clearInterval(timerId);
    $("qTimer").classList.remove("urgent");
    const time = state.chrono ? 60 : Math.floor((Date.now() - state.t0) / 1000);
    if (state.chrono) state.qs = state.qs.slice(0, state.i + (state.answered ? 1 : 0));
    const total = state.qs.length;
    const hist = load();
    const prevBest = hist.filter((h) => h.mode.startsWith(state.mode === "Défi du jour" ? "Défi" : state.mode) && h.score === h.total).sort((a, b) => a.time - b.time)[0];
    const label = state.jour ? `Défi · jour ${state.jour}` : state.mode === "Chrono" ? "Contre-la-montre" : state.mode;

    hist.push({ date: new Date().toISOString(), mode: label, score: state.score, total, time });
    save(hist);
    const prog = loadProg();
    if (state.jour && state.jour === prog.joursFaits + 1) prog.joursFaits = state.jour;
    prog.vus.push(...state.qs.map((q) => q.prompt));
    saveProg(prog);

    // Points, niveau et badges
    const fun = loadFun();
    const L0 = niveau(fun.xp);
    if (state.score === total) state.xpGain += 20;
    fun.xp += state.xpGain;
    fun.totalOk += state.score;
    fun.bestCombo = Math.max(fun.bestCombo, state.maxCombo);
    if (state.mode !== "Défi du jour" && !fun.themes.includes(state.mode)) fun.themes.push(state.mode);
    for (const [t, n] of Object.entries(state.okThemes)) fun.okByTheme[t] = (fun.okByTheme[t] || 0) + n;
    for (const [t, n] of Object.entries(state.tryThemes)) fun.tryByTheme[t] = (fun.tryByTheme[t] || 0) + n;
    const ancienRecord = fun.chronoBest;
    const w = semaine(fun);
    if (state.mode === "Défi du jour") w.defis++;
    if (state.chrono) w.chrono++;
    if (Gen.THEMES[state.mode]) w.themes++;
    if (state.mode === "Révision" || state.mode === "Défi du prof") w.speciaux++;
    w.combo = Math.max(w.combo, state.maxCombo);
    for (const [t, n] of Object.entries(state.okThemes)) w.ok[t] = (w.ok[t] || 0) + n;
    w.xp += state.xpGain;
    const quetesFinies = quetesDeLaSemaine(w.id).filter((q) => !w.faites.includes(q.id) && q.val(w) >= q.but);
    quetesFinies.forEach((q) => { w.faites.push(q.id); state.xpGain += 50; fun.xp += 50; });
    if (state.chrono) fun.chronoBest = Math.max(fun.chronoBest, state.score);
    const ctx = { mode: state.mode, hist, fun, score: state.score, total, time, maxCombo: state.maxCombo, reussiesRevues: state.reussiesRevues, streak: streak(hist) };
    const nouveaux = BADGES.filter((b) => !fun.badges.includes(b.id) && b.test(ctx));
    fun.badges.push(...nouveaux.map((b) => b.id));
    saveFun(fun);
    const L1 = niveau(fun.xp);
    const pct = state.score / total;
    const nbStars = state.chrono ? (state.score >= 15 ? 3 : state.score >= 10 ? 2 : state.score >= 5 ? 1 : 0)
      : pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.4 ? 1 : 0;
    $("rStars").innerHTML = [0, 1, 2].map((k) => `<span class="${k < nbStars ? "on" : "off"}">★</span>`).join("");
    $("rXp").textContent = `+${state.xpGain} XP${state.score === total ? " (bonus sans faute compris)" : ""}${state.maxCombo >= 3 ? ` · meilleure série : ${state.maxCombo}` : ""}`;
    $("rLevel").innerHTML = (quetesFinies.length ? quetesFinies.map((q) => `<p class="questmsg">🎁 Quête terminée : ${q.txt} (+50 XP)</p>`).join("") : "") + (L1 > L0 ? `<div class="levelup">🎉 Niveau ${L1} atteint : ${titre(L1)} !</div>` : "");
    $("rBadges").innerHTML = nouveaux.length
      ? `<h2>Nouveau${nouveaux.length > 1 ? "x" : ""} badge${nouveaux.length > 1 ? "s" : ""} !</h2><div class="badges">${nouveaux.map((b) => `<div class="badge new"><span class="ico">${b.ico}</span><b>${b.nom}</b><br><span class="muted">${b.desc}</span></div>`).join("")}</div>`
      : "";
    const recordChrono = state.chrono && state.score > ancienRecord && state.score > 0;
    if ((state.chrono ? recordChrono || state.score >= 10 : pct >= 0.8) || L1 > L0 || nouveaux.length) { setTimeout(() => confetti(), 250); jouer("victoire"); }

    $("qBar").style.width = "100%";
    $("rTitle").textContent = state.score === total ? "Sans faute !" : state.score >= total * 0.7 ? "Bien joué !" : "C'est en s'entraînant qu'on progresse !";
    $("rScore").textContent = `${state.score}/${total}`;
    $("rTime").textContent = fmtTime(time);
    let msg = "";
    if (state.score === total && (!prevBest || time < prevBest.time)) msg = "Nouveau record de temps sans faute 🎉";
    else if (state.score === total) msg = `Ton record sans faute reste ${fmtTime(prevBest.time)}. Essaie de le battre demain !`;
    else msg = "Relis les corrections ci-dessous, puis réessaie demain : tu verras la différence.";
    if (state.nbRevues) msg += ` Questions à revoir réussies : ${state.reussiesRevues} sur ${state.nbRevues}.`;
    if (state.errors.length) msg += " Les questions ratées reviendront au prochain défi.";
    if (state.chrono) {
      $("rTitle").textContent = `⏱️ ${state.score} bonne${state.score > 1 ? "s" : ""} réponse${state.score > 1 ? "s" : ""} en 60 s`;
      msg = recordChrono ? "Nouveau record ! 🎉" : ancienRecord ? `Ton record : ${ancienRecord}. Tu y es presque !` : "Premier essai : relance pour battre ton score !";
      if (state.errors.length) msg += " Les questions ratées reviendront dans ton prochain défi.";
    }
    $("rMsg").textContent = msg;

    $("rErrors").innerHTML = state.errors.length
      ? `<h2>À revoir</h2>${state.errors.map((e) => `
          <div class="errcard">
            <p class="chip">${e.q.theme}</p>
            <p class="prompt small">${e.q.prompt}</p>
            <p class="small"><span class="muted">Ta réponse :</span> ${e.given}</p>
            <p class="small">${e.q.explain}</p>
          </div>`).join("")}`
      : "";
    show("result");
  }

  // ---------- fiche rappel ----------
  function renderSquares() {
    $("squares").innerHTML = Array.from({ length: 15 }, (_, i) => i + 1)
      .map((n) => `<span>${n}<sup>2</sup> = <b>${n * n}</b></span>`).join("");
  }
  function openRappel() {
    const d = $("rappel");
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  }
  function closeRappel() {
    const d = $("rappel");
    if (typeof d.close === "function") d.close(); else d.removeAttribute("open");
  }

  // ---------- branchements ----------
  $("inputForm").addEventListener("submit", answerInput);
  $("nextBtn").addEventListener("click", next);
  $("defiBtn").addEventListener("click", () => start("Défi du jour"));
  $("againBtn").addEventListener("click", () => start(state.mode, state.opts));
  $("backBtn").addEventListener("click", renderHome);
  $("homeBtn").addEventListener("click", () => { clearInterval(timerId); if (state) state.done = true; renderHome(); goTab("jouer"); });
  $("rappelBtn").addEventListener("click", openRappel);
  $("chronoBtn").addEventListener("click", () => start("Chrono"));
  $("hintBtn").addEventListener("click", () => {
    if (!state || state.answered) return;
    state.hint = true; $("hintBox").innerHTML = "💡 " + indice(state.qs[state.i]); $("hintBox").hidden = false; $("hintBtn").hidden = true;
  });
  $("keypad").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.k, inp = $("answerInput");
    if (k === "ok") { $("inputForm").requestSubmit ? $("inputForm").requestSubmit() : answerInput(new Event("submit")); return; }
    inp.value = k === "del" ? inp.value.slice(0, -1) : inp.value + k;
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { /* ignoré */ }
  }));
  $("kbToggle").addEventListener("click", () => {
    try { localStorage.setItem(KB_KEY, clavierMaths() ? "natif" : "maths"); } catch (e) { /* ignoré */ }
    const q = state.qs[state.i]; const v = $("answerInput").value; renderQuestion(); $("answerInput").value = v; void q;
  });
  $("profForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const r = lireCode($("profCode").value);
    if (!r) { $("profMsg").textContent = "Ce code n'existe pas. Vérifie-le avec ton prof."; return; }
    $("profMsg").textContent = ""; $("profCode").value = "";
    start("Défi du prof", r);
  });
  $("examSave").addEventListener("click", () => { const f = loadFun(); f.examDate = $("examDate").value; f.examLabel = $("examLabel").value.trim(); saveFun(f); renderCountdown(); $("examSave").textContent = "Enregistré ✔"; setTimeout(() => { $("examSave").textContent = "Enregistrer"; }, 1500); });
  $("examClear").addEventListener("click", () => { const f = loadFun(); f.examDate = ""; f.examLabel = ""; saveFun(f); renderCountdown(); });
  $("closeCours").addEventListener("click", fermerCours);
  $("coursDlg").addEventListener("click", (e) => { if (e.target === $("coursDlg")) fermerCours(); });
  $("coursGo").addEventListener("click", () => { fermerCours(); if (coursTheme && Gen.THEMES[coursTheme]) start(coursTheme); });
  renderCours();
  $("revBtn").addEventListener("click", () => {
    const ts = [...$("revThemes").querySelectorAll("input:checked")].map((i) => i.value);
    if (ts.length) start("Révision", { themes: ts });
  });
  $("exportBtn").addEventListener("click", exporter);
  $("importBtn").addEventListener("click", importer);
  renderRevision();
  // Pas d'installation : on retire un éventuel service worker installé par une version précédente
  if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
  const basculerSon = () => {
    sonOn = !sonOn;
    try { localStorage.setItem(SON_KEY, sonOn ? "on" : "off"); } catch (e) { /* ignoré */ }
    majSonBtn(); if (sonOn) jouer("juste", 1);
  };
  $("sonBtn").addEventListener("click", basculerSon);
  $("sonBtn2").addEventListener("click", basculerSon);
  document.querySelectorAll("#tabbar button").forEach((b) => b.addEventListener("click", () => goTab(b.dataset.go)));
  $("goRevBtn").addEventListener("click", () => { goTab("themes"); setTimeout(() => $("revTitle").scrollIntoView({ behavior: "smooth" }), 50); });
  majSonBtn();
  $("closeRappel").addEventListener("click", closeRappel);
  $("rappel").addEventListener("click", (e) => { if (e.target === $("rappel")) closeRappel(); });

  renderSquares();
  renderHome();
  goTab("jouer");
})();
