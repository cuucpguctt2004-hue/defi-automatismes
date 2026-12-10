/* Générateurs de questions – Défi Automatismes
   Chaque générateur renvoie un objet :
   { theme, prompt (HTML), type: 'input' | 'qcm',
     answer: {n, d}            (pour 'input')
     choices: [{html, correct, why, fn}]  (pour 'qcm' ; fn sert aux tests)
     explain (HTML) }
*/
(function (root) {
  "use strict";

  // ---------- outils ----------
  const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const reduce = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const MINUS = "−";

  const num = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
  const frac = (n, d) => {
    const r = { n, d };
    if (r.d === 1) return num(r.n);
    const sign = r.n * r.d < 0 ? MINUS : "";
    return `${sign}<span class="frac"><span>${Math.abs(r.n)}</span><span>${Math.abs(r.d)}</span></span>`;
  };
  const sup = (e) => `<sup>${num(e)}</sup>`;
  const pow = (base, e) => `${base}${sup(e)}`;

  // Monôme a·x (a entier non nul) : "x", "3x", "−x"
  const mono = (a, v = "x") => (a === 1 ? v : a === -1 ? MINUS + v : num(a) + v);
  // Polynôme c2·x² + c1·x + c0
  const poly = (c2, c1, c0) => {
    const terms = [];
    if (c2) terms.push({ c: c2, s: "x<sup>2</sup>" });
    if (c1) terms.push({ c: c1, s: "x" });
    if (c0) terms.push({ c: c0, s: "" });
    if (!terms.length) return "0";
    return terms.map((t, i) => {
      const abs = Math.abs(t.c);
      const body = t.s ? (abs === 1 ? t.s : abs + t.s) : String(abs);
      if (i === 0) return (t.c < 0 ? MINUS : "") + body;
      return (t.c < 0 ? ` ${MINUS} ` : " + ") + body;
    }).join("");
  };
  // Binôme a·x + b
  const lin = (a, b) => `${mono(a)}${b < 0 ? ` ${MINUS} ` + Math.abs(b) : " + " + b}`;
  const sq = (inner) => `(${inner})<sup>2</sup>`;
  // carré d'un monôme : x² ou (3x)²
  const sqm = (a) => (a === 1 ? "x<sup>2</sup>" : `(${mono(a)})<sup>2</sup>`);

  const qcm = (theme, prompt, correct, distractors, explain) => {
    const seen = new Set([correct.html]);
    const ds = [];
    for (const d of distractors) {
      if (!seen.has(d.html)) { seen.add(d.html); ds.push(d); }
    }
    return {
      theme, prompt, type: "qcm", explain,
      choices: shuffle([{ ...correct, correct: true }, ...ds.slice(0, 3).map((d) => ({ ...d, correct: false }))]),
    };
  };

  // ---------- 1. Carrés ----------
  function carres() {
    if (Math.random() < 0.5) {
      const n = pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 20, 25]);
      return {
        theme: "Carrés", type: "input",
        prompt: `Calcule ${pow(n, 2)}`,
        answer: { n: n * n, d: 1 },
        explain: `${pow(n, 2)} = ${n} × ${n} = ${n * n}`,
      };
    }
    const n = pick([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    return {
      theme: "Carrés", type: "input",
      prompt: `${n * n} est le carré de quel nombre positif ?`,
      answer: { n, d: 1 },
      explain: `${n} × ${n} = ${n * n}, donc ${n * n} = ${pow(n, 2)}. Repérer les carrés t'aidera à factoriser !`,
    };
  }

  // ---------- 2. Fractions ----------
  const DENS = [2, 3, 4, 5, 6, 8, 10, 12];
  function fractions(p) {
    const op = p ? p.op : pick(["+", "−", "×", "÷"]);
    let a, b, c, d;
    if (p) ({ a, b, c, d } = p);
    else {
      b = pick(DENS); d = pick(DENS);
      while (d === b && (op === "+" || op === "−")) d = pick(DENS);
      a = rnd(1, b + 2); c = rnd(1, d + 2);
      while (a % b === 0) a = rnd(1, b + 2);
      while (c % d === 0) c = rnd(1, d + 2);
      // Résultat négatif autorisé une fois sur trois pour une soustraction
      const negResult = op === "−" && Math.random() < 0.35;
      if (op === "−" && !negResult && a * d < c * b) { [a, b, c, d] = [c, d, a, b]; }
      // Première fraction négative une fois sur quatre
      if (Math.random() < 0.25) a = -a;
    }
    let r, explain;
    if (op === "+" || op === "−") {
      const l = lcm(b, d), A = a * (l / b), C = c * (l / d);
      const N = op === "+" ? A + C : A - C;
      r = reduce(N, l);
      explain = `Même dénominateur (${l}) : ${frac(A, l)} ${op} ${frac(C, l)} = ${frac(N, l)}`;
      if (r.d !== l) explain += ` = ${frac(r.n, r.d)}`;
    } else if (op === "×") {
      r = reduce(a * c, b * d);
      explain = `On multiplie les numérateurs entre eux et les dénominateurs entre eux : ${frac(a * c, b * d)}`;
      if (r.d !== b * d) explain += ` = ${frac(r.n, r.d)}`;
    } else {
      r = reduce(a * d, b * c);
      explain = `Diviser par une fraction, c'est multiplier par son inverse : ${frac(a, b)} × ${frac(d, c)} = ${frac(a * d, b * c)}`;
      if (r.d !== b * c || r.n !== a * d) explain += ` = ${frac(r.n, r.d)}`;
    }
    if (r.n < 0 && !p) explain += ". Attention au signe : le résultat est négatif.";
    return {
      theme: "Fractions", type: "input",
      prompt: `${frac(a, b)} ${op} ${frac(c, d)}`,
      answer: r, explain,
    };
  }

  // ---------- 3. Puissances ----------
  const par = (k) => (k < 0 ? `(${num(k)})` : String(k));
  function puissances(p) {
    const kind = p ? p.kind : pick(["prod", "quot", "powpow", "neg", "zero"]);
    const a = p ? p.a : pick([2, 3, 5, 7, 10]);
    if (kind === "prod") {
      const n = p ? p.n : rnd(2, 5), m = p ? p.m : rnd(2, 5);
      return qcm("Puissances", `${pow(a, n)} × ${pow(a, m)}`,
        { html: pow(a, n + m) },
        [
          { html: pow(a, n * m), why: "On n'a pas multiplié les exposants : pour un produit, on les additionne." },
          { html: pow(a * a, n + m), why: "La base ne change pas : on garde " + a + "." },
          { html: pow(a, Math.abs(n - m) || n + m + 1), why: "Pour un produit, on additionne les exposants." },
          { html: pow(a, n + m + 1), why: "Pour un produit, on additionne les exposants." },
        ],
        `Produit de puissances de même base : on additionne les exposants. ${pow(a, n)} × ${pow(a, m)} = ${a}<sup>${num(n)}+${par(m)}</sup> = ${pow(a, n + m)}`);
    }
    if (kind === "quot") {
      const m = p ? p.m : rnd(2, 4), n = p ? p.n : m + rnd(1, 4);
      return qcm("Puissances", `${pow(a, n)} / ${pow(a, m)}`,
        { html: pow(a, n - m) },
        [
          { html: pow(a, n + m), why: "Pour un quotient, on soustrait les exposants." },
          { html: Number.isInteger(n / m) && n / m !== n - m ? pow(a, n / m) : pow(a, n * m), why: "Pour un quotient, on soustrait les exposants (on ne les divise pas)." },
          { html: pow(1, n - m), why: "La base ne change pas : on garde " + a + "." },
          { html: pow(a, n - m + 1), why: "Pour un quotient, on soustrait les exposants." },
        ],
        `Quotient de puissances de même base : on soustrait les exposants. ${pow(a, n)} / ${pow(a, m)} = ${a}<sup>${n}−${m}</sup> = ${pow(a, n - m)}`);
    }
    if (kind === "powpow") {
      const n = p ? p.n : rnd(2, 4), m = p ? p.m : rnd(2, 3);
      return qcm("Puissances", `(${pow(a, n)})${sup(m)}`,
        { html: pow(a, n * m) },
        [
          { html: pow(a, n + m), why: "Pour une puissance de puissance, on multiplie les exposants." },
          m > 0
            ? { html: pow(a * m, n), why: "On ne multiplie pas la base : on multiplie les exposants." }
            : { html: pow(a, -n * m), why: "Attention au signe : on multiplie les exposants, et " + n + " × " + par(m) + " est négatif." },
          { html: pow(a, n * m + 1), why: "Pour une puissance de puissance, on multiplie les exposants." },
        ],
        `Puissance de puissance : on multiplie les exposants. (${pow(a, n)})${sup(m)} = ${a}<sup>${n}×${par(m)}</sup> = ${pow(a, n * m)}`);
    }
    if (kind === "neg") {
      const b = pick([2, 3, 4, 5, 10]), n = b === 10 ? rnd(1, 3) : rnd(2, 3);
      const v = Math.pow(b, n);
      return qcm("Puissances", `${pow(b, -n)}`,
        { html: frac(1, v), fn: () => 1 / v },
        [
          { html: num(-v), why: "Un exposant négatif ne rend pas le nombre négatif : il le fait passer sous la barre de fraction." },
          { html: num(-b * n), why: "Un exposant négatif fait passer sous la barre de fraction : a<sup>−n</sup> = 1/a<sup>n</sup>." },
          { html: frac(1, b * n), why: `${pow(b, n)} = ${Array(n).fill(b).join(" × ")}, pas ${b} × ${n}.` },
          { html: frac(-1, v), why: "Le résultat reste positif : a<sup>−n</sup> = 1/a<sup>n</sup>, sans signe moins." },
        ],
        `Un exposant négatif fait passer sous la barre de fraction : ${pow(b, -n)} = 1 / ${pow(b, n)} = ${frac(1, v)}`);
    }
    // zero
    const b = pick([2, 3, 5, 7, 10, 12, 25]);
    return qcm("Puissances", `${pow(b, 0)}`,
      { html: "1" },
      [
        { html: "0", why: "Tout nombre non nul à la puissance 0 vaut 1." },
        { html: String(b), why: "Tout nombre non nul à la puissance 0 vaut 1." },
        { html: MINUS + "1", why: "Tout nombre non nul à la puissance 0 vaut 1." },
      ],
      `Pour tout nombre a non nul, a<sup>0</sup> = 1. Donc ${pow(b, 0)} = 1.`);
  }

  // ---------- 4. Notation scientifique ----------
  const fmtFR = (x) => {
    // évite les erreurs d'arrondi binaires
    const s = Number(x.toPrecision(12));
    return s.toLocaleString("fr-FR", { maximumFractionDigits: 10, useGrouping: true });
  };
  function scientifique(p) {
    const m = p ? p.m : pick([2, 3, 4, 5, 6, 7, 8, 9, 1.5, 2.5, 4.5, 7.2]);
    let e = p ? p.e : pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
    const x = m * Math.pow(10, e);
    const mStr = String(m).replace(".", ",");
    const sci = (k) => `${mStr} × 10${sup(k)}`;
    return qcm("Notation scientifique", `Écris ${fmtFR(x)} en notation scientifique`,
      { html: sci(e) },
      [
        { html: sci(-e), why: e < 0 ? "Un nombre plus petit que 1 a un exposant négatif." : "Un grand nombre a un exposant positif." },
        { html: sci(e + 1), why: "Compte bien de combien de rangs la virgule se déplace." },
        { html: sci(e - 1), why: "Compte bien de combien de rangs la virgule se déplace." },
      ],
      `On place la virgule après le premier chiffre non nul (${mStr}), puis on compte de combien de rangs elle s'est déplacée : ${fmtFR(x)} = ${sci(e)}.`);
  }

  // ---------- 5. Développer ----------
  function developper(p) {
    const a = p ? p.a : pick([1, 2, 2, 3, 3, 4, 5]);
    const b = p ? p.b : rnd(1, 9) * (Math.random() < 0.5 ? 1 : -1);
    const kind = p ? p.kind : Math.random() < 0.75 ? "carre" : "diff";
    if (kind === "carre") {
      const target = (x) => (a * x + b) ** 2;
      const correct = { html: poly(a * a, 2 * a * b, b * b), fn: (x) => a * a * x * x + 2 * a * b * x + b * b };
      const forgotCoef = a > 1
        ? { html: poly(a, 2 * a * b, b * b), fn: (x) => a * x * x + 2 * a * b * x + b * b,
            why: `Attention : (${mono(a)})<sup>2</sup> = ${mono(a)} × ${mono(a)} = ${a * a}x<sup>2</sup>, et non ${a}x<sup>2</sup>. Le nombre devant le x est lui aussi au carré !` }
        : { html: poly(1, b, b * b), fn: (x) => x * x + b * x + b * b,
            why: "Le double produit vaut 2 × a × b : n'oublie pas le 2." };
      return qcm("Développer", `Développe ${sq(lin(a, b))}`,
        correct,
        [
          forgotCoef,
          { html: poly(a * a, 0, b * b), fn: (x) => a * a * x * x + b * b,
            why: "Il manque le double produit 2ab : (a + b)<sup>2</sup> n'est pas égal à a<sup>2</sup> + b<sup>2</sup>." },
          { html: poly(a * a, a * b, b * b), fn: (x) => a * a * x * x + a * b * x + b * b,
            why: "Le terme du milieu est 2 × a × b : n'oublie pas le 2." },
          { html: poly(a * a, -2 * a * b, b * b), fn: (x) => a * a * x * x - 2 * a * b * x + b * b,
            why: "Attention au signe du double produit." },
        ],
        `${sq(lin(a, b))} = ${sqm(a)} ${b < 0 ? MINUS : "+"} 2 × ${mono(a)} × ${Math.abs(b)} + ${Math.abs(b)}<sup>2</sup> = ${poly(a * a, 2 * a * b, b * b)}`,
      );
    }
    const B = Math.abs(b);
    return qcm("Développer", `Développe (${lin(a, B)})(${lin(a, -B)})`,
      { html: poly(a * a, 0, -B * B), fn: (x) => a * a * x * x - B * B },
      [
        { html: poly(a * a, 0, B * B), fn: (x) => a * a * x * x + B * B, why: "(a + b)(a − b) = a<sup>2</sup> − b<sup>2</sup> : c'est un moins." },
        a > 1
          ? { html: poly(a, 0, -B * B), fn: (x) => a * x * x - B * B, why: `(${mono(a)})<sup>2</sup> = ${a * a}x<sup>2</sup> : le nombre devant le x est aussi au carré !` }
          : { html: poly(1, -2 * B, -B * B), fn: (x) => x * x - 2 * B * x - B * B, why: "Les termes en x s'annulent : (a + b)(a − b) = a<sup>2</sup> − b<sup>2</sup>." },
        { html: poly(a * a, -2 * a * B, -B * B), fn: (x) => a * a * x * x - 2 * a * B * x - B * B, why: "Les termes en x s'annulent : il ne reste que a<sup>2</sup> − b<sup>2</sup>." },
      ],
      `C'est l'identité (a + b)(a − b) = a<sup>2</sup> − b<sup>2</sup> avec a = ${mono(a)} et b = ${B} : ${sqm(a)} − ${B}<sup>2</sup> = ${poly(a * a, 0, -B * B)}`,
    );
  }

  // ---------- 6. Factoriser ----------
  function factoriser(p) {
    const a = p ? p.a : pick([1, 1, 2, 3, 4, 5]);
    const B = p ? p.B : rnd(1, 9);
    if (p ? p.kind === "diff" : Math.random() < 0.5) {
      // a²x² − B²
      const target = (x) => a * a * x * x - B * B;
      return qcm("Factoriser", `Factorise ${poly(a * a, 0, -B * B)}`,
        { html: `(${lin(a, -B)})(${lin(a, B)})`, fn: (x) => (a * x - B) * (a * x + B) },
        [
          { html: sq(lin(a, -B)), fn: (x) => (a * x - B) ** 2, why: "(a − b)<sup>2</sup> donne a<sup>2</sup> − 2ab + b<sup>2</sup> : il y aurait un terme en x." },
          { html: `(${lin(a, -B * B)})(${lin(a, B * B)})`, fn: (x) => (a * x - B * B) * (a * x + B * B), why: `${B * B} est le carré de ${B} : il faut prendre ${B}, pas ${B * B}.` },
          a > 1
            ? { html: `(${lin(a * a, -B)})(${lin(a * a, B)})`, fn: (x) => (a * a * x - B) * (a * a * x + B), why: `${a * a}x<sup>2</sup> est le carré de ${a}x : il faut prendre ${a}x.` }
            : { html: sq(lin(1, B)), fn: (x) => (x + B) ** 2, why: "(a + b)<sup>2</sup> donne a<sup>2</sup> + 2ab + b<sup>2</sup> : ici il n'y a pas de terme en x et c'est un moins." },
        ],
        `C'est a<sup>2</sup> − b<sup>2</sup> = (a − b)(a + b) avec a = ${mono(a)} (car ${poly(a * a, 0, 0)} = ${sqm(a)}) et b = ${B} (car ${B * B} = ${B}<sup>2</sup>).`,
      );
    }
    // a²x² ± 2aBx + B²
    const s = p ? p.s : Math.random() < 0.5 ? 1 : -1;
    const b = s * B;
    return qcm("Factoriser", `Factorise ${poly(a * a, 2 * a * b, B * B)}`,
      { html: sq(lin(a, b)), fn: (x) => (a * x + b) ** 2 },
      [
        { html: sq(lin(a, -b)), fn: (x) => (a * x - b) ** 2, why: "Regarde le signe du terme en x : il donne le signe dans la parenthèse." },
        { html: `(${lin(a, -B)})(${lin(a, B)})`, fn: (x) => (a * x - B) * (a * x + B), why: "(a − b)(a + b) donne a<sup>2</sup> − b<sup>2</sup>, sans terme en x." },
        { html: sq(lin(a, 2 * b)), fn: (x) => (a * x + 2 * b) ** 2, why: `Le dernier terme ${B * B} est le carré de ${B} : la parenthèse contient ${B}, pas ${2 * B}.` },
      ],
      `C'est a<sup>2</sup> ${s > 0 ? "+" : MINUS} 2ab + b<sup>2</sup> = (a ${s > 0 ? "+" : MINUS} b)<sup>2</sup> avec a = ${mono(a)} et b = ${B}. Vérifie le terme du milieu : 2 × ${mono(a)} × ${B} = ${mono(2 * a * B)}.`,
    );
  }


  // ---------- 7. Nombres négatifs ----------
  const par2 = (x) => (x < 0 ? `(${num(x)})` : String(x)); // parenthèses autour d'un négatif
  const nz = (min, max) => { let x = 0; while (x === 0) x = rnd(min, max); return x; };
  const nz2 = (max) => rnd(2, max) * (Math.random() < 0.5 ? -1 : 1); // entier non nul, différent de ±1
  const signeProduit = (a, b) => ((a < 0) !== (b < 0)
    ? "Un seul des deux nombres est négatif : le résultat est négatif."
    : "Les deux nombres sont négatifs : « moins par moins donne plus », le résultat est positif.");
  function negatifs() {
    const kind = pick(["add", "add", "sub", "sub", "mul", "div", "prio", "carre"]);
    const saisieN = (prompt, v, explain) => ({ theme: "Nombres négatifs", type: "input", prompt, answer: { n: v, d: 1 }, explain });
    if (kind === "add") {
      let a = nz(-12, 12), b = nz(-12, 12);
      if (a > 0 && b > 0) b = -b;
      const r = a + b, A = Math.abs(a), B = Math.abs(b);
      const explain = (a < 0) === (b < 0)
        ? `Deux nombres négatifs : on additionne ${A} + ${B} = ${A + B} et on garde le signe −. Résultat : ${num(r)}.`
        : `Signes différents : on calcule ${Math.max(A, B)} − ${Math.min(A, B)} = ${Math.abs(A - B)}, et on prend le signe du nombre le plus éloigné de zéro (${num(A > B ? a : b)}). Résultat : ${num(r)}.`;
      return saisieN(`${num(a)} + ${par2(b)}`, r, explain);
    }
    if (kind === "sub") {
      let a = nz(-12, 12), b = nz(-12, 12);
      if (b > 0 && a >= b) b = -b;
      return saisieN(`${num(a)} − ${par2(b)}`, a - b,
        `Soustraire un nombre, c'est ajouter son opposé : ${num(a)} − ${par2(b)} = ${num(a)} + ${par2(-b)} = ${num(a - b)}.`);
    }
    if (kind === "mul") {
      let a = nz2(9), b = nz2(9);
      if (a > 0 && b > 0) a = -a;
      return saisieN(`${num(a)} × ${par2(b)}`, a * b, `${signeProduit(a, b)} ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}, donc ${num(a)} × ${par2(b)} = ${num(a * b)}.`);
    }
    if (kind === "div") {
      let q = nz2(9), b = nz2(9);
      if (q > 0 && b > 0) b = -b;
      const a = q * b;
      return saisieN(`${num(a)} ÷ ${par2(b)}`, q, `Même règle des signes que pour la multiplication. ${signeProduit(a, b)} ${Math.abs(a)} ÷ ${Math.abs(b)} = ${Math.abs(q)}, donc le résultat est ${num(q)}.`);
    }
    if (kind === "prio") {
      const x = nz(-10, 10), y = rnd(2, 6), z = -rnd(1, 6);
      const p2 = y * z, r = x - p2;
      return saisieN(`${num(x)} − ${y} × ${par2(z)}`, r,
        `La multiplication passe avant la soustraction : ${y} × ${par2(z)} = ${num(p2)}. Puis ${num(x)} − ${par2(p2)} = ${num(x)} + ${-p2} = ${num(r)}.`);
    }
    const n = rnd(2, 9);
    return qcm("Nombres négatifs", `Calcule (${MINUS}${n})<sup>2</sup> et ${MINUS}${n}<sup>2</sup>`,
      { html: `${n * n} et ${num(-n * n)}` },
      [
        { html: `${num(-n * n)} et ${num(-n * n)}`, why: `(${MINUS}${n})<sup>2</sup> = (${MINUS}${n}) × (${MINUS}${n}) : moins par moins donne plus, donc c'est positif.` },
        { html: `${n * n} et ${n * n}`, why: `Dans ${MINUS}${n}<sup>2</sup>, le carré ne porte que sur ${n} : on calcule ${n}<sup>2</sup> = ${n * n}, puis on met le signe moins.` },
        { html: `${num(-2 * n)} et ${num(-n * n)}`, why: `Le carré, ce n'est pas multiplier par 2 : (${MINUS}${n})<sup>2</sup> = (${MINUS}${n}) × (${MINUS}${n}).` },
      ],
      `(${MINUS}${n})<sup>2</sup> = (${MINUS}${n}) × (${MINUS}${n}) = ${n * n}, alors que ${MINUS}${n}<sup>2</sup> = ${MINUS}(${n} × ${n}) = ${num(-n * n)} : sans parenthèses, le carré ne porte que sur ${n}.`);
  }

  // ---------- 8. Suites ----------
  const ix = (v, k) => `${v}<sub>${k}</sub>`;
  // « a + b n » pour le terme général d'une suite arithmétique
  const arithN = (a, b) => {
    const bn = Math.abs(b) === 1 ? "n" : `${Math.abs(b)}n`;
    return `${num(a)} ${b < 0 ? MINUS : "+"} ${bn}`;
  };
  function suites() {
    const kind = pick(["arithTerme", "arithTerme", "geoTerme", "arithFormule", "geoFormule", "reconnaitre", "raison", "recurrence", "sommeEntiers", "sommeArith", "sommeGeo", "sigma"]);
    const saisieS = (prompt, v, explain) => ({ theme: "Suites", type: "input", prompt, answer: { n: v, d: 1 }, explain });
    const u = (k) => ix("u", k), v = (k) => ix("v", k);
    if (kind === "arithTerme") {
      const u0 = rnd(-5, 12), r = nz(-5, 6), n = pick([5, 8, 10, 12, 15, 20]);
      const val = u0 + n * r;
      return saisieS(`(${u("n")}) est arithmétique, avec ${u(0)} = ${num(u0)} et de raison r = ${num(r)}. Calcule ${u(n)}.`, val,
        `${u("n")} = ${u(0)} + n × r, donc ${u(n)} = ${num(u0)} + ${n} × ${par2(r)} = ${num(u0)} + ${par2(n * r)} = ${num(val)}.`);
    }
    if (kind === "geoTerme") {
      const q = pick([2, 2, 3, -2, 10]);
      const n = q === 10 ? rnd(2, 4) : q === 3 ? rnd(2, 4) : rnd(3, 5);
      const v0 = pick([1, 2, 3, 5]);
      const val = v0 * Math.pow(q, n);
      return saisieS(`(${v("n")}) est géométrique, avec ${v(0)} = ${v0} et de raison q = ${num(q)}. Calcule ${v(n)}.`, val,
        `${v("n")} = ${v(0)} × q<sup>n</sup>, donc ${v(n)} = ${v0} × ${par2(q)}<sup>${n}</sup> = ${v0} × ${num(Math.pow(q, n))} = ${num(val)}.`);
    }
    if (kind === "arithFormule") {
      const u0 = rnd(1, 9), r = nz(-5, 6);
      return qcm("Suites", `(${u("n")}) est arithmétique, avec ${u(0)} = ${u0} et r = ${num(r)}. Quel est son terme général ?`,
        { html: `${u("n")} = ${arithN(u0, r)}` },
        [
          { html: `${u("n")} = ${arithN(r, u0)}`, why: `On part de ${u(0)} = ${u0} et on ajoute n fois la raison : ${u(0)} + n × r.` },
          { html: `${u("n")} = ${u0} × ${par2(r)}<sup>n</sup>`, why: "C'est la forme d'une suite géométrique : ici on ajoute la raison, on ne multiplie pas." },
          { html: `${u("n")} = ${arithN(u0 + r, r)}`, why: `Vérifie avec n = 0 : on doit retrouver ${u(0)} = ${u0}.` },
        ],
        `Pour une suite arithmétique, ${u("n")} = ${u(0)} + n × r = ${arithN(u0, r)}. Vérification : pour n = 0, on retrouve ${u0}.`);
    }
    if (kind === "geoFormule") {
      const v0 = pick([2, 3, 4, 5]), q = pick([2, 3, 4]);
      return qcm("Suites", `(${v("n")}) est géométrique, avec ${v(0)} = ${v0} et q = ${q}. Quel est son terme général ?`,
        { html: `${v("n")} = ${v0} × ${q}<sup>n</sup>` },
        [
          { html: `${v("n")} = ${v0} + ${q}n`, why: "C'est la forme d'une suite arithmétique : ici on multiplie par la raison à chaque étape." },
          { html: `${v("n")} = ${v0 * q}<sup>n</sup>`, why: `Seule la raison est à la puissance n : ${v(0)} × q<sup>n</sup>, pas (${v(0)} × q)<sup>n</sup>.` },
          { html: `${v("n")} = ${v0} × ${q} × n`, why: "La raison est à la puissance n : on la multiplie n fois." },
        ],
        `Pour une suite géométrique, ${v("n")} = ${v(0)} × q<sup>n</sup> = ${v0} × ${q}<sup>n</sup>.`);
    }
    if (kind === "reconnaitre") {
      const t = pick(["arith", "geo", "ni"]);
      if (t === "arith") {
        const a = rnd(1, 9), r = rnd(2, 6), L = [0, 1, 2, 3].map((k) => a + k * r);
        return qcm("Suites", `Les premiers termes d'une suite sont ${L.join(" ; ")}. Cette suite est…`,
          { html: `arithmétique de raison ${r}` },
          [
            { html: `géométrique de raison ${r}`, why: `On passe d'un terme au suivant en ajoutant ${r} (${L[1]} − ${L[0]} = ${r}) : elle est arithmétique.` },
            { html: `arithmétique de raison ${a}`, why: `${a} est le premier terme. La raison est l'écart entre deux termes : ${L[1]} − ${L[0]} = ${r}.` },
            { html: "ni arithmétique ni géométrique", why: `L'écart entre deux termes est toujours ${r} : elle est arithmétique.` },
          ],
          `On ajoute toujours ${r} : ${L.slice(1).map((x, k) => `${x} − ${L[k]} = ${r}`).join(" ; ")}. C'est une suite arithmétique de raison ${r}.`);
      }
      if (t === "geo") {
        const a = pick([1, 2, 3, 5]), q = pick([2, 3]), L = [0, 1, 2, 3].map((k) => a * Math.pow(q, k));
        return qcm("Suites", `Les premiers termes d'une suite sont ${L.join(" ; ")}. Cette suite est…`,
          { html: `géométrique de raison ${q}` },
          [
            { html: `arithmétique de raison ${L[1] - L[0]}`, why: `${L[1]} − ${L[0]} = ${L[1] - L[0]} mais ${L[2]} − ${L[1]} = ${L[2] - L[1]} : l'écart change. En revanche, on multiplie toujours par ${q}.` },
            { html: `géométrique de raison ${q + 1}`, why: `Vérifie : ${L[1]} ÷ ${L[0]} = ${q}.` },
            { html: "ni arithmétique ni géométrique", why: `On multiplie toujours par ${q} : elle est géométrique.` },
          ],
          `On multiplie toujours par ${q} : ${L.slice(1).map((x, k) => `${x} ÷ ${L[k]} = ${q}`).join(" ; ")}. C'est une suite géométrique de raison ${q}.`);
      }
      const L = pick([[1, 4, 9, 16], [2, 5, 10, 17], [1, 2, 4, 7]]);
      const d1 = L[1] - L[0];
      return qcm("Suites", `Les premiers termes d'une suite sont ${L.join(" ; ")}. Cette suite est…`,
        { html: "ni arithmétique ni géométrique" },
        [
          { html: `arithmétique de raison ${d1}`, why: `${L[1]} − ${L[0]} = ${d1} mais ${L[2]} − ${L[1]} = ${L[2] - L[1]} : l'écart n'est pas constant.` },
          { html: `géométrique de raison ${fmtFR(L[1] / L[0])}`, why: `${L[1]} ÷ ${L[0]} et ${L[2]} ÷ ${L[1]} ne donnent pas le même résultat.` },
          { html: `arithmétique de raison ${L[2] - L[1]}`, why: "Il faut que l'écart soit le même entre tous les termes consécutifs." },
        ],
        `Les écarts (${L.slice(1).map((x, k) => x - L[k]).join(", ")}) ne sont pas constants, et les quotients non plus : la suite n'est ni arithmétique ni géométrique.`);
    }
    if (kind === "raison") {
      const r = nz(-5, 6);
      if (Math.random() < 0.5) {
        const k = rnd(1, 6), uk = rnd(-5, 15);
        return saisieS(`(${u("n")}) est arithmétique, avec ${u(k)} = ${num(uk)} et ${u(k + 1)} = ${num(uk + r)}. Quelle est sa raison ?`, r,
          `La raison est l'écart entre deux termes consécutifs : r = ${u(k + 1)} − ${u(k)} = ${num(uk + r)} − ${par2(uk)} = ${num(r)}.`);
      }
      const u0 = rnd(-5, 12), n = pick([4, 5, 10]);
      return saisieS(`(${u("n")}) est arithmétique, avec ${u(0)} = ${num(u0)} et ${u(n)} = ${num(u0 + n * r)}. Quelle est sa raison ?`, r,
        `${u(n)} = ${u(0)} + ${n} × r, donc ${n} × r = ${num(u0 + n * r)} − ${par2(u0)} = ${num(n * r)}, puis r = ${num(n * r)} ÷ ${n} = ${num(r)}.`);
    }
    if (kind === "sommeEntiers") {
      const n = pick([10, 20, 30, 40, 50, 100]);
      return saisieS(`Calcule 1 + 2 + 3 + … + ${n}.`, n * (n + 1) / 2,
        `On utilise 1 + 2 + … + n = n(n + 1) / 2 : ${n} × ${n + 1} / 2 = ${n * (n + 1) / 2}.`);
    }
    if (kind === "sommeArith") {
      let u0, r, n, S;
      do { u0 = rnd(1, 20); r = rnd(1, 6); n = pick([4, 5, 9, 10, 19]); S = (n + 1) * (2 * u0 + n * r) / 2; } while (!Number.isInteger(S));
      const un = u0 + n * r;
      return saisieS(`(${u("n")}) est arithmétique, avec ${u(0)} = ${u0} et r = ${r}. Calcule la somme ${u(0)} + ${u(1)} + … + ${u(n)}.`, S,
        `Somme d'une suite arithmétique = nombre de termes × (premier + dernier) / 2. De ${u(0)} à ${u(n)}, il y a ${n + 1} termes (attention, pas ${n}) ; le dernier vaut ${u(n)} = ${u0} + ${n} × ${r} = ${un}. Donc S = ${n + 1} × (${u0} + ${un}) / 2 = ${S}.`);
    }
    if (kind === "sommeGeo") {
      const v0 = pick([1, 2, 3, 5]), q = pick([2, 2, 3]), n = q === 3 ? rnd(2, 4) : rnd(3, 6);
      const N = n + 1, S = v0 * (Math.pow(q, N) - 1) / (q - 1);
      return saisieS(`(${v("n")}) est géométrique, avec ${v(0)} = ${v0} et q = ${q}. Calcule la somme ${v(0)} + ${v(1)} + … + ${v(n)}.`, S,
        `Somme d'une suite géométrique = premier terme × (1 − q<sup>N</sup>) / (1 − q), où N est le nombre de termes. De ${v(0)} à ${v(n)}, il y a N = ${N} termes. Donc S = ${v0} × (1 − ${q}<sup>${N}</sup>) / (1 − ${q}) = ${v0} × (${num(1 - Math.pow(q, N))}) / (${num(1 - q)}) = ${S}.`);
    }
    if (kind === "sigma") {
      const sig = (bas, haut) => `<span class="sigma"><span>${haut}</span><span>∑</span><span>${bas}</span></span>`;
      if (Math.random() < 0.6) {
        const m = rnd(4, 6), a = rnd(2, 4), b = nz(-3, 5);
        const terms = Array.from({ length: m }, (_, i) => a * (i + 1) + b);
        const S = terms.reduce((x, y) => x + y, 0);
        const expr = `${a}k ${b < 0 ? MINUS : "+"} ${Math.abs(b)}`;
        return saisieS(`Calcule ${sig("k=1", m)} (${expr}).`, S,
          `On remplace k par 1, 2, …, ${m} et on additionne : ${terms.map(num).join(" + ")} = ${num(S)}.`);
      }
      const m = rnd(3, 4), c = pick([1, 2, 3, 5]);
      const terms = Array.from({ length: m + 1 }, (_, k) => c * Math.pow(2, k));
      const S = terms.reduce((x, y) => x + y, 0);
      return saisieS(`Calcule ${sig("k=0", m)} ${c === 1 ? "" : c + " × "}2<sup>k</sup>.`, S,
        `On remplace k par 0, 1, …, ${m} (${m + 1} termes) : ${terms.join(" + ")} = ${S}. C'est la somme d'une suite géométrique de raison 2.`);
    }
    // récurrence
    const u0 = rnd(1, 5), a = pick([2, 3]), b = nz(-3, 3);
    const u1 = a * u0 + b, u2 = a * u1 + b;
    return saisieS(`On définit ${u(0)} = ${u0} et ${u("n+1")} = ${a}${u("n")} ${b < 0 ? MINUS : "+"} ${Math.abs(b)}. Calcule ${u(2)}.`, u2,
      `On calcule les termes un par un : ${u(1)} = ${a} × ${u0} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${num(u1)}, puis ${u(2)} = ${a} × ${par2(u1)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${num(u2)}.`);
  }

  // ---------- 9. Pourcentages ----------
  function pourcentages() {
    const kind = pick(["coef", "applique", "applique", "taux", "successifs", "indice", "indice2", "moyen", "moyen"]);
    const saisieP = (prompt, ans, explain) => {
      const { display, ...answer } = ans;
      return { theme: "Pourcentages", type: "input", prompt, answer, display, explain };
    };
    if (kind === "coef") {
      const t = pick([3, 5, 10, 12, 15, 20, 25, 30, 40, 50]), up = Math.random() < 0.5;
      const c = reduce(100 + (up ? t : -t), 100);
      return saisieP(`${up ? "Augmenter" : "Diminuer"} de ${t} %, c'est multiplier par combien ?`, { ...c, display: fmtFR(c.n / c.d) },
        `${up ? "Augmenter" : "Diminuer"} de ${t} %, c'est multiplier par 1 ${up ? "+" : MINUS} ${fmtFR(t / 100)} = ${fmtFR((100 + (up ? t : -t)) / 100)}. On appelle ce nombre le coefficient multiplicateur.`);
    }
    if (kind === "applique") {
      const up = Math.random() < 0.5;
      let prix, t;
      do { prix = pick([20, 40, 50, 60, 80, 120, 150, 200, 250]); t = pick([5, 10, 20, 25, 30, 50]); } while ((prix * t) % 100 !== 0);
      const res = prix * (100 + (up ? t : -t)) / 100;
      return saisieP(`Un article coûte ${prix} €. Son prix ${up ? "augmente" : "baisse"} de ${t} %. Quel est son nouveau prix, en euros ?`, { n: res, d: 1 },
        `On multiplie par le coefficient ${fmtFR((100 + (up ? t : -t)) / 100)} : ${prix} × ${fmtFR((100 + (up ? t : -t)) / 100)} = ${res} €.`);
    }
    if (kind === "taux") {
      let v1, t;
      do { v1 = pick([20, 40, 50, 80, 100, 200]); t = pick([10, 20, 25, 50, -10, -20, -25, -50]); } while ((v1 * t) % 100 !== 0);
      const v2 = v1 * (100 + t) / 100;
      return saisieP(`Un prix passe de ${v1} € à ${v2} €. Quel est le taux d'évolution, en % ?`, { n: t, d: 1 },
        `Taux = (valeur finale − valeur initiale) ÷ valeur initiale × 100 = (${v2} − ${v1}) ÷ ${v1} × 100 = ${num(t)} %. ${t < 0 ? "Le taux est négatif car le prix baisse." : ""}`);
    }
    if (kind === "indice") {
      const v0 = pick([2000, 4000, 5000, 8000, 1200]), I = pick([85, 90, 104, 112, 115, 120, 135]);
      if (Math.random() < 0.5) {
        return saisieP(`La production d'un atelier est indexée sur 2023 (indice 100 en 2023). L'indice vaut ${fmtFR(I)} en 2025. Quel est le taux d'évolution entre 2023 et 2025, en % ?`, { n: I - 100, d: 1 },
          `Avec une base 100, le taux se lit directement : ${fmtFR(I)} − 100 = ${num(I - 100)} %.`);
      }
      const v = v0 * I / 100;
      return saisieP(`Une production vaut ${fmtFR(v0)} unités en 2023 (indice 100). En 2025, l'indice vaut ${I}. Combien d'unités produit-on en 2025 ?`, { n: v, d: 1 },
        `L'indice ${I} signifie ${I} pour 100 : ${fmtFR(v0)} × ${I} / 100 = ${fmtFR(v)} unités.`);
    }
    if (kind === "indice2") {
      const [I1, I2, t2] = pick([[125, 150, 20], [80, 100, 25], [120, 90, -25], [150, 120, -20], [110, 121, 10], [200, 250, 25], [160, 120, -25]]);
      return saisieP(`Base 100 en 2023. L'indice vaut ${I1} en 2024 et ${I2} en 2025. Quel est le taux d'évolution entre 2024 et 2025, en % ?`, { n: t2, d: 1 },
        `Attention, on ne soustrait pas les indices : le taux se calcule par rapport à ${I1}. (${I2} − ${I1}) ÷ ${I1} × 100 = ${num(t2)} %.`);
    }
    if (kind === "moyen") {
      const [glob, ans, n] = pick([[21, 10, 2], [44, 20, 2], [-19, -10, 2], [-36, -20, 2], [33.1, 10, 3], [-27.1, -10, 3], [72.8, 20, 3], [56.25, 25, 2]]);
      const cg = 1 + glob / 100, cm = 1 + ans / 100;
      return saisieP(`Une production ${glob > 0 ? "augmente" : "baisse"} de ${fmtFR(Math.abs(glob))} % en ${n} ans. Quel est le taux d'évolution moyen annuel, en % ?`, { n: ans, d: 1 },
        `On cherche le coefficient c tel que c<sup>${n}</sup> = ${fmtFR(cg)}. Donc c = ${fmtFR(cg)}<sup>1/${n}</sup> = ${fmtFR(cm)}, soit un taux moyen de ${num(ans)} % par an. Vérification : ${fmtFR(cm)}<sup>${n}</sup> = ${fmtFR(cg)}. Ce n'est pas ${fmtFR(glob / n)} % : les évolutions se multiplient, elles ne s'additionnent pas.`);
    }
    const t = pick([10, 20, 25, 50]);
    const perte = (t * t) / 100;
    return qcm("Pourcentages", `Un prix augmente de ${t} %, puis baisse de ${t} %. Au total, le prix…`,
      { html: `baisse de ${fmtFR(perte)} %` },
      [
        { html: "ne change pas", why: `La baisse s'applique sur un prix plus élevé : les deux évolutions ne se compensent pas. On multiplie les coefficients.` },
        { html: `augmente de ${fmtFR(perte)} %`, why: `Le produit des coefficients est inférieur à 1 : le prix baisse.` },
        { html: `baisse de ${t} %`, why: "On ne fait pas la somme des pourcentages : on multiplie les coefficients." },
      ],
      `On multiplie les coefficients : ${fmtFR(1 + t / 100)} × ${fmtFR(1 - t / 100)} = ${fmtFR((1 + t / 100) * (1 - t / 100))}. C'est même une identité remarquable : (1 + a)(1 − a) = 1 − a<sup>2</sup>. Le prix baisse donc de ${fmtFR(perte)} %.`);
  }

  // ---------- Questions fixes du programme de la semaine (PDF) ----------
  // QCM « plusieurs carrés » : Calcule 6², 9² et 12²
  function carresMulti(ns) {
    const list = (f) => ns.map(f).join(" ; ");
    return qcm("Carrés", `Calcule ${ns.map((n) => pow(n, 2)).join(", ")}`,
      { html: list((n) => n * n) },
      [
        { html: list((n) => 2 * n), why: `${pow(ns[0], 2)} = ${ns[0]} × ${ns[0]}, pas ${ns[0]} × 2.` },
        { html: list((n, i) => (i === ns.length - 1 ? n * n + n : n * n)), why: `Vérifie le dernier : ${ns[ns.length - 1]} × ${ns[ns.length - 1]} = ${ns[ns.length - 1] ** 2}.` },
        { html: list((n, i) => (i === 0 ? n * n - n : n * n)), why: `Vérifie le premier : ${ns[0]} × ${ns[0]} = ${ns[0] ** 2}.` },
      ],
      ns.map((n) => `${pow(n, 2)} = ${n} × ${n} = ${n * n}`).join(" ; "));
  }
  // QCM « de quels nombres sont-ils les carrés ? »
  function racinesMulti(ns) {
    const list = (f) => ns.map(f).join(" et ");
    return qcm("Carrés", `${ns.map((n) => n * n).join(" et ")} sont des carrés : de quels nombres ?`,
      { html: list((n) => n) },
      [
        { html: list((n) => String(n * n / 2).replace(".", ",")), why: "Le carré n'est pas le double : cherche le nombre qui, multiplié par lui-même, donne le résultat." },
        { html: list((n, i) => (i === ns.length - 1 ? n + 1 : n)), why: `${ns[ns.length - 1] + 1} × ${ns[ns.length - 1] + 1} = ${(ns[ns.length - 1] + 1) ** 2}, pas ${ns[ns.length - 1] ** 2}.` },
        { html: list((n, i) => (i === 0 ? n - 1 : n)), why: `${ns[0] - 1} × ${ns[0] - 1} = ${(ns[0] - 1) ** 2}, pas ${ns[0] ** 2}.` },
      ],
      ns.map((n) => `${n * n} = ${n} × ${n} = ${pow(n, 2)}`).join(" ; "));
  }
  // QCM « (3x)², (5x)², (10x)² »
  function carresMonomes(ks) {
    const list = (f) => ks.map(f).join(" ; ");
    return qcm("Carrés", `Calcule ${ks.map((k) => sq(k + "x")).join(", ")}`,
      { html: list((k) => `${k * k}x<sup>2</sup>`) },
      [
        { html: list((k) => `${k}x<sup>2</sup>`), why: `Le nombre devant le x est aussi au carré : (${ks[0]}x)<sup>2</sup> = ${ks[0]}x × ${ks[0]}x = ${ks[0] ** 2}x<sup>2</sup>.` },
        { html: list((k) => `${2 * k}x<sup>2</sup>`), why: `Élever au carré, ce n'est pas multiplier par 2 : ${ks[0]} × ${ks[0]} = ${ks[0] ** 2}.` },
        { html: list((k) => `${k * k}x`), why: "x × x = x<sup>2</sup> : le x aussi est au carré." },
      ],
      ks.map((k) => `(${k}x)<sup>2</sup> = ${k}x × ${k}x = ${k * k}x<sup>2</sup>`).join(" ; "));
  }
  // QCM « 36x² et 49x² sont les carrés de quoi ? » (+ cas mixte 225 et 25x²)
  function racinesMonomes(items) {
    // items : [{v: 36, x: true}, ...]
    const sqrt = (it) => Math.round(Math.sqrt(it.v));
    const show = (it) => (it.x ? `${it.v}x<sup>2</sup>` : String(it.v));
    const root = (it, f = (r) => r) => (it.x ? `${f(sqrt(it))}x` : String(f(sqrt(it))));
    const list = (f) => items.map(f).join(" et ");
    return qcm("Carrés", `${items.map(show).join(" et ")} sont des carrés : de quoi ?`,
      { html: list((it) => root(it)) },
      [
        { html: list((it) => (it.x ? `${sqrt(it)}x<sup>2</sup>` : String(sqrt(it)))), why: "Pour x<sup>2</sup>, la racine est x : (5x)<sup>2</sup> = 25x<sup>2</sup>, donc 25x<sup>2</sup> est le carré de 5x." },
        { html: list((it) => root(it, (r) => r * r / 2)), why: "Le carré n'est pas le double : cherche ce qui, multiplié par lui-même, donne le résultat." },
        { html: list((it, i) => (i === 0 ? root(it, (r) => r + 1) : root(it))), why: "Vérifie en multipliant le nombre par lui-même." },
      ],
      items.map((it) => `${show(it)} = (${root(it)})<sup>2</sup>`).join(" ; "));
  }
  // Réponse numérique simple
  const saisie = (theme, prompt, n, d, explain) => ({ theme, type: "input", prompt, answer: reduce(n, d), explain });
  // QCM libre
  const choix = (theme, prompt, correct, distractors, explain) =>
    qcm(theme, prompt, correct, distractors, explain);

  const PROGRAMME = [
    // Jour 1 – vendredi 6 novembre
    () => [
      carresMulti([6, 9, 12]),
      racinesMulti([8, 11]),
      fractions({ a: 2, b: 3, op: "+", c: 1, d: 4 }),
      fractions({ a: 7, b: 6, op: "−", c: 1, d: 3 }),
      puissances({ kind: "prod", a: 2, n: 4, m: 3 }),
      puissances({ kind: "quot", a: 10, n: 5, m: 2 }),
      developper({ kind: "carre", a: 1, b: 3 }),
      developper({ kind: "carre", a: 2, b: 1 }),
      factoriser({ kind: "diff", a: 1, B: 5 }),
      factoriser({ kind: "carre", a: 1, B: 3, s: 1 }),
    ],
    // Jour 2 – samedi 7 novembre
    () => [
      carresMulti([7, 11, 15]),
      racinesMulti([9, 12]),
      fractions({ a: 3, b: 5, op: "×", c: 10, d: 9 }),
      fractions({ a: 2, b: 3, op: "÷", c: 4, d: 9 }),
      puissances({ kind: "powpow", a: 3, n: 2, m: 3 }),
      saisie("Puissances", `${pow(5, 0)} + ${pow(2, -1)}`, 3, 2,
        `${pow(5, 0)} = 1 et ${pow(2, -1)} = ${frac(1, 2)}, donc ${pow(5, 0)} + ${pow(2, -1)} = 1 + ${frac(1, 2)} = ${frac(3, 2)}`),
      developper({ kind: "carre", a: 1, b: -5 }),
      developper({ kind: "carre", a: 3, b: 2 }),
      factoriser({ kind: "diff", a: 2, B: 3 }),
      factoriser({ kind: "carre", a: 1, B: 4, s: -1 }),
    ],
    // Jour 3 – dimanche 8 novembre
    () => [
      carresMulti([8, 13, 20]),
      racinesMonomes([{ v: 36, x: true }, { v: 49, x: true }]),
      fractions({ a: 5, b: 2, op: "−", c: 3, d: 4 }),
      fractions({ a: 1, b: 1, op: "+", c: 2, d: 5 }),
      puissances({ kind: "prod", a: 2, n: -2, m: 5 }),
      saisie("Puissances", `(2 × 5)${sup(3)}`, 1000, 1,
        `(2 × 5)${sup(3)} = ${pow(10, 3)} = 1000. On peut aussi écrire ${pow(2, 3)} × ${pow(5, 3)} = 8 × 125 = 1000.`),
      developper({ kind: "carre", a: 2, b: -3 }),
      developper({ kind: "diff", a: 1, b: 7 }),
      factoriser({ kind: "carre", a: 1, B: 7, s: 1 }),
      factoriser({ kind: "diff", a: 3, B: 1 }),
    ],
    // Jour 4 – lundi 9 novembre
    () => [
      carresMulti([14, 16]),
      racinesMulti([10, 13]),
      fractions({ a: 3, b: 4, op: "+", c: 5, d: 6 }),
      fractions({ a: 4, b: 7, op: "×", c: 21, d: 8 }),
      puissances({ kind: "prod", a: 10, n: 3, m: -5 }),
      scientifique({ m: 4.5, e: 3 }),
      developper({ kind: "carre", a: 4, b: 1 }),
      choix("Développer", `Développe (5 ${MINUS} x)<sup>2</sup>`,
        { html: `25 ${MINUS} 10x + x<sup>2</sup>`, fn: (x) => 25 - 10 * x + x * x },
        [
          { html: `25 ${MINUS} x<sup>2</sup>`, fn: (x) => 25 - x * x, why: "Il manque le double produit : (a − b)<sup>2</sup> = a<sup>2</sup> − 2ab + b<sup>2</sup>." },
          { html: `25 + 10x + x<sup>2</sup>`, fn: (x) => 25 + 10 * x + x * x, why: "Avec (a − b)<sup>2</sup>, le double produit est précédé d'un moins." },
          { html: `25 ${MINUS} 10x ${MINUS} x<sup>2</sup>`, fn: (x) => 25 - 10 * x - x * x, why: "(−x)<sup>2</sup> = x<sup>2</sup> : un carré est toujours positif." },
        ],
        `(5 − x)<sup>2</sup> = 5<sup>2</sup> − 2 × 5 × x + x<sup>2</sup> = 25 − 10x + x<sup>2</sup>`),
      factoriser({ kind: "carre", a: 2, B: 1, s: 1 }),
      choix("Factoriser", `Factorise 16 ${MINUS} x<sup>2</sup>`,
        { html: `(4 ${MINUS} x)(4 + x)`, fn: (x) => (4 - x) * (4 + x) },
        [
          { html: `(x ${MINUS} 4)(x + 4)`, fn: (x) => (x - 4) * (x + 4), why: "Attention à l'ordre : (x − 4)(x + 4) = x<sup>2</sup> − 16, et non 16 − x<sup>2</sup>." },
          { html: `(4 ${MINUS} x)<sup>2</sup>`, fn: (x) => (4 - x) ** 2, why: "(4 − x)<sup>2</sup> = 16 − 8x + x<sup>2</sup> : il y aurait un terme en x." },
          { html: `(16 ${MINUS} x)(16 + x)`, fn: (x) => (16 - x) * (16 + x), why: "16 est le carré de 4 : il faut prendre 4, pas 16." },
        ],
        `C'est a<sup>2</sup> − b<sup>2</sup> = (a − b)(a + b) avec a = 4 (car 16 = 4<sup>2</sup>) et b = x.`),
    ],
    // Jour 5 – mardi 10 novembre
    () => [
      carresMonomes([3, 5, 10]),
      racinesMonomes([{ v: 225, x: false }, { v: 25, x: true }]),
      fractions({ a: 1, b: 2, op: "−", c: 5, d: 6 }),
      fractions({ a: 5, b: 3, op: "÷", c: 10, d: 1 }),
      saisie("Puissances", `(${pow(2, 3)} × ${pow(2, 2)}) / ${pow(2, 4)}`, 2, 1,
        `${pow(2, 3)} × ${pow(2, 2)} = ${pow(2, 5)}, puis ${pow(2, 5)} / ${pow(2, 4)} = ${pow(2, 1)} = 2`),
      scientifique({ m: 7, e: -4 }),
      developper({ kind: "carre", a: 3, b: -4 }),
      developper({ kind: "diff", a: 2, b: 5 }),
      factoriser({ kind: "carre", a: 1, B: 5, s: -1 }),
      factoriser({ kind: "carre", a: 3, B: 1, s: 1 }),
    ],
    // Jour 6 – mercredi 11 novembre
    () => [
      choix("Carrés", `Calcule ${pow(12, 2)}. Puis : 225 est le carré de quel nombre ?`,
        { html: "144 ; 15" },
        [
          { html: "24 ; 15", why: `${pow(12, 2)} = 12 × 12 = 144, pas 12 × 2.` },
          { html: "144 ; 112,5", why: "Le carré n'est pas le double : 15 × 15 = 225." },
          { html: "144 ; 25", why: "25 × 25 = 625 : c'est 15 × 15 qui donne 225." },
        ],
        `${pow(12, 2)} = 12 × 12 = 144 ; 225 = 15 × 15 = ${pow(15, 2)}`),
      fractions({ a: 2, b: 3, op: "+", c: 3, d: 5 }),
      puissances({ kind: "powpow", a: 5, n: 2, m: -1 }),
      puissances({ kind: "prod", a: 3, n: 4, m: -2 }),
      developper({ kind: "carre", a: 5, b: 2 }),
      developper({ kind: "carre", a: 1, b: -6 }),
      factoriser({ kind: "diff", a: 5, B: 2 }),
      factoriser({ kind: "carre", a: 2, B: 3, s: -1 }),
      choix("Équations", `Résous x<sup>2</sup> ${MINUS} 9 = 0`,
        { html: `x = 3 ou x = ${MINUS}3` },
        [
          { html: "x = 3", why: `Il y a deux solutions : (${MINUS}3)<sup>2</sup> = 9 aussi.` },
          { html: "x = 9", why: "9<sup>2</sup> = 81, pas 9 : on cherche les nombres dont le carré vaut 9." },
          { html: "x = 4,5", why: "On ne divise pas par 2 : on factorise x<sup>2</sup> − 9 = (x − 3)(x + 3)." },
        ],
        `x<sup>2</sup> − 9 = (x − 3)(x + 3) = 0. Un produit est nul si l'un des facteurs est nul : x = 3 ou x = −3.`),
      choix("Équations", `Résous x<sup>2</sup> + 4x + 4 = 0`,
        { html: `x = ${MINUS}2` },
        [
          { html: "x = 2", why: "Remplace : 2<sup>2</sup> + 4 × 2 + 4 = 16, pas 0." },
          { html: `x = 2 ou x = ${MINUS}2`, why: "x<sup>2</sup> + 4x + 4 = (x + 2)<sup>2</sup> : une seule solution." },
          { html: `x = ${MINUS}4`, why: "Remplace : (−4)<sup>2</sup> + 4 × (−4) + 4 = 4, pas 0." },
        ],
        `x<sup>2</sup> + 4x + 4 = (x + 2)<sup>2</sup> = 0, donc x + 2 = 0, c'est-à-dire x = −2.`),
    ],
  ];

  // ---------- 9. Équations du premier degré ----------
  // Côté gauche ou droit d'une équation : a·x + b (b peut valoir 0)
  const side = (a, b) => (a === 0 ? num(b) : b === 0 ? mono(a) : lin(a, b));
  const fracR = (n, d) => { const r = reduce(n, d); return frac(r.n, r.d); };
  function equations() {
    const kind = pick(["simple", "ax+b", "ax+b", "neg", "deuxCotes", "deuxCotes", "parentheses", "division", "coefFrac", "fracSol", "piege", "suiteRaison", "suiteRang"]);
    const saisieE = (prompt, n, d, explain) => ({ theme: "Équations", type: "input", prompt: `Résous : ${prompt}<br><span class="small muted">x = ?</span>`, answer: reduce(n, d), explain });
    const x = nz(-10, 10);
    if (kind === "simple") {
      const b = nz(-15, 15), c = x + b;
      return saisieE(`x ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${num(c)}`, x, 1,
        `${b < 0 ? `J'ajoute ${-b}` : `J'enlève ${b}`} des deux côtés : x = ${num(c)} ${b < 0 ? "+" : MINUS} ${Math.abs(b)} = ${num(x)}.`);
    }
    if (kind === "ax+b" || kind === "neg") {
      const a = kind === "neg" ? -rnd(2, 9) : rnd(2, 9), b = nz(-15, 15), c = a * x + b;
      return saisieE(`${lin(a, b)} = ${num(c)}`, x, 1,
        `${b < 0 ? `J'ajoute ${-b}` : `J'enlève ${b}`} des deux côtés : ${mono(a)} = ${num(c - b)}. `
        + `Je divise par ${num(a)} : x = ${num(c - b)} ÷ ${par2(a)} = ${num(x)}.`
        + (a < 0 ? " Le signe moins reste avec le nombre devant x : on divise bien par un nombre négatif." : ""));
    }
    if (kind === "deuxCotes") {
      let a = nz(-6, 9), c = nz(-6, 9); while (c === a) c = nz(-6, 9);
      const b = nz(-12, 12), d = (a - c) * x + b;
      return saisieE(`${lin(a, b)} = ${side(c, d)}`, x, 1,
        `${c > 0 ? `J'enlève ${mono(c)}` : `J'ajoute ${mono(-c)}`} des deux côtés : ${side(a - c, b)} = ${num(d)}. `
        + `${b < 0 ? `J'ajoute ${-b}` : `J'enlève ${b}`} : ${mono(a - c)} = ${num(d - b)}. `
        + (a - c === 1 ? `Donc x = ${num(x)}.` : `Je divise par ${num(a - c)} : x = ${num(x)}.`));
    }
    if (kind === "parentheses") {
      const k = rnd(2, 5), m = nz(-6, 6); let c = rnd(1, 4); if (c === k) c = k + 1;
      const d = k * (x + m) - c * x;
      return saisieE(`${k}(${lin(1, m)}) = ${side(c, d)}`, x, 1,
        `Je développe : ${lin(k, k * m)} = ${side(c, d)}. J'enlève ${mono(c)} : ${side(k - c, k * m)} = ${num(d)}. `
        + `${k * m < 0 ? `J'ajoute ${-k * m}` : `J'enlève ${k * m}`} : ${mono(k - c)} = ${num(d - k * m)}. `
        + (k - c === 1 ? `Donc x = ${num(x)}.` : `Je divise par ${num(k - c)} : x = ${num(x)}.`));
    }
    if (kind === "division") {
      const k = rnd(2, 6), y = nz(-6, 6), X = k * y, b = nz(-9, 9), c = y + b;
      return saisieE(`${frac(1, k).replace("1", "x")} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${num(c)}`, X, 1,
        `${b < 0 ? `J'ajoute ${-b}` : `J'enlève ${b}`} : x ÷ ${k} = ${num(y)}. x est divisé par ${k}, donc je multiplie par ${k} : x = ${num(y)} × ${k} = ${num(X)}.`);
    }
    if (kind === "coefFrac") {
      const p = rnd(2, 5), q = pick([3, 4, 5, 7].filter((t) => gcd(t, p) === 1)), y = nz(-5, 5), X = q * y, c = p * y;
      return saisieE(`${frac(p, q)} x = ${num(c)}`, X, 1,
        `Pour isoler x, je multiplie par l'inverse de ${frac(p, q)}, c'est-à-dire ${frac(q, p)} : x = ${num(c)} × ${frac(q, p)} = ${frac(c * q, p)} = ${num(X)}.`);
    }
    if (kind === "fracSol") {
      let a = rnd(2, 9), n = nz(-20, 20); while (n % a === 0) n = nz(-20, 20);
      const b = nz(-9, 9);
      return saisieE(`${lin(a, b)} = ${num(n + b)}`, n, a,
        `${b < 0 ? `J'ajoute ${-b}` : `J'enlève ${b}`} : ${mono(a)} = ${num(n)}. Je divise par ${a} : x = ${fracR(n, a)}. `
        + `La division ne tombe pas juste : la solution est une fraction, c'est normal.`);
    }
    if (kind === "piege") {
      const a = -rnd(2, 6), y = nz2(6), c = a * y;
      return qcm("Équations", `${mono(a)} = ${num(c)}. Que vaut x ?`, { html: `x = ${num(y)}` },
        [
          { html: `x = ${num(c - a)}`, why: `${mono(a)} veut dire ${num(a)} × x : on divise par ${num(a)}, on ne l'ajoute pas.` },
          { html: `x = ${num(-y)}`, why: `On divise par ${num(a)} (avec son signe moins) : la règle des signes change le signe du résultat.` },
          { html: `x = ${num(c + a)}`, why: `${mono(a)} est une multiplication : pour isoler x, on divise par ${num(a)}.` },
          { html: `x = ${num(c)}`, why: `Il faut encore diviser par ${num(a)} pour isoler x.` },
          { html: `x = ${num(-c)}`, why: `On divise par ${num(a)}, on ne se contente pas de changer le signe.` },
        ],
        `${mono(a)} signifie ${num(a)} × x. Je divise les deux côtés par ${num(a)} : x = ${num(c)} ÷ ${par2(a)} = ${num(y)}.`);
    }
    if (kind === "suiteRaison") {
      const p = rnd(0, 4), gap = rnd(2, 6), r = nz(-8, 8), up = rnd(-20, 40), uq = up + gap * r;
      return { theme: "Équations", type: "input",
        prompt: `Suite arithmétique : ${ix("u", p)} = ${num(up)} et ${ix("u", p + gap)} = ${num(uq)}. Quelle est la raison r ?`,
        answer: { n: r, d: 1 },
        explain: `De ${ix("u", p)} à ${ix("u", p + gap)}, on ajoute ${gap} fois r : ${num(up)} + ${gap}r = ${num(uq)}. `
          + `${up < 0 ? `J'ajoute ${-up}` : `J'enlève ${up}`} : ${gap}r = ${num(uq - up)}. Je divise par ${gap} : r = ${num(r)}.` };
    }
    const u0 = pick([200, 350, 500, 800, 930, 1200]), r = pick([15, 20, 25, 30, 40, 50]), n = rnd(4, 20), cible = u0 + r * n;
    return { theme: "Équations", type: "input",
      prompt: `On a ${ix("u", "n")} = ${u0} + ${r}n. Pour quelle valeur de n a-t-on ${ix("u", "n")} = ${cible} ?`,
      answer: { n, d: 1 },
      explain: `${u0} + ${r}n = ${cible}. J'enlève ${u0} : ${r}n = ${cible - u0}. Je divise par ${r} : n = ${n}.` };
  }

  // ---------- 10. Équations du second degré ----------
  const sol2 = (a, b) => { if (a > b) [a, b] = [b, a]; return a === b ? `x = ${num(a)}` : `x = ${num(a)} ou x = ${num(b)}`; };
  const AUCUNE = "Aucune solution réelle";
  function secondDegre() {
    const kind = pick(["produit", "carre", "carre", "carreCoef", "facteurX", "delta", "delta", "discri", "discri", "discriSpecial"]);
    if (kind === "produit") {
      const p = nz(-9, 9); let q = nz(-9, 9); while (q === p || q === -p) q = nz(-9, 9);
      return qcm("Second degré", `Résous : (${lin(1, -p)})(${lin(1, -q)}) = 0`, { html: sol2(p, q) },
        [
          { html: sol2(-p, -q), why: `Si x ${p < 0 ? "+" : MINUS} ${Math.abs(p)} = 0, alors x = ${num(p)} : on change de signe en passant de l'autre côté.` },
          { html: `x = ${num(p)}`, why: "Un produit est nul si l'un OU l'autre facteur est nul : il y a deux solutions." },
          { html: sol2(p, -q), why: `Regarde bien chaque parenthèse : x ${q < 0 ? "+" : MINUS} ${Math.abs(q)} = 0 donne x = ${num(q)}.` },
          { html: sol2(-p, q), why: `Regarde bien chaque parenthèse : x ${p < 0 ? "+" : MINUS} ${Math.abs(p)} = 0 donne x = ${num(p)}.` },
          { html: `x = ${num(q)}`, why: "Un produit est nul si l'un OU l'autre facteur est nul : il y a deux solutions." },
        ],
        `Un produit est nul si l'un des facteurs est nul : ${lin(1, -p)} = 0 ou ${lin(1, -q)} = 0, donc ${sol2(p, q)}.`);
    }
    if (kind === "carre") {
      const n = rnd(2, 12);
      if (Math.random() < 0.25) return qcm("Second degré", `Résous : x<sup>2</sup> + ${n * n} = 0`, { html: AUCUNE },
        [
          { html: sol2(n, -n), why: `On obtient x<sup>2</sup> = ${num(-n * n)}. Or un carré n'est jamais négatif.` },
          { html: `x = ${num(-n)}`, why: `(${num(-n)})<sup>2</sup> = ${n * n}, pas ${num(-n * n)} : un carré est toujours positif.` },
          { html: `x = ${num(-n * n)}`, why: "On cherche x tel que x × x = ce nombre, pas le nombre lui-même." },
        ],
        `x<sup>2</sup> = ${num(-n * n)} : un carré est toujours positif ou nul, donc il n'y a aucune solution.`);
      const forme = Math.random() < 0.5;
      return qcm("Second degré", forme ? `Résous : x<sup>2</sup> = ${n * n}` : `Résous : x<sup>2</sup> ${MINUS} ${n * n} = 0`,
        { html: sol2(n, -n) },
        [
          { html: `x = ${n}`, why: `N'oublie pas la solution négative : (${num(-n)})<sup>2</sup> = ${n * n} aussi.` },
          { html: n === 2 ? sol2(4, -4) : `x = ${fracR(n * n, 2)} ou x = ${fracR(-n * n, 2)}`, why: n === 2 ? "On cherche un nombre dont le carré vaut 4, pas 4 lui-même." : `x<sup>2</sup> veut dire x × x, pas 2 × x.` },
          { html: AUCUNE, why: `${n * n} est positif : il y a bien deux solutions, ${n} et ${num(-n)}.` },
        ],
        forme ? `x<sup>2</sup> = ${n * n} : x = ${n} ou x = ${num(-n)} (car ${n}<sup>2</sup> = (${num(-n)})<sup>2</sup> = ${n * n}).`
          : `x<sup>2</sup> ${MINUS} ${n * n} = (x ${MINUS} ${n})(x + ${n}) = 0, donc x = ${n} ou x = ${num(-n)}.`);
    }
    if (kind === "carreCoef") {
      const p = rnd(2, 5); let q = rnd(1, 9); while (gcd(p, q) !== 1) q = rnd(1, 9);
      return qcm("Second degré", `Résous : ${p * p}x<sup>2</sup> ${MINUS} ${q * q} = 0`,
        { html: `x = ${fracR(q, p)} ou x = ${fracR(-q, p)}` },
        [
          { html: `x = ${fracR(q, p * p)} ou x = ${fracR(-q, p * p)}`, why: `${p * p}x<sup>2</sup> = (${p}x)<sup>2</sup> : c'est ${p}x qui vaut ±${q}.` },
          { html: `x = ${q} ou x = ${num(-q)}`, why: `On a (${p}x)<sup>2</sup> = ${q * q}, donc ${p}x = ±${q} : il reste à diviser par ${p}.` },
          { html: `x = ${fracR(q * q, p * p)}`, why: `On cherche x, pas x<sup>2</sup> ; et il y a deux solutions.` },
        ],
        `${p * p}x<sup>2</sup> ${MINUS} ${q * q} = (${p}x)<sup>2</sup> ${MINUS} ${q}<sup>2</sup> = (${p}x ${MINUS} ${q})(${p}x + ${q}) = 0, donc x = ${fracR(q, p)} ou x = ${fracR(-q, p)}.`);
    }
    if (kind === "facteurX") {
      const k = nz2(9);
      return qcm("Second degré", `Résous : ${poly(1, -k, 0)} = 0`, { html: sol2(0, k) },
        [
          { html: `x = ${num(k)}`, why: "Ne divise pas par x : tu perdrais la solution x = 0. On factorise par x." },
          { html: sol2(0, -k), why: `x ${k < 0 ? "+" : MINUS} ${Math.abs(k)} = 0 donne x = ${num(k)}.` },
          { html: sol2(k, -k), why: "On factorise par x : x(x − k) = 0. L'une des solutions est 0." },
        ],
        `On factorise par x : x(${lin(1, -k)}) = 0, donc x = 0 ou x = ${num(k)}.`);
    }
    if (kind === "delta") {
      const a = nz(-4, 4), b = nz(-9, 9), c = nz(-9, 9), D = b * b - 4 * a * c;
      return { theme: "Second degré", type: "input", prompt: `Calcule le discriminant Δ = b<sup>2</sup> ${MINUS} 4ac de ${poly(a, b, c)}`,
        answer: { n: D, d: 1 },
        explain: `a = ${num(a)}, b = ${num(b)}, c = ${num(c)}. Δ = ${par2(b)}<sup>2</sup> ${MINUS} 4 × ${par2(a)} × ${par2(c)} = ${b * b} ${-4 * a * c < 0 ? MINUS : "+"} ${Math.abs(4 * a * c)} = ${num(D)}. `
          + `Attention : b<sup>2</sup> est toujours positif, même si b est négatif.` };
    }
    if (kind === "discri") {
      const a = pick([1, 1, 1, 2, -1]), p = nz(-6, 6); let q = nz(-6, 6); while (q === p || q === -p) q = nz(-6, 6);
      // a(x − p)(x − q)
      const b = -a * (p + q), c = a * p * q, D = b * b - 4 * a * c, s = Math.round(Math.sqrt(D));
      const [x1, x2] = [p, q].sort((m, n) => m - n);
      return qcm("Second degré", `Résous : ${poly(a, b, c)} = 0`, { html: sol2(x1, x2) },
        [
          { html: sol2(-x2, -x1), why: `Attention au signe de −b : avec b = ${num(b)}, on a −b = ${num(-b)}.` },
          { html: AUCUNE, why: `Δ = ${num(D)} est positif : il y a deux solutions.` },
          { html: `x = ${fracR(-b, 2 * a)}`, why: `Il n'y a une seule solution que si Δ = 0. Ici Δ = ${num(D)}.` },
        ],
        `Δ = ${par2(b)}<sup>2</sup> ${MINUS} 4 × ${par2(a)} × ${par2(c)} = ${num(D)} &gt; 0, √Δ = ${s}. `
        + `x = (${num(-b)} ${MINUS} ${s}) ÷ ${par2(2 * a)} et x = (${num(-b)} + ${s}) ÷ ${par2(2 * a)}, donc ${sol2(x1, x2)}.`);
    }
    // Δ = 0 ou Δ < 0
    if (Math.random() < 0.5) {
      const p = nz(-6, 6), a = pick([1, 1, -1]), b = -2 * a * p, c = a * p * p;
      return qcm("Second degré", `Résous : ${poly(a, b, c)} = 0`, { html: `x = ${num(p)}` },
        [
          { html: sol2(p, -p), why: "Δ = 0 : il n'y a qu'une seule solution, x = −b / (2a)." },
          { html: AUCUNE, why: "Δ = 0 n'est pas négatif : il y a une solution." },
          { html: `x = ${num(-p)}`, why: `Attention au signe : x = −b / (2a) = ${num(-b)} ÷ ${par2(2 * a)}.` },
        ],
        `Δ = ${par2(b)}<sup>2</sup> ${MINUS} 4 × ${par2(a)} × ${par2(c)} = 0 : une seule solution, x = −b / (2a) = ${num(-b)} ÷ ${par2(2 * a)} = ${num(p)}.`);
    }
    let b = nz(-5, 5), c = rnd(1, 9); while (b * b - 4 * c >= 0) c++;
    const D = b * b - 4 * c;
    return qcm("Second degré", `Résous : ${poly(1, b, c)} = 0`, { html: AUCUNE },
      [
        { html: sol2(b, -b), why: `Calcule d'abord Δ = ${num(D)} : il est négatif.` },
        { html: `x = ${fracR(-b, 2)}`, why: `Une seule solution seulement si Δ = 0. Ici Δ = ${num(D)}.` },
        { html: `x = ${num(-c)}`, why: "On ne peut pas résoudre comme une équation du premier degré : on calcule Δ." },
      ],
      `Δ = ${par2(b)}<sup>2</sup> ${MINUS} 4 × 1 × ${c} = ${b * b} ${MINUS} ${4 * c} = ${num(D)} &lt; 0 : aucune solution réelle.`);
  }

  // ---------- 11. Fonction exponentielle ----------
  const ex = (p) => `e<sup>${p}</sup>`;
  const linX = (a, b) => (b === 0 ? mono(a) : lin(a, b));
  function exponentielle() {
    const kind = pick(["prod", "quot", "pow", "inv", "eq", "eq", "eqUn", "eqAucune", "deriv", "deriv", "derivK", "signe", "e0"]);
    const T = "Exponentielle";
    if (kind === "prod" || kind === "quot") {
      const a = nz(-6, 9), b = nz(-6, 9), r = kind === "prod" ? a + b : a - b;
      const p = kind === "prod" ? `${ex(num(a))} × ${ex(num(b))}` : `${ex(num(a))} ÷ ${ex(num(b))}`;
      return qcm(T, `Simplifie : ${p}`, { html: ex(num(r)) },
        [{ html: ex(num(a * b)), why: kind === "prod" ? "Pour un produit, on additionne les exposants, on ne les multiplie pas." : "Pour un quotient, on soustrait les exposants." },
         { html: ex(num(kind === "prod" ? a - b : a + b)), why: kind === "prod" ? "Pour un produit, on additionne les exposants." : "Pour un quotient, on soustrait les exposants (exposant du haut moins exposant du bas)." },
         { html: ex(num(kind === "prod" ? b - a : b - a === r ? a * b + 1 : b - a)), why: "Attention à l'ordre et aux signes des exposants." },
         { html: ex(num(r + 1)), why: "Recompte les exposants, en faisant attention aux signes." },
         { html: ex(num(r - 1)), why: "Recompte les exposants, en faisant attention aux signes." },
         { html: ex(num(r + 2)), why: "Recompte les exposants, en faisant attention aux signes." }],
        kind === "prod" ? `${ex("a")} × ${ex("b")} = ${ex("a+b")} : ${num(a)} + ${par2(b)} = ${num(r)}.` : `${ex("a")} ÷ ${ex("b")} = ${ex("a−b")} : ${num(a)} ${MINUS} ${par2(b)} = ${num(r)}.`);
    }
    if (kind === "pow") {
      const a = nz2(6), n = rnd(2, 4);
      return qcm(T, `Simplifie : (${ex(num(a))})<sup>${n}</sup>`, { html: ex(num(a * n)) },
        [{ html: ex(num(a + n)), why: "Pour une puissance de puissance, on multiplie les exposants." },
         { html: `${n}${ex(num(a))}`, why: `(${ex(num(a))})<sup>${n}</sup> veut dire ${ex(num(a))} multiplié ${n} fois par lui-même.` },
         { html: ex(String(Math.pow(Math.abs(a), n) * (a < 0 && n % 2 ? -1 : 1)).replace("-", MINUS)), why: "On multiplie les exposants, on ne fait pas une puissance de l'exposant." },
         { html: ex(num(a * n + (a > 0 ? 1 : -1))), why: "Pour une puissance de puissance, on multiplie les exposants." },
         { html: `${n}${ex(num(a * n))}`, why: "Le résultat est une seule exponentielle, sans coefficient devant." }],
        `(${ex("a")})<sup>n</sup> = ${ex("n × a")} : ${n} × ${par2(a)} = ${num(a * n)}.`);
    }
    if (kind === "inv") {
      const a = rnd(2, 9);
      return qcm(T, `Écris sous la forme e<sup>…</sup> : 1 ÷ ${ex(a)}`, { html: ex(num(-a)) },
        [{ html: ex(frac(1, a)), why: `1 ÷ ${ex(a)} n'est pas e à la puissance 1/${a}.` }, { html: `${MINUS}${ex(a)}`, why: "C'est l'exposant qui devient négatif, pas le nombre." },
         { html: ex(a), why: "On passe à l'inverse : l'exposant change de signe." }],
        `1 ÷ ${ex("a")} = ${ex("−a")}, donc 1 ÷ ${ex(a)} = ${ex(num(-a))}.`);
    }
    if (kind === "eq" || kind === "eqUn") {
      const a = nz2(5), x = nz(-6, 6), b = nz(-9, 9), c = kind === "eqUn" ? 0 : a * x + b;
      let xx = x, bb = b; if (kind === "eqUn") { bb = -a * x; }
      const right = kind === "eqUn" ? "1" : ex(num(c));
      return { theme: T, type: "input", prompt: `Résous : ${ex(linX(a, bb))} = ${right}<br><span class="small muted">x = ?</span>`,
        answer: { n: xx, d: 1 },
        explain: (kind === "eqUn" ? `1 = ${ex(0)}. ` : "") + `${ex("a")} = ${ex("b")} ⟺ a = b, donc ${linX(a, bb)} = ${num(kind === "eqUn" ? 0 : c)}. `
          + `${bb < 0 ? `J'ajoute ${-bb}` : `J'enlève ${bb}`} : ${mono(a)} = ${num((kind === "eqUn" ? 0 : c) - bb)}, puis je divise par ${num(a)} : x = ${num(xx)}.` };
    }
    if (kind === "eqAucune") {
      const k = rnd(1, 9);
      return qcm(T, `Résous : ${ex("x")} = ${MINUS}${k}`, { html: "Aucune solution" },
        [{ html: `x = ${MINUS}${k}`, why: `Si x = ${MINUS}${k}, alors ${ex("x")} = ${ex(MINUS + k)}, qui est positif.` }, { html: `x = ${k}`, why: `${ex(k)} est positif, pas égal à ${MINUS}${k}.` },
         { html: "x = 0", why: `${ex(0)} = 1.` }],
        `${ex("x")} est toujours strictement positif : il ne peut pas valoir ${MINUS}${k}. Il n'y a aucune solution.`);
    }
    if (kind === "deriv") {
      const k = nz2(6), m = nz(-9, 9);
      const f = `${k === 1 ? "" : k === -1 ? MINUS : num(k)}${ex("x")} ${m < 0 ? MINUS : "+"} ${mono(Math.abs(m))}`;
      const kp = k === 1 ? "" : k === -1 ? MINUS : num(k);
      return qcm(T, `Dérive : f(x) = ${f}`, { html: `${kp}${ex("x")} ${m < 0 ? MINUS : "+"} ${Math.abs(m)}` },
        [{ html: `${kp}${ex("x")}`, why: `La dérivée de ${mono(m)} vaut ${num(m)}, pas 0.` },
         { html: `${num(k)}x${ex("x−1")} ${m < 0 ? MINUS : "+"} ${Math.abs(m)}`, why: `${ex("x")} ne se dérive pas comme xⁿ : sa dérivée est ${ex("x")}.` },
         { html: `${ex("x")} ${m < 0 ? MINUS : "+"} ${Math.abs(m)}`, why: `On garde le coefficient ${num(k)} : (k${ex("x")})′ = k${ex("x")}.` }],
        `(${ex("x")})′ = ${ex("x")}, donc (${kp}${ex("x")})′ = ${kp}${ex("x")} ; et (${mono(m)})′ = ${num(m)}. Donc f ′(x) = ${kp}${ex("x")} ${m < 0 ? MINUS : "+"} ${Math.abs(m)}.`);
    }
    if (kind === "derivK") {
      const k = nz2(5), a = pick([1, 2, 3, 4]);
      const ak = a * k, coef = (c) => (c === 1 ? "" : c === -1 ? MINUS : num(c));
      return qcm(T, `Dérive : f(x) = ${coef(a)}${ex(mono(k))}`, { html: `${coef(ak)}${ex(mono(k))}` },
        [{ html: `${coef(a)}${ex(mono(k))}`, why: `Pour ${ex("kx")}, on multiplie par k (ici ${num(k)}).` },
         { html: `${coef(ak)}x${ex(mono(k))}`, why: "On multiplie par k, pas par kx." },
         { html: `${coef(a)}${ex(num(k))}`, why: "Le x reste dans l'exposant." }],
        `(${ex("kx")})′ = k${ex("kx")}. Ici k = ${num(k)} : f ′(x) = ${num(a)} × ${par2(k)}${ex(mono(k))} = ${coef(ak)}${ex(mono(k))}.`);
    }
    if (kind === "signe") {
      const x = nz(-5, 5);
      return qcm(T, `Quel est le signe de ${ex(num(x))} ?`, { html: "Strictement positif" },
        [{ html: "Strictement négatif", why: "Une exponentielle n'est jamais négative, même avec un exposant négatif." }, { html: "Nul", why: `${ex("x")} ne vaut jamais 0.` },
         { html: "Ça dépend du signe de l'exposant", why: `Même ${ex(MINUS + "5")} est positif : c'est 1 ÷ ${ex(5)}.` }],
        `Pour tout réel x, ${ex("x")} &gt; 0. Un exposant négatif donne un nombre entre 0 et 1, mais toujours positif.`);
    }
    return { theme: T, type: "input", prompt: `Combien vaut ${ex(0)} ?`, answer: { n: 1, d: 1 }, explain: `${ex(0)} = 1 (comme tout nombre non nul à la puissance 0).` };
  }

  // ---------- 12. Limites ----------
  const INF = "+∞", MINF = `${MINUS}∞`;
  function limites() {
    const k = nz(-9, 9), a = rnd(2, 9);
    const L = [
      [`${ex("x")}`, INF, INF, `Quand x devient très grand, ${ex("x")} devient très grand.`],
      [`${ex("x")}`, MINF, "0", `Quand x → ${MINF}, ${ex("x")} se rapproche de 0 (mais reste positif).`],
      [`${ex("x")} ${k < 0 ? MINUS : "+"} ${Math.abs(k)}`, MINF, num(k), `${ex("x")} → 0, donc ${ex("x")} ${k < 0 ? MINUS : "+"} ${Math.abs(k)} → ${num(k)}.`],
      [`${ex("x")} ${k < 0 ? MINUS : "+"} ${Math.abs(k)}`, INF, INF, `${ex("x")} → ${INF} ; ajouter un nombre ne change rien.`],
      [`${num(k)} ${MINUS} ${ex("x")}`, INF, MINF, `${ex("x")} → ${INF}, donc ${MINUS}${ex("x")} → ${MINF}.`],
      [`${num(k)} ${MINUS} ${ex("x")}`, MINF, num(k), `${ex("x")} → 0, donc il reste ${num(k)}.`],
      [`${a}${ex(MINUS + "x")}`, INF, "0", `Si x → ${INF}, alors ${MINUS}x → ${MINF}, donc ${ex(MINUS + "x")} → 0.`],
      [`${a}${ex(MINUS + "x")}`, MINF, INF, `Si x → ${MINF}, alors ${MINUS}x → ${INF}, donc ${ex(MINUS + "x")} → ${INF}.`],
      [`${ex("x")} + x`, INF, INF, `${ex("x")} → ${INF} et x → ${INF} : la somme → ${INF}.`],
      [`${ex("x")} ${MINUS} x`, MINF, INF, `${ex("x")} → 0 et ${MINUS}x → ${INF} (car x → ${MINF}) : la somme → ${INF}.`],
      [`1 ÷ (1 + ${ex("x")})`, INF, "0", `1 + ${ex("x")} → ${INF}, et 1 divisé par un nombre très grand → 0.`],
      [`1 ÷ (1 + ${ex("x")})`, MINF, "1", `1 + ${ex("x")} → 1, donc 1 ÷ (1 + ${ex("x")}) → 1.`],
      [`x<sup>2</sup> ${k < 0 ? MINUS : "+"} ${Math.abs(k)}`, INF, INF, `x<sup>2</sup> → ${INF} ; ajouter un nombre ne change rien.`],
      [`${MINUS}${a}x ${k < 0 ? MINUS : "+"} ${Math.abs(k)}`, INF, MINF, `x → ${INF}, donc ${MINUS}${a}x → ${MINF}.`],
      [`${a} ÷ x`, INF, "0", `${a} divisé par un nombre de plus en plus grand → 0.`],
      [`${num(k)} + 1 ÷ x`, INF, num(k), `1 ÷ x → 0, donc il reste ${num(k)}.`],
    ];
    const [f, at, res, why] = pick(L);
    const pool = [INF, MINF, "0", num(k), "1", num(a)].filter((v, i, arr) => arr.indexOf(v) === i && v !== res);
    return qcm("Limites", `Limite de ${f} quand x → ${at} ?`, { html: res },
      shuffle(pool).map((v) => ({ html: v, why: "Remplace chaque morceau par sa limite, en faisant attention aux signes." })), why);
  }

  // ---------- 13. Dérivées ----------
  // Polynôme à partir de [coef, exposant] (termes de degré décroissant)
  function termes(ts) {
    let out = "";
    ts.filter(([c]) => c !== 0).forEach(([c, e], k) => {
      const abs = Math.abs(c), sign = c < 0 ? MINUS : "+";
      const corps = e === 0 ? String(abs) : `${abs === 1 ? "" : abs}x${e > 1 ? `<sup>${e}</sup>` : ""}`;
      out += k === 0 ? (c < 0 ? MINUS : "") + corps : ` ${sign} ${corps}`;
    });
    return out || "0";
  }
  function derivees() {
    const T = "Dérivées";
    const kind = pick(["monome", "monome", "poly", "poly", "nombre", "tangente", "variations", "extremum"]);
    if (kind === "monome") {
      const a = nz2(9), n = rnd(2, 5);
      return qcm(T, `Dérive : f(x) = ${termes([[a, n]])}`, { html: `f ′(x) = ${termes([[n * a, n - 1]])}` },
        [{ html: `f ′(x) = ${termes([[a, n - 1]])}`, why: `On multiplie aussi le coefficient par l'exposant ${n}.` },
         { html: `f ′(x) = ${termes([[n * a, n]])}`, why: "On baisse l'exposant de 1." },
         { html: `f ′(x) = ${termes([[a * (n - 1), n - 1]])}`, why: `On multiplie par l'exposant de départ (${n}), pas par ${n - 1}.` },
         { html: `f ′(x) = ${termes([[n * a, n + 1]])}`, why: "L'exposant diminue de 1, il n'augmente pas." }],
        `(x<sup>n</sup>)′ = n x<sup>n−1</sup>, donc (${termes([[a, n]])})′ = ${n} × ${par2(a)} ${termes([[1, n - 1]])} = ${termes([[n * a, n - 1]])}.`);
    }
    if (kind === "poly") {
      const a = nz2(5), b = nz(-6, 6), c = nz(-9, 9), d = nz(-9, 9);
      const f = termes([[a, 3], [b, 2], [c, 1], [d, 0]]), fp = termes([[3 * a, 2], [2 * b, 1], [c, 0]]);
      return qcm(T, `Dérive : f(x) = ${f}`, { html: `f ′(x) = ${fp}` },
        [{ html: `f ′(x) = ${termes([[3 * a, 2], [2 * b, 1], [c + d, 0]])}`, why: `La dérivée d'une constante (${num(d)}) vaut 0.` },
         { html: `f ′(x) = ${termes([[a, 2], [b, 1], [c, 0]])}`, why: "On multiplie chaque coefficient par l'exposant : 3 pour x³, 2 pour x²." },
         { html: `f ′(x) = ${termes([[3 * a, 2], [-2 * b, 1], [c, 0]])}`, why: "Attention aux signes : on garde le signe de chaque terme." },
         { html: `f ′(x) = ${termes([[3 * a, 2], [2 * b, 1], [0, 0]])}`, why: `La dérivée de ${termes([[c, 1]])} vaut ${num(c)}.` }],
        `On dérive terme par terme : (${termes([[a, 3]])})′ = ${termes([[3 * a, 2]])}, (${termes([[b, 2]])})′ = ${termes([[2 * b, 1]])}, (${termes([[c, 1]])})′ = ${num(c)} et (${num(d)})′ = 0.`);
    }
    if (kind === "nombre" || kind === "tangente") {
      const a = nz2(5), b = nz(-8, 8), c = nz(-9, 9), k = nz(-4, 4), v = 2 * a * k + b;
      const f = termes([[a, 2], [b, 1], [c, 0]]);
      const q = kind === "nombre" ? `f(x) = ${f}. Calcule f ′(${num(k)}).` : `f(x) = ${f}. Quel est le coefficient directeur de la tangente au point d'abscisse ${num(k)} ?`;
      return { theme: T, type: "input", prompt: q, answer: { n: v, d: 1 },
        explain: `${kind === "tangente" ? "Le coefficient directeur de la tangente en a est f ′(a). " : ""}f ′(x) = ${termes([[2 * a, 1], [b, 0]])}, donc f ′(${num(k)}) = ${num(2 * a)} × ${par2(k)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${num(v)}.` };
    }
    if (kind === "variations") {
      const neg = Math.random() < 0.5, a = rnd(-3, 2), b = a + rnd(2, 5);
      return qcm(T, `On sait que f ′(x) ${neg ? "&lt;" : "&gt;"} 0 sur [${num(a)} ; ${num(b)}]. Sur cet intervalle, f est :`,
        { html: neg ? "décroissante" : "croissante" },
        [{ html: neg ? "croissante" : "décroissante", why: `Le signe de f ′ donne le sens de variation : f ′ ${neg ? "négative → f décroissante" : "positive → f croissante"}.` },
         { html: neg ? "négative" : "positive", why: "Le signe de f ′ ne donne pas le signe de f, mais son sens de variation." },
         { html: "constante", why: "f est constante seulement si f ′(x) = 0 sur tout l'intervalle." }],
        `Si f ′(x) &gt; 0, f est croissante ; si f ′(x) &lt; 0, f est décroissante.`);
    }
    const k = nz(-5, 5), min = Math.random() < 0.5;
    return qcm(T, `f ′ s'annule en x = ${num(k)} et change de signe : ${min ? "négative avant, positive après" : "positive avant, négative après"}. En ${num(k)}, f admet :`,
      { html: min ? "un minimum" : "un maximum" },
      [{ html: min ? "un maximum" : "un minimum", why: min ? "f descend puis remonte : c'est un creux, donc un minimum." : "f monte puis redescend : c'est un sommet, donc un maximum." },
       { html: "ni minimum ni maximum", why: "Quand f ′ s'annule en changeant de signe, f admet un extremum." },
       { html: "une valeur nulle : f(" + num(k) + ") = 0", why: "C'est f ′ qui vaut 0, pas forcément f." }],
      min ? "f ′ passe de − à + : f est décroissante puis croissante, elle admet un minimum." : "f ′ passe de + à − : f est croissante puis décroissante, elle admet un maximum.");
  }

  // ---------- 14. Type bac (petits problèmes en contexte) ----------
  const sep = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  function typeBac() {
    const T = "Type bac";
    const kind = pick(["arithTerme", "arithSeuil", "geoPlacement", "geoSeuil", "benefice", "tangente", "refroidissement", "evolution"]);
    const inp = (prompt, n, explain, hint) => ({ theme: T, type: "input", prompt, answer: { n, d: 1 }, explain, hint });
    if (kind === "arithTerme" || kind === "arithSeuil") {
      const u0 = pick([800, 1000, 1200, 1500, 2000]), r = pick([50, 80, 100, 120, 150, 200]), an = 2026;
      if (kind === "arithTerme") {
        const n = rnd(3, 9), v = u0 + n * r;
        return inp(`Une entreprise fabrique ${sep(u0)} pièces en ${an}. Chaque année, elle en fabrique ${r} de plus. On note u<sub>n</sub> la production en ${an} + n. Combien de pièces fabriquera-t-elle en ${an + n} ?`, v,
          `C'est une suite arithmétique : u<sub>0</sub> = ${sep(u0)} et r = ${r}. ${an + n} correspond à n = ${n}. u<sub>${n}</sub> = ${sep(u0)} + ${n} × ${r} = ${sep(v)}.`,
          `Repère u<sub>0</sub> (la valeur de départ) et la raison r (ce qu'on ajoute chaque année). Puis u<sub>n</sub> = u<sub>0</sub> + n × r, avec n = ${an + n} − ${an}.`);
      }
      const S = u0 + rnd(4, 12) * r + rnd(1, r - 1), n = Math.floor((S - u0) / r) + 1;
      return inp(`Une entreprise fabrique ${sep(u0)} pièces en ${an}, puis ${r} de plus chaque année. En quelle année sa production dépassera-t-elle ${sep(S)} pièces pour la première fois ?`, an + n,
        `u<sub>n</sub> = ${sep(u0)} + ${r}n. On cherche le premier n tel que ${sep(u0)} + ${r}n &gt; ${sep(S)}, soit n &gt; ${sep(S - u0)} ÷ ${r} ≈ ${((S - u0) / r).toFixed(1).replace(".", ",")}. Donc n = ${n}, c'est-à-dire l'année ${an + n}.`,
        `Écris u<sub>n</sub> = u<sub>0</sub> + r × n, puis résous l'inéquation u<sub>n</sub> &gt; ${sep(S)} comme une équation du premier degré. N'oublie pas d'ajouter n à ${an}.`);
    }
    if (kind === "geoPlacement") {
      const c = pick([1000, 2000, 2500, 3000, 5000]), t = pick([2, 3, 4, 5]), n = rnd(2, 6), v = Math.round(c * Math.pow(1 + t / 100, n));
      return inp(`On place ${sep(c)} € à ${t} % d'intérêts par an. Quelle somme aura-t-on au bout de ${n} ans ? (arrondie à l'euro)`, v,
        `Augmenter de ${t} %, c'est multiplier par ${(1 + t / 100).toFixed(2).replace(".", ",")} : la suite est géométrique. u<sub>${n}</sub> = ${sep(c)} × ${(1 + t / 100).toFixed(2).replace(".", ",")}<sup>${n}</sup> ≈ ${sep(v)} €.`,
        `Chaque année on multiplie par le même nombre : 1 + ${t}/100. C'est une suite géométrique : u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup>.`);
    }
    if (kind === "geoSeuil") {
      const c0 = pick([40, 50, 60, 75]), t = pick([2, 3, 4, 5]), pct = pick([70, 75, 80]), lim = c0 * pct / 100;
      let n = 0; while (c0 * Math.pow(1 - t / 100, n) >= lim) n++;
      return inp(`La batterie d'une voiture a une capacité de ${c0} kWh. Elle perd ${t} % de sa capacité chaque année. Au bout de combien d'années la capacité passe-t-elle sous ${String(lim).replace(".", ",")} kWh ?`, n,
        `c<sub>n</sub> = ${c0} × ${(1 - t / 100).toFixed(2).replace(".", ",")}<sup>n</sup>. Avec la calculatrice : c<sub>${n - 1}</sub> ≈ ${(c0 * Math.pow(1 - t / 100, n - 1)).toFixed(2).replace(".", ",")} et c<sub>${n}</sub> ≈ ${(c0 * Math.pow(1 - t / 100, n)).toFixed(2).replace(".", ",")}. Réponse : ${n} ans.`,
        `Perdre ${t} %, c'est multiplier par ${(1 - t / 100).toFixed(2).replace(".", ",")}. Calcule les termes un par un (ou avec le tableau de la calculatrice) jusqu'à passer sous ${String(lim).replace(".", ",")}.`);
    }
    if (kind === "benefice") {
      const a = pick([1, 2, 3]), x0 = rnd(3, 9), b = 2 * a * x0, c = rnd(5, 30);
      return inp(`Le bénéfice d'une entreprise (en milliers d'euros) est B(x) = ${MINUS}${a === 1 ? "" : a}x<sup>2</sup> + ${b}x ${MINUS} ${c}, pour x centaines de pièces. Pour quelle valeur de x le bénéfice est-il maximal ?`, x0,
        `B′(x) = ${MINUS}${2 * a}x + ${b}. B′(x) = 0 ⟺ x = ${b} ÷ ${2 * a} = ${x0}. B′ est positive avant ${x0} et négative après : le bénéfice est maximal pour x = ${x0}.`,
        `Calcule B′(x), puis résous B′(x) = 0 : c'est là que B passe de croissante à décroissante.`);
    }
    if (kind === "tangente") {
      const b = nz(-5, 5), c = nz(-6, 6); let k = nz(-3, 3); while (2 * k + b === 0) k = nz(-3, 3);
      const fk = k * k + b * k + c, m = 2 * k + b, p = fk - m * k;
      const eq = (mm, pp) => `y = ${mm === 0 ? "" : mono(mm)}${mm === 0 ? num(pp) : pp === 0 ? "" : pp < 0 ? ` ${MINUS} ${Math.abs(pp)}` : ` + ${pp}`}`;
      return Object.assign(qcm(T, `Soit f(x) = ${poly(1, b, c)}. Quelle est l'équation de la tangente à la courbe de f au point d'abscisse ${num(k)} ?`, { html: eq(m, p) },
        [{ html: eq(fk, m), why: "On a inversé : le coefficient directeur est f ′(a), et non f(a)." },
         { html: eq(m, fk), why: `y = f ′(a)(x − a) + f(a) : il faut développer, l'ordonnée à l'origine n'est pas f(a).` },
         { html: eq(m, p + 2 * m * (k === 0 ? 1 : k)), why: "Attention au signe en développant f ′(a)(x − a)." },
         { html: eq(-m, p), why: "Vérifie le signe de f ′(a)." }],
        `f ′(x) = ${mono(2)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)}, donc f ′(${num(k)}) = ${num(m)} et f(${num(k)}) = ${num(fk)}. y = ${num(m)}(x ${k < 0 ? "+" : MINUS} ${Math.abs(k)}) ${fk < 0 ? MINUS : "+"} ${Math.abs(fk)}, soit ${eq(m, p)}.`
      ), { hint: "Calcule f ′(a) et f(a) (a est l'abscisse donnée), puis écris y = f ′(a)(x − a) + f(a) et développe." });
    }
    if (kind === "refroidissement") {
      const Ta = pick([18, 20, 22]), d = pick([60, 70, 80]), lim = Math.random() < 0.5;
      return inp(lim ? `La température d'un composant (en °C) est T(t) = ${Ta} + ${d}e<sup>${MINUS}0,2t</sup>, t en minutes. Vers quelle température tend-il quand t devient très grand ?`
        : `La température d'un composant (en °C) est T(t) = ${Ta} + ${d}e<sup>${MINUS}0,2t</sup>, t en minutes. Quelle est sa température au départ (t = 0) ?`, lim ? Ta : Ta + d,
        lim ? `Quand t → +∞, ${MINUS}0,2t → ${MINUS}∞, donc e<sup>${MINUS}0,2t</sup> → 0 et T(t) → ${Ta} °C.` : `T(0) = ${Ta} + ${d} × e<sup>0</sup> = ${Ta} + ${d} × 1 = ${Ta + d} °C.`,
        lim ? `Que devient e<sup>${MINUS}0,2t</sup> quand t devient très grand ? (e<sup>x</sup> → 0 quand x → ${MINUS}∞)` : `Remplace t par 0 et souviens-toi que e<sup>0</sup> = 1.`);
    }
    const v0 = pick([40, 50, 80, 120, 200]), t = pick([5, 10, 15, 20, 25, -10, -20, -25]), v1 = v0 * (1 + t / 100);
    return inp(`Le prix d'un article passe de ${v0} € à ${String(v1).replace(".", ",")} €. Quel est le taux d'évolution, en % ? (négatif si c'est une baisse)`, t,
      `Taux = (valeur finale − valeur initiale) ÷ valeur initiale = (${String(v1).replace(".", ",")} − ${v0}) ÷ ${v0} = ${String(t / 100).replace(".", ",").replace("-", MINUS)}, soit ${num(t)} %.`,
      `Calcule (valeur finale − valeur initiale) ÷ valeur initiale, puis multiplie par 100.`);
  }

  // ---------- 15. Nombres complexes ----------
  // Écriture algébrique a + bi
  function cx(a, b) {
    const im = b === 0 ? "" : `${Math.abs(b) === 1 ? "" : Math.abs(b)}i`;
    if (a === 0 && b === 0) return "0";
    if (a === 0) return (b < 0 ? MINUS : "") + im;
    if (b === 0) return num(a);
    return `${num(a)} ${b < 0 ? MINUS : "+"} ${im}`;
  }

  // ---------- Nombres complexes : forme trigonométrique (sans forme exponentielle) ----------
  // Valeurs remarquables : 0, ±1, ±1/2 ("h"), ±√2/2 ("q"), ±√3/2 ("t")
  const TRIG_VAL = { "0": "0", "1": "1", "h": "1/2", "q": "√2/2", "t": "√3/2" };
  const trigTxt = (v) => (v.startsWith("-") ? MINUS + TRIG_VAL[v.slice(1)] : TRIG_VAL[v]);
  const ANGLES = [
    ["0", "1", "0"], ["π/6", "t", "h"], ["π/4", "q", "q"], ["π/3", "h", "t"], ["π/2", "0", "1"],
    ["2π/3", "-h", "t"], ["3π/4", "-q", "q"], ["5π/6", "-t", "h"], ["π", "-1", "0"],
    [MINUS + "π/6", "t", "-h"], [MINUS + "π/4", "q", "-q"], [MINUS + "π/3", "h", "-t"], [MINUS + "π/2", "0", "-1"],
    [MINUS + "2π/3", "-h", "-t"], [MINUS + "3π/4", "-q", "-q"], [MINUS + "5π/6", "-t", "-h"],
  ];
  // r × (valeur remarquable) : renvoie {k, rac3} représentant k ou k√3
  function partTrig(v, k) {
    const sg = v.startsWith("-") ? -1 : 1, u = v.replace("-", "");
    if (u === "0") return { k: 0, r3: false };
    if (u === "1") return { k: sg * k, r3: false };   // axe : r = k
    if (u === "q") return { k: sg * k, r3: false };   // r = k√2
    if (u === "h") return { k: sg * k, r3: false };   // r = 2k
    return { k: sg * k, r3: true };                   // "t", r = 2k
  }
  const famille = (c, s) => ([c, s].some((v) => v.includes("q")) ? "q" : [c, s].some((v) => /h|t/.test(v)) ? "ht" : "axe");
  function rTxt(fam, k) {
    if (fam === "q") return k === 1 ? "√2" : `${k}√2`;
    if (fam === "ht") return String(2 * k);
    return String(k);
  }
  function cxr(re, im) { // re, im : {k, r3}
    const t = (p) => (p.r3 ? (Math.abs(p.k) === 1 ? "√3" : `${Math.abs(p.k)}√3`) : String(Math.abs(p.k)));
    const imTxt = im.k === 0 ? "" : im.r3 ? `i${t(im)}` : `${Math.abs(im.k) === 1 ? "" : Math.abs(im.k)}i`;
    if (re.k === 0 && im.k === 0) return "0";
    if (re.k === 0) return (im.k < 0 ? MINUS : "") + imTxt;
    const reTxt = (re.k < 0 ? MINUS : "") + t(re);
    if (im.k === 0) return reTxt;
    return `${reTxt} ${im.k < 0 ? MINUS : "+"} ${imTxt}`;
  }
  const neg = (p) => ({ k: -p.k, r3: p.r3 });
  const trigForme = (r, th) => {
    const a = th.startsWith(MINUS) ? `(${th})` : th;
    return `${r === "1" ? "" : r}(cos ${a} + i sin ${a})`;
  };
  function complexesTrigo(kind) {
    const T = "Nombres complexes";
    if (kind === "valtrig") {
      const [th, c, s] = pick(ANGLES.filter((x) => !x[0].startsWith(MINUS) || Math.random() < 0.3));
      const isCos = Math.random() < 0.5, v = isCos ? c : s, autre = isCos ? s : c;
      const pool = ["0", "1", "-1", "h", "-h", "q", "-q", "t", "-t"].filter((x) => x !== v);
      const ds = [];
      if (autre !== v) ds.push({ html: trigTxt(autre), why: isCos ? "Ça, c'est le sinus. Le cosinus se lit sur l'axe horizontal." : "Ça, c'est le cosinus. Le sinus se lit sur l'axe vertical." });
      const opp = v.startsWith("-") ? v.slice(1) : v === "0" ? null : "-" + v;
      if (opp) ds.push({ html: trigTxt(opp), why: "Attention au signe : regarde dans quel quart du cercle se trouve l'angle." });
      shuffle(pool).forEach((x) => ds.push({ html: trigTxt(x), why: "Revois le tableau des valeurs remarquables." }));
      const ang = th.startsWith(MINUS) ? `(${th})` : th;
      return qcm(T, `Combien vaut ${isCos ? "cos" : "sin"} ${ang} ?`, { html: trigTxt(v) }, ds,
        `cos ${ang} = ${trigTxt(c)} et sin ${ang} = ${trigTxt(s)}.`);
    }
    // nombre z = r(cos θ + i sin θ) avec valeurs « propres »
    const [th, c, s] = pick(ANGLES), fam = famille(c, s);
    const k = fam === "q" ? pick([1, 1, 2, 3]) : fam === "ht" ? pick([1, 1, 2, 3]) : pick([2, 3, 4, 5, 6]);
    const re = partTrig(c, k), im = partTrig(s, k), r = rTxt(fam, k), z = cxr(re, im);
    if (kind === "modtrig") {
      const [th2, c2, s2] = pick(ANGLES.filter((x) => /h|t/.test(x[1] + x[2])));
      const k2 = pick([1, 2, 3, 4]), pa = partTrig(c2, k2), pb = partTrig(s2, k2), z2 = cxr(pa, pb);
      const carre = (p) => p.k * p.k * (p.r3 ? 3 : 1);
      const detail = (p) => (p.r3 ? ` (car (${Math.abs(p.k) === 1 ? "" : Math.abs(p.k)}√3)² = ${carre(p)})` : "");
      return { theme: T, type: "input", prompt: `Calcule le module de z = ${z2}.`, answer: { n: 2 * k2, d: 1 },
        explain: `|z| = √(a² + b²). Ici a² = ${carre(pa)}${detail(pa)} et b² = ${carre(pb)}${detail(pb)}, donc |z| = √${4 * k2 * k2} = ${2 * k2}.` };
    }
    if (kind === "versAlg") {
      const swap = { html: cxr(partTrig(s, k), partTrig(c, k)), why: "Tu as inversé cos et sin : a = r cos θ (partie réelle) et b = r sin θ." };
      const ds = [swap,
        { html: cxr(neg(re), im), why: "Erreur de signe sur la partie réelle : vérifie le signe de cos θ." },
        { html: cxr(re, neg(im)), why: "Erreur de signe sur la partie imaginaire : vérifie le signe de sin θ." },
        { html: cxr(neg(re), neg(im)), why: "Vérifie les signes de cos θ et de sin θ." },
        { html: cxr(neg(partTrig(s, k)), partTrig(c, k)), why: "Tu as inversé cos et sin : a = r cos θ et b = r sin θ." },
        { html: cxr(partTrig(s, k), neg(partTrig(c, k))), why: "Tu as inversé cos et sin : a = r cos θ et b = r sin θ." }];
      return qcm(T, `Écris sous forme algébrique : z = ${trigForme(r, th)}`, { html: z }, ds,
        `a = r cos θ et b = r sin θ, avec r = ${r}, cos θ = ${trigTxt(c)} et sin θ = ${trigTxt(s)}. Donc z = ${z}.`);
    }
    // argument
    const idx = ANGLES.findIndex((x) => x[0] === th);
    const ds = [];
    const parLabel = (cc, ss) => ANGLES.find((x) => x[1] === cc && x[2] === ss);
    const flip = (v) => (v === "0" ? "0" : v.startsWith("-") ? v.slice(1) : "-" + v);
    const cand = [
      [parLabel(s, c), "Tu as inversé cos et sin : cos θ = a / r et sin θ = b / r."],
      [parLabel(c, flip(s)), "Attention au signe de la partie imaginaire : si b < 0, l'argument est négatif."],
      [parLabel(flip(c), s), "Attention au signe de la partie réelle : si a < 0, cos θ est négatif."],
      [parLabel(flip(c), flip(s)), "Vérifie les signes de a et de b."],
      [ANGLES[(idx + 4) % ANGLES.length], "Calcule cos θ = a / r et sin θ = b / r, puis cherche l'angle dans le tableau."],
    ];
    shuffle(ANGLES.filter((x) => famille(x[1], x[2]) === fam)).forEach((x) => cand.push([x, "Calcule cos θ = a / r et sin θ = b / r, puis cherche l'angle qui a ces deux valeurs."]));
    cand.forEach(([x, why]) => { if (x && x[0] !== th) ds.push({ html: x[0], why }); });
    return qcm(T, `Quel est un argument de z = ${z} ?`, { html: th }, ds,
      `|z| = ${r}. cos θ = a / r = ${trigTxt(c)} et sin θ = b / r = ${trigTxt(s)}, donc θ = ${th}. Ainsi z = ${trigForme(r, th)}.`);
  }

  function complexes() {
    const T = "Nombres complexes";
    const kind = pick(["puiss", "reim", "somme", "produit", "produit", "conjugue", "module", "zzbar",
      "valtrig", "versAlg", "versAlg", "argument", "argument", "modtrig"]);
    if (["valtrig", "versAlg", "argument", "modtrig"].includes(kind)) return complexesTrigo(kind);
    if (kind === "puiss") {
      const n = rnd(2, 8), r = ["1", "i", MINUS + "1", MINUS + "i"][n % 4];
      return qcm(T, `Combien vaut i<sup>${n}</sup> ?`, { html: r },
        ["1", "i", MINUS + "1", MINUS + "i"].filter((x) => x !== r).map((x) => ({ html: x, why: "Les puissances de i reviennent tous les 4 : i¹ = i, i² = −1, i³ = −i, i⁴ = 1." })),
        `i² = −1, i³ = −i, i⁴ = 1, puis ça recommence. ${n} = 4 × ${Math.floor(n / 4)} + ${n % 4}, donc i<sup>${n}</sup> = ${r}.`);
    }
    if (kind === "reim") {
      const a = nz(-9, 9), b = nz(-9, 9), re = Math.random() < 0.5;
      return { theme: T, type: "input", prompt: `Quelle est la partie ${re ? "réelle" : "imaginaire"} de z = ${cx(a, b)} ?`, answer: { n: re ? a : b, d: 1 },
        explain: `z = a + bi avec a = ${num(a)} (partie réelle) et b = ${num(b)} (partie imaginaire). Attention : la partie imaginaire est le nombre b, sans le i.` };
    }
    if (kind === "somme") {
      const a = nz(-9, 9), b = nz(-9, 9), moins = Math.random() < 0.5;
      let c, d, r;
      do { c = nz(-9, 9); d = nz(-9, 9); r = moins ? [a - c, b - d] : [a + c, b + d]; } while (r[0] === 0 || r[1] === 0 || r[0] === r[1]);
      return qcm(T, `Calcule : (${cx(a, b)}) ${moins ? MINUS : "+"} (${cx(c, d)})`, { html: cx(...r) },
        [{ html: cx(moins ? a - c : a + c, moins ? b + d : b - d), why: moins ? "On soustrait aussi la partie imaginaire : b − d." : "On additionne les parties imaginaires : b + d." },
         { html: cx(moins ? a + c : a - c, r[1]), why: moins ? "Le moins devant la parenthèse s'applique à la partie réelle aussi." : "On additionne les parties réelles." },
         { html: cx(r[0] + r[1], 0), why: "On ne mélange pas parties réelles et imaginaires." },
         { html: cx(r[1], r[0]), why: "Partie réelle et partie imaginaire ont été inversées." }],
        `On regroupe les parties réelles et les parties imaginaires : (${num(a)} ${moins ? MINUS : "+"} ${par2(c)}) + (${num(b)} ${moins ? MINUS : "+"} ${par2(d)})i = ${cx(...r)}.`);
    }
    if (kind === "produit") {
      const a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5), d = nz(-5, 5);
      const re = a * c - b * d, im = a * d + b * c;
      return qcm(T, `Calcule : (${cx(a, b)})(${cx(c, d)})`, { html: cx(re, im) },
        [{ html: cx(a * c + b * d, im), why: "N'oublie pas que i² = −1 : le terme bd·i² devient −bd." },
         { html: cx(a * c, b * d), why: "Il faut développer complètement (double distributivité) : 4 produits." },
         { html: cx(re, a * d - b * c), why: "Vérifie les signes de ad et bc." },
         { html: cx(a * c - b * d, im + 1), why: "Recompte la partie imaginaire : ad + bc." }],
        `On développe : ${num(a)} × ${par2(c)} + ${num(a)} × ${par2(d)}i + ${par2(b)}i × ${par2(c)} + ${par2(b)} × ${par2(d)}i². Comme i² = −1 : (${num(a * c)} ${MINUS} ${par2(b * d)}) + (${num(a * d)} + ${par2(b * c)})i = ${cx(re, im)}.`);
    }
    if (kind === "conjugue") {
      const a = nz(-9, 9); let b = nz(-9, 9); while (Math.abs(b) === Math.abs(a)) b = nz(-9, 9);
      return qcm(T, `Quel est le conjugué de z = ${cx(a, b)} ?`, { html: cx(a, -b) },
        [{ html: cx(-a, b), why: "Le conjugué change le signe de la partie imaginaire, pas de la partie réelle." },
         { html: cx(-a, -b), why: "Ça, c'est l'opposé −z. Le conjugué ne change que la partie imaginaire." },
         { html: cx(b, a), why: "On n'échange pas partie réelle et partie imaginaire." },
         { html: cx(a, b), why: "C'est z lui-même : le conjugué change le signe de la partie imaginaire." }],
        `Le conjugué de a + bi est a − bi : on change seulement le signe de la partie imaginaire. Donc z̄ = ${cx(a, -b)}.`);
    }
    if (kind === "module") {
      const [p, q, m] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [0, 7, 7], [12, 5, 13]]);
      const sw = Math.random() < 0.5, a = (sw ? q : p) * pick([1, -1]), b = (sw ? p : q) * pick([1, -1]);
      return { theme: T, type: "input", prompt: `Calcule le module de z = ${cx(a, b)}.`, answer: { n: m, d: 1 },
        explain: `|z| = √(a² + b²) = √(${par2(a)}² + ${par2(b)}²) = √(${a * a} + ${b * b}) = √${m * m} = ${m}. Un module est toujours positif.` };
    }
    const a = nz(-6, 6), b = nz(-6, 6);
    return { theme: T, type: "input", prompt: `Calcule z × z̄ pour z = ${cx(a, b)}.`, answer: { n: a * a + b * b, d: 1 },
      explain: `z × z̄ = (a + bi)(a − bi) = a² + b² (un réel positif). Ici : ${par2(a)}² + ${par2(b)}² = ${a * a} + ${b * b} = ${a * a + b * b}.` };
  }

  // ---------- Coup de pouce : un indice adapté à chaque type de question ----------
  // Règles [thème, motif cherché dans l'énoncé (sans HTML), indice]. La première règle qui correspond l'emporte.
  const REGLES_INDICES = [
    ["Carrés", /carré de quel/, "Cherche le nombre qui, multiplié par lui-même, donne ce résultat (par exemple 9 × 9 = 81)."],
    ["Carrés", /./, "Un carré, c'est le nombre multiplié par lui-même : 13² = 13 × 13."],
    ["Fractions", /÷/, "Diviser par une fraction, c'est multiplier par son inverse : (a/b) ÷ (c/d) = (a/b) × (d/c). Puis simplifie."],
    ["Fractions", /×/, "Multiplie les numérateurs entre eux et les dénominateurs entre eux, puis simplifie. Attention au signe."],
    ["Fractions", /./, "Mets les deux fractions au même dénominateur, puis ajoute ou soustrais les numérateurs. Attention aux signes moins."],
    ["Nombres négatifs", /\^2 et/, "(−9)² = (−9) × (−9) : le carré porte sur −9. Mais −9² = −(9 × 9) : le carré ne porte que sur 9."],
    ["Nombres négatifs", /^\S+ [+−] \d+ [×÷]/, "La multiplication (ou la division) d'abord, puis l'addition ou la soustraction."],
    ["Nombres négatifs", /[×÷]/, "Règle des signes : deux signes identiques donnent +, deux signes contraires donnent −."],
    ["Nombres négatifs", /− \(−/, "Soustraire un nombre négatif, c'est ajouter son opposé : a − (−b) = a + b."],
    ["Nombres négatifs", /\+ \(−/, "Ajouter un nombre négatif, c'est reculer : a + (−b) = a − b."],
    ["Nombres négatifs", /./, "Imagine une droite graduée : avec + tu avances, avec − tu recules."],
    ["Puissances", /\^−/, "Un exposant négatif donne un inverse : a⁻ⁿ = 1 ÷ aⁿ."],
    ["Puissances", /\^0/, "Tout nombre non nul à la puissance 0 vaut 1."],
    ["Puissances", /\)\^/, "Puissance de puissance : on multiplie les exposants, (aⁿ)ᵐ = aⁿˣᵐ."],
    ["Puissances", /×/, "Même nombre multiplié : on additionne les exposants, aⁿ × aᵐ = aⁿ⁺ᵐ."],
    ["Puissances", /[\/÷]/, "Même nombre divisé : on soustrait les exposants, aⁿ ÷ aᵐ = aⁿ⁻ᵐ."],
    ["Notation scientifique", /Écris 0,/, "Le nombre est plus petit que 1 : écris-le a × 10⁻ⁿ avec 1 ≤ a < 10. L'exposant est négatif : compte de combien de rangs la virgule va vers la droite."],
    ["Notation scientifique", /./, "Écris a × 10ⁿ avec 1 ≤ a < 10 : compte de combien de rangs la virgule se déplace vers la gauche."],
    ["Pourcentages", /c'est multiplier par/, "Augmenter de t % : × (1 + t/100). Diminuer de t % : × (1 − t/100)."],
    ["Pourcentages", /moyen/, "Le taux moyen t vérifie (1 + t)ⁿ = coefficient total. Cherche le nombre qui, multiplié n fois par lui-même, donne ce coefficient."],
    ["Pourcentages", /[Ii]ndic.*Combien/, "Un indice de 120 veut dire 120 % de la valeur de l'année de base : multiplie cette valeur par 120 ÷ 100."],
    ["Pourcentages", /[Ii]ndic/, "Taux entre deux indices = (indice d'arrivée − indice de départ) ÷ indice de départ."],
    ["Pourcentages", /puis/, "Les coefficients multiplicateurs se multiplient : par exemple 1,1 × 0,9 = 0,99."],
    ["Pourcentages", /taux/, "Taux = (valeur finale − valeur initiale) ÷ valeur initiale, puis × 100."],
    ["Pourcentages", /./, "Calcule le coefficient multiplicateur (1 + t/100 pour une hausse, 1 − t/100 pour une baisse), puis multiplie le prix."],
    ["Développer", /\)\(/, "(a + b)(a − b) = a² − b². Attention : (3x)² = 9x²."],
    ["Développer", /\+ \d+\)\^2/, "(a + b)² = a² + 2ab + b². N'oublie pas le double produit 2ab, et (kx)² = k²x²."],
    ["Développer", /./, "(a − b)² = a² − 2ab + b². N'oublie pas le double produit 2ab, et (kx)² = k²x²."],
    ["Factoriser", /^Factorise \S*x\^2 − \d+$/, "Différence de deux carrés : a² − b² = (a − b)(a + b). De quoi chaque terme est-il le carré ?"],
    ["Factoriser", /− \d+x/, "Forme a² − 2ab + b² = (a − b)² : a vient du premier terme, b du dernier."],
    ["Factoriser", /./, "Forme a² + 2ab + b² = (a + b)² : a vient du premier terme, b du dernier."],
    ["Suites", /∑/, "Remplace k par chaque valeur, de la valeur du bas à celle du haut, puis additionne tous les termes."],
    ["Suites", /1 \+ 2 \+ 3/, "1 + 2 + … + n = n × (n + 1) ÷ 2."],
    ["Suites", /arithmétique.*somme/, "Somme de termes d'une suite arithmétique = nombre de termes × (premier terme + dernier terme) ÷ 2."],
    ["Suites", /géométrique.*somme/, "Somme = premier terme × (1 − q^(nombre de termes)) ÷ (1 − q). Tu peux aussi calculer les termes et les additionner."],
    ["Suites", /arithmétique.*terme général/, "Suite arithmétique : uₙ = u₀ + n × r."],
    ["Suites", /terme général/, "Suite géométrique : vₙ = v₀ × qⁿ."],
    ["Suites", /raison \?/, "De u₀ à uₙ, on ajoute n fois la raison : uₙ = u₀ + n × r. Écris cette égalité et résous-la."],
    ["Suites", /arithmétique/, "Suite arithmétique : uₙ = u₀ + n × r. Attention au signe de r."],
    ["Suites", /géométrique/, "Suite géométrique : vₙ = v₀ × qⁿ. Si q est négatif, le signe change à chaque terme."],
    ["Suites", /n\+1/, "Calcule les termes un par un : u₁ à partir de u₀, puis u₂ à partir de u₁."],
    ["Suites", /premiers termes/, "Regarde comment on passe d'un terme au suivant : ajoute-t-on toujours le même nombre (arithmétique) ou multiplie-t-on toujours par le même nombre (géométrique) ?"],
    ["Équations", /Que vaut x/, "Ax = B : on divise par A, avec son signe. Deux signes moins donnent un résultat positif."],
    ["Équations", /raison r/, "Pour passer d'un terme à un autre, on ajoute la raison autant de fois qu'il y a de rangs d'écart. Écris l'équation, puis résous-la."],
    ["Équations", /Pour quelle valeur de n/, "Remplace uₙ par la valeur donnée, puis résous l'équation en n comme d'habitude (enlève le nombre seul, puis divise)."],
    ["Équations", /\(x\//, "x est divisé par un nombre : enlève d'abord le nombre seul, puis multiplie par ce nombre."],
    ["Équations", /\(\d+\/\d+\) x/, "Pour isoler x, multiplie les deux côtés par l'inverse de la fraction."],
    ["Équations", /\d\(x/, "Commence par développer la parenthèse, puis regroupe les x d'un côté et les nombres de l'autre."],
    ["Équations", /x.*=.*x/, "Mets tous les x du même côté (en enlevant ou en ajoutant des x des deux côtés), puis les nombres de l'autre côté."],
    ["Équations", /^Résous : x [+−] \d+ = −?\d+$/, "Il n'y a qu'un x : enlève ou ajoute le nombre seul des deux côtés pour isoler x."],
    ["Équations", /./, "Enlève ou ajoute le nombre seul des deux côtés, puis divise par le nombre devant x."],
    ["Second degré", /discriminant/, "Repère a, b et c avec leurs signes, puis calcule Δ = b² − 4ac. b² est toujours positif."],
    ["Second degré", /\)\(.*= 0/, "Un produit est nul si l'un des facteurs est nul : chaque parenthèse peut valoir 0."],
    ["Second degré", /x\^2 = \d/, "x² = a avec a positif : deux solutions, √a et −√a."],
    ["Second degré", /^Résous : \d*x\^2 \+ \d+ = 0$/, "Isole x² : x² = un nombre négatif. Un carré peut-il être négatif ?"],
    ["Second degré", /^Résous : \d*x\^2 − \d+ = 0$/, "Différence de deux carrés : a² − b² = (a − b)(a + b). De quoi chaque terme est-il le carré ?"],
    ["Second degré", /x\^2 [+−] \d*x = 0$/, "Factorise par x : x(x + k) = 0, puis utilise le produit nul. Ne divise surtout pas par x."],
    ["Second degré", /./, "Repère a, b et c, calcule Δ = b² − 4ac, puis : Δ > 0 → deux solutions (−b ± √Δ) ÷ 2a ; Δ = 0 → une seule ; Δ < 0 → aucune."],
    ["Exponentielle", /Dérive.*e\^(−?\d+x|−x)/, "(eᵏˣ)′ = k eᵏˣ : on multiplie par le nombre devant x dans l'exposant."],
    ["Exponentielle", /Dérive/, "(eˣ)′ = eˣ, donc (k eˣ)′ = k eˣ. Et la dérivée de mx est m."],
    ["Exponentielle", /= −\d/, "Une exponentielle est toujours strictement positive. Peut-elle être égale à un nombre négatif ?"],
    ["Exponentielle", /Résous.* = 1(x|$)/, "Écris 1 = e⁰, puis utilise eᵃ = eᵇ ⟺ a = b."],
    ["Exponentielle", /Résous/, "eᵃ = eᵇ ⟺ a = b : écris l'égalité des exposants, puis résous l'équation du premier degré."],
    ["Exponentielle", /signe/, "Une exponentielle est toujours strictement positive, même avec un exposant négatif."],
    ["Exponentielle", /e\^0/, "Tout nombre non nul à la puissance 0 vaut 1."],
    ["Exponentielle", /^Écris sous la forme/, "1 ÷ eᵃ = e⁻ᵃ : l'exposant change de signe."],
    ["Exponentielle", /\)\^/, "(eᵃ)ⁿ = eⁿˣᵃ : on multiplie les exposants."],
    ["Exponentielle", /×/, "eᵃ × eᵇ = eᵃ⁺ᵇ : on additionne les exposants."],
    ["Exponentielle", /÷/, "eᵃ ÷ eᵇ = eᵃ⁻ᵇ : on soustrait les exposants. Attention, soustraire un nombre négatif revient à ajouter."],
    ["Limites", /1 ÷ \(1 \+ e/, "Cherche d'abord la limite de 1 + eˣ, puis divise 1 par cette limite."],
    ["Limites", /e\^−x/, "Si x → +∞, alors −x → −∞ ; si x → −∞, alors −x → +∞. Puis utilise les limites de l'exponentielle."],
    ["Limites", /e\^x.*−∞/, "Quand x → −∞, eˣ se rapproche de 0 (et pas de −∞). Remplace eˣ par 0."],
    ["Limites", /e\^x/, "Quand x → +∞, eˣ devient très grand (+∞). Remplace eˣ par +∞."],
    ["Limites", /÷ x/, "Un nombre divisé par un nombre de plus en plus grand se rapproche de 0."],
    ["Limites", /x\^2/, "Quand x → +∞, x² devient très grand. Ajouter ou enlever un nombre ne change rien."],
    ["Limites", /./, "Quand x → +∞, le terme en x devient très grand. Regarde le signe devant x."],
    ["Dérivées", /Dérive/, "(xⁿ)′ = n xⁿ⁻¹ : multiplie par l'exposant puis baisse-le de 1. Une constante se dérive en 0."],
    ["Dérivées", /tangente/, "Le coefficient directeur de la tangente au point d'abscisse a, c'est f ′(a) : dérive, puis remplace x par a."],
    ["Dérivées", /Calcule f ′/, "Calcule d'abord f ′(x), puis remplace x par la valeur demandée (attention aux signes)."],
    ["Dérivées", /s'annule/, "Imagine la courbe : si elle descend puis remonte, c'est un creux ; si elle monte puis redescend, c'est un sommet."],
    ["Dérivées", /./, "Le signe de f ′ donne le sens de variation : f ′ > 0 → croissante, f ′ < 0 → décroissante."],
    ["Nombres complexes", /^Combien vaut (cos|sin)/, "Utilise le tableau des valeurs remarquables (0, π/6, π/4, π/3, π/2). Pour un angle négatif : cos(−θ) = cos θ et sin(−θ) = −sin θ ; pour π − θ : cos change de signe, sin ne change pas."],
    ["Nombres complexes", /sous forme algébrique/, "Si z = r(cos θ + i sin θ), alors a = r × cos θ et b = r × sin θ. Remplace cos θ et sin θ par leurs valeurs exactes."],
    ["Nombres complexes", /argument/, "Calcule r = |z|, puis cos θ = a / r et sin θ = b / r. Cherche l'angle qui a ces deux valeurs, en regardant les signes de a et de b."],
    ["Nombres complexes", /module de z = .*√3/, "|z| = √(a² + b²). Attention : (k√3)² = 3k²."],
    ["Nombres complexes", /i\^\d/, "i² = −1, i³ = −i, i⁴ = 1, puis ça recommence tous les 4."],
    ["Nombres complexes", /partie réelle/, "Dans z = a + bi, la partie réelle est a : le nombre sans i."],
    ["Nombres complexes", /partie imaginaire/, "Dans z = a + bi, la partie imaginaire est b : le nombre devant i, avec son signe, mais sans le i."],
    ["Nombres complexes", /\)\(/, "Développe les 4 produits (double distributivité), puis remplace i² par −1."],
    ["Nombres complexes", /\) − \(/, "Le moins s'applique aux deux parties : soustrais les parties réelles, puis les parties imaginaires."],
    ["Nombres complexes", /\) \+ \(/, "Ajoute les parties réelles entre elles, puis les parties imaginaires entre elles."],
    ["Nombres complexes", /conjugué/, "Le conjugué de a + bi est a − bi : seul le signe de la partie imaginaire change."],
    ["Nombres complexes", /module/, "|z| = √(a² + b²) : élève a et b au carré, additionne, puis prends la racine."],
    ["Nombres complexes", /./, "z × z̄ = a² + b² : c'est toujours un nombre réel positif."],
  ];
  const texteBrut = (h) => h.replace(/<sup>(.*?)<\/sup>/g, "^$1").replace(/<sub>(.*?)<\/sub>/g, "_$1")
    .replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, "($1/$2)").replace(/<br>/g, " ").replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  function indice(q) {
    if (q.hint) return q.hint;
    const t = texteBrut(q.prompt).replace(/ x = \?$/, "");
    const r = REGLES_INDICES.find(([th, re]) => th === q.theme && re.test(t));
    return r ? r[2] : null;
  }

  const THEMES = {
    "Carrés": carres,
    "Fractions": fractions,
    "Nombres négatifs": negatifs,
    "Puissances": puissances,
    "Notation scientifique": scientifique,
    "Pourcentages": pourcentages,
    "Développer": developper,
    "Factoriser": factoriser,
    "Suites": suites,
    "Équations": equations,
    "Second degré": secondDegre,
    "Exponentielle": exponentielle,
    "Limites": limites,
    "Dérivées": derivees,
    "Type bac": typeBac,
    "Nombres complexes": complexes,
  };

  // Défi du jour : 10 questions dans un ordre « échauffement »
  function defiDuJour(avoid) {
    // Priorités actuelles : l'exponentielle, les limites et les nombres
    // complexes (commencés en classe), puis les équations du premier degré.
    // Fractions, négatifs et suites restent en entretien.
    const entretien = [puissances, pourcentages, developper, factoriser, secondDegre, scientifique, derivees, typeBac, typeBac];
    const plan = [limites, limites, exponentielle, exponentielle, complexes,
      equations, equations,
      Math.random() < 0.5 ? fractions : negatifs, suites,
      pick(entretien)];
    return plan.map((g) => fresh(g, avoid));
  }

  function serieTheme(name, n = 10, avoid) {
    return Array.from({ length: n }, () => fresh(THEMES[name], avoid));
  }

  // Tire une question qui n'a pas été vue récemment (avoid : Set de prompts)
  function fresh(gen, avoid) {
    let q = gen();
    for (let t = 0; t < 30 && avoid && avoid.has(q.prompt); t++) q = gen();
    if (avoid) avoid.add(q.prompt);
    return q;
  }

  // Lecture d'une réponse tapée : "3/4", "-2", "0,5", "−1/3"
  function parseAnswer(str) {
    if (typeof str !== "string") return null;
    const s = str.trim().replace(/\s+/g, "").replace(/[%€]/g, "").replace(/[−–]/g, "-").replace(",", ".");
    if (!s) return null;
    let m = s.match(/^(-?\d+)\/(-?\d+)$/);
    if (m) { const d = parseInt(m[2], 10); if (d === 0) return null; return { n: parseInt(m[1], 10), d }; }
    m = s.match(/^-?\d+(\.\d+)?$/);
    if (m) {
      const dec = (s.split(".")[1] || "").length;
      const d = Math.pow(10, dec);
      return { n: Math.round(parseFloat(s) * d), d };
    }
    return null;
  }
  const sameValue = (p, q) => p.n * q.d === q.n * p.d;
  const isReduced = (p) => gcd(p.n, p.d) === 1 && p.d > 0;

  // Jour k (1 à 6) du programme de la semaine
  const programme = (k) => PROGRAMME[k - 1]().map((q) => ({ ...q, source: `Jour ${k}` }));
  const NB_JOURS = PROGRAMME.length;
  // Le programme de la semaine du 6 au 11 novembre 2026 n'est plus proposé après cette semaine
  const programmeActif = () => Date.now() < new Date(2026, 10, 13).getTime();

  // Version enregistrable d'une question (sans les fonctions de test)
  const serialize = (q) => ({
    hint: q.hint, theme: q.theme, prompt: q.prompt, type: q.type, answer: q.answer, display: q.display, explain: q.explain,
    choices: q.choices ? q.choices.map(({ html, correct, why }) => ({ html, correct, why })) : undefined,
  });
  // Rejouer une question enregistrée : on remélange les propositions
  const revive = (q) => ({ ...q, choices: q.choices ? shuffle(q.choices) : undefined });

  const api = { THEMES, fresh, indice, texteBrut, defiDuJour, serieTheme, programme, programmeActif, NB_JOURS, serialize, revive, parseAnswer, sameValue, isReduced, reduce, frac, _internals: { poly, lin, mono } };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Gen = api;
})(typeof window !== "undefined" ? window : globalThis);
