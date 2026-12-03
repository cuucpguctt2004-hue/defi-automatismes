/* Générateurs de questions – appli de Mihail (3e, français et maths)
   Même format que l'appli de Laura, avec un champ « ro » en plus :
   la consigne traduite en roumain, affichée à la demande. */
(function (root) {
  "use strict";
  const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const reduce = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const MINUS = "−";
  const num = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
  const sp = (n) => num(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const frac = (n, d) => (d === 1 ? num(n) : `${n * d < 0 ? MINUS : ""}<span class="frac"><span>${Math.abs(n)}</span><span>${Math.abs(d)}</span></span>`);

  const qcm = (theme, prompt, ro, correct, distractors, explain) => {
    const seen = new Set([correct.html]); const ds = [];
    for (const d of distractors) if (!seen.has(d.html)) { seen.add(d.html); ds.push(d); }
    return { theme, prompt, ro, type: "qcm", explain,
      choices: shuffle([{ ...correct, correct: true }, ...ds.slice(0, 3).map((d) => ({ ...d, correct: false }))]) };
  };
  const saisie = (theme, prompt, ro, n, explain) => ({ theme, prompt, ro, type: "input", answer: { n, d: 1 }, explain });
  const CALC = "Calculează.";

  // ---------- Maths ----------
  const NOMS = ["unités", "dizaines", "centaines", "milliers"];
  // Étapes d'une addition posée
  function etapesAddition(a, b) {
    const A = String(a).split("").reverse(), B = String(b).split("").reverse();
    let r = 0; const out = [];
    for (let i = 0; i < Math.max(A.length, B.length); i++) {
      const x = +(A[i] || 0), y = +(B[i] || 0), s = x + y + r;
      out.push(`${NOMS[i] || "rang " + (i + 1)} : ${x} + ${y}${r ? " + 1 (retenue)" : ""} = ${s}${s >= 10 ? ` : j'écris ${s % 10} et je retiens 1` : ""}`);
      r = s >= 10 ? 1 : 0;
    }
    if (r) out.push("je recopie la retenue 1 à gauche");
    return out.join(" ; ");
  }
  // Étapes d'une soustraction posée (méthode de l'emprunt)
  function etapesSoustraction(a, b) {
    const A = String(a).split("").reverse().map(Number), B = String(b).split("").reverse().map(Number);
    let r = 0; const out = [];
    for (let i = 0; i < A.length; i++) {
      const y = (B[i] || 0) + r; let x = A[i];
      if (i >= B.length && !r) break;
      if (x < y) { out.push(`${NOMS[i] || "rang " + (i + 1)} : ${x} est plus petit que ${y}, j'ajoute 10 : ${x + 10} − ${y} = ${x + 10 - y}, et je retiens 1 pour la colonne suivante`); r = 1; }
      else { out.push(`${NOMS[i] || "rang " + (i + 1)} : ${x} − ${y}${r ? ` (${B[i] || 0} + 1 de retenue)` : ""} = ${x - y}`); r = 0; }
    }
    return out.join(" ; ");
  }
  function addition() {
    const a = rnd(25, 899), b = rnd(15, 899);
    return saisie("Additions", `${sp(a)} + ${sp(b)} = ?`, CALC, a + b,
      `On pose l'addition en colonnes et on commence par les unités. ${etapesAddition(a, b)}. Résultat : ${sp(a + b)}.`);
  }
  function soustraction() {
    let a, b;
    do { a = rnd(30, 999); b = rnd(11, a - 1); } while (!String(a).split("").reverse().some((c, i) => +c < +(String(b).split("").reverse()[i] || 0)) && Math.random() < 0.8);
    return saisie("Soustractions", `${sp(a)} − ${sp(b)} = ?`, CALC, a - b,
      `On pose la soustraction en colonnes (le plus grand nombre en haut) et on commence par les unités. ${etapesSoustraction(a, b)}. Résultat : ${sp(a - b)}. Vérification : ${sp(a - b)} + ${sp(b)} = ${sp(a)}.`);
  }
  function tables() {
    const a = rnd(2, 10), b = rnd(2, 10);
    return saisie("Tables", `${a} × ${b} = ?`, CALC, a * b, `${a} × ${b} = ${a * b}. C'est aussi ${b} × ${a} : l'ordre ne change pas le résultat.`);
  }
  function multiplication() {
    const a = rnd(12, 99), b = rnd(2, 9);
    const u = a % 10, d = Math.floor(a / 10);
    return saisie("Multiplications", `${a} × ${b} = ?`, CALC, a * b,
      `${a} = ${d * 10} + ${u}. Donc ${a} × ${b} = ${d * 10} × ${b} + ${u} × ${b} = ${d * 10 * b} + ${u * b} = ${a * b}.`);
  }
  function division() {
    const b = rnd(2, 10), q = rnd(2, 12);
    return saisie("Divisions", `${b * q} ÷ ${b} = ?`, "Calculează (împărțire).", q,
      `On cherche combien de fois ${b} entre dans ${b * q} : ${b} × ${q} = ${b * q}, donc ${b * q} ÷ ${b} = ${q}.`);
  }
  function negatifs() {
    const kind = pick(["add", "add", "sub", "mul"]);
    if (kind === "mul") {
      const a = rnd(2, 9) * pick([-1, 1]), b = rnd(2, 9) * pick([-1, 1]);
      return saisie("Nombres négatifs", `(${num(a)}) × (${num(b)}) = ?`, CALC, a * b,
        `Règle des signes : ${a * b > 0 ? "deux signes identiques donnent +" : "deux signes contraires donnent −"}. ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}, donc le résultat est ${num(a * b)}.`);
    }
    const a = rnd(1, 15) * pick([-1, 1]), b = rnd(1, 15);
    if (kind === "sub") return saisie("Nombres négatifs", `${num(a)} − ${b} = ?`, CALC, a - b,
      `Je pars de ${num(a)} sur la droite graduée et je recule de ${b} : j'arrive à ${num(a - b)}.`);
    return saisie("Nombres négatifs", `${num(a)} + ${b} = ?`, CALC, a + b,
      `Je pars de ${num(a)} sur la droite graduée et j'avance de ${b} : j'arrive à ${num(a + b)}.`);
  }
  function priorites() {
    const a = rnd(2, 20), b = rnd(2, 9), c = rnd(2, 9);
    if (Math.random() < 0.5) return saisie("Priorités", `${a} + ${b} × ${c} = ?`, "Calculează. Atenție la ordinea operațiilor: înmulțirea înaintea adunării.", a + b * c,
      `La multiplication d'abord : ${b} × ${c} = ${b * c}. Puis ${a} + ${b * c} = ${a + b * c}.`);
    return saisie("Priorités", `(${a} + ${b}) × ${c} = ?`, "Calculează. Mai întâi ce este în paranteze.", (a + b) * c,
      `Les parenthèses d'abord : ${a} + ${b} = ${a + b}. Puis ${a + b} × ${c} = ${(a + b) * c}.`);
  }
  const OBJETS = [["un livre", "o carte"], ["un ballon", "o minge"], ["un jeu vidéo", "un joc video"], ["un sac à dos", "un rucsac"], ["un tee-shirt", "un tricou"]];
  const PRENOMS = ["Mihail", "Adam", "Lucas", "Tom", "Paul"];
  function probleme() {
    const k = pick(["reste", "total", "partage", "classe", "double", "moitie", "heure"]);
    const P = pick(PRENOMS);
    if (k === "reste") {
      const a = pick([20, 30, 50, 100]), b = rnd(5, a - 3), [o, oro] = pick(OBJETS);
      return saisie("Problèmes", `${P} a ${a} €. Il achète ${o} à ${b} €. Combien d'argent lui reste-t-il ?`,
        `${P} are ${a} €. Cumpără ${oro} cu ${b} €. Câți bani îi mai rămân?`, a - b,
        `« Combien … reste-t-il » : on enlève, donc c'est une soustraction. ${a} − ${b} = ${a - b}. Il lui reste ${a - b} €.`);
    }
    if (k === "total") {
      const a = rnd(2, 9), n = rnd(3, 9);
      return saisie("Problèmes", `Un cahier coûte ${a} €. Combien coûtent ${n} cahiers ?`, `Un caiet costă ${a} €. Cât costă ${n} caiete?`, a * n,
        `${n} cahiers à ${a} € : on multiplie. ${n} × ${a} = ${a * n}. Les ${n} cahiers coûtent ${a * n} €.`);
    }
    if (k === "partage") {
      const n = rnd(2, 6), q = rnd(3, 9);
      return saisie("Problèmes", `${n} amis se partagent ${n * q} bonbons de façon égale. Combien de bonbons reçoit chacun ?`,
        `${n} prieteni împart în mod egal ${n * q} bomboane. Câte bomboane primește fiecare?`, q,
        `« Se partager de façon égale » : c'est une division. ${n * q} ÷ ${n} = ${q}. Chacun reçoit ${q} bonbons.`);
    }
    if (k === "classe") {
      const f = rnd(8, 16), g = rnd(8, 16);
      return saisie("Problèmes", `Dans une classe, il y a ${f} filles et ${g} garçons. Combien y a-t-il d'élèves en tout ?`,
        `Într-o clasă sunt ${f} fete și ${g} băieți. Câți elevi sunt în total?`, f + g,
        `« En tout » : on ajoute. ${f} + ${g} = ${f + g}. Il y a ${f + g} élèves.`);
    }
    if (k === "double") {
      const a = rnd(6, 60);
      return saisie("Problèmes", `Quel est le double de ${a} ?`, `Cât este dublul lui ${a}?`, 2 * a, `Le double, c'est 2 fois le nombre : 2 × ${a} = ${2 * a}.`);
    }
    if (k === "moitie") {
      const a = 2 * rnd(4, 50);
      return saisie("Problèmes", `Quelle est la moitié de ${a} ?`, `Cât este jumătatea lui ${a}?`, a / 2, `La moitié, c'est le nombre divisé par 2 : ${a} ÷ 2 = ${a / 2}.`);
    }
    const h = rnd(1, 4), d = rnd(9, 18);
    return saisie("Problèmes", `Un film commence à ${d} h et dure ${h} heure${h > 1 ? "s" : ""}. À quelle heure finit-il ? (écris seulement le nombre)`,
      `Un film începe la ora ${d} și durează ${h} ${h > 1 ? "ore" : "oră"}. La ce oră se termină? (scrie doar numărul)`, d + h,
      `Il finit ${h} heure${h > 1 ? "s" : ""} plus tard : ${d} + ${h} = ${d + h}. Le film finit à ${d + h} h.`);
  }

  // ---------- Français ----------
  const CONSIGNES = [["Calcule", "Calculează"], ["Explique", "Explică"], ["Justifie", "Justifică"], ["Complète", "Completează"], ["Entoure", "Încercuiește"],
    ["Souligne", "Subliniază"], ["Relie", "Unește"], ["Recopie", "Copiază"], ["Résous", "Rezolvă"], ["Compare", "Compară"], ["Range dans l'ordre", "Așază în ordine"],
    ["Réponds par une phrase", "Răspunde printr-o propoziție"], ["Vrai ou faux", "Adevărat sau fals"], ["la somme", "suma"], ["la différence", "diferența"],
    ["le produit", "produsul"], ["le quotient", "câtul"], ["le double", "dublul"], ["la moitié", "jumătatea"], ["le triple", "triplul"], ["le reste", "restul"],
    ["le résultat", "rezultatul"], ["un chiffre", "o cifră"], ["un nombre", "un număr"], ["le périmètre", "perimetrul"], ["l'aire", "aria"], ["un angle", "un unghi"],
    ["le cercle", "cercul"], ["une fraction", "o fracție"], ["environ", "aproximativ"], ["chaque", "fiecare"], ["en tout", "în total"], ["de plus", "în plus"], ["de moins", "mai puțin"]];
  const VOCAB = [["le cahier", "caietul"], ["le stylo", "pixul"], ["la règle", "rigla"], ["le livre", "cartea"], ["le professeur", "profesorul"], ["la classe", "clasa"],
    ["les devoirs", "temele"], ["la récréation", "pauza"], ["la cantine", "cantina"], ["la maison", "casa"], ["la famille", "familia"], ["le frère", "fratele"],
    ["la sœur", "sora"], ["le père", "tatăl"], ["la mère", "mama"], ["manger", "a mânca"], ["boire", "a bea"], ["dormir", "a dormi"], ["lire", "a citi"],
    ["écrire", "a scrie"], ["parler", "a vorbi"], ["comprendre", "a înțelege"], ["apprendre", "a învăța"], ["aujourd'hui", "astăzi"], ["demain", "mâine"],
    ["hier", "ieri"], ["toujours", "întotdeauna"], ["souvent", "des"], ["parfois", "uneori"], ["vite", "repede"], ["lentement", "încet"], ["facile", "ușor"],
    ["difficile", "greu"], ["content", "bucuros"], ["triste", "trist"], ["fatigué", "obosit"]];
  function motsCommuns(list, theme, sujet) {
    const [fr, ro] = pick(list);
    const autres = shuffle(list.filter((x) => x[0] !== fr)).slice(0, 3);
    if (Math.random() < 0.6) return qcm(theme, `Que veut dire <b>« ${fr} »</b> ?`, `Ce înseamnă „${fr}” în română?`, { html: ro },
      autres.map((x) => ({ html: x[1], why: `« ${x[1]} », c'est « ${x[0]} » en français.` })), `« ${fr} » = « ${ro} ».`);
    return qcm(theme, `Comment dit-on <b>« ${ro} »</b> en français ?`, `Cum se spune „${ro}” în franceză?`, { html: fr },
      autres.map((x) => ({ html: x[0], why: `« ${x[0]} » veut dire « ${x[1]} ».` })), `« ${ro} » = « ${fr} »${sujet ? " " + sujet : ""}.`);
  }
  const consignes = () => motsCommuns(CONSIGNES, "Mots des consignes", "(un mot qu'on trouve souvent dans les exercices)");
  const vocabulaire = () => motsCommuns(VOCAB, "Vocabulaire");

  const PRON = ["je", "tu", "il", "nous", "vous", "ils"];
  const PRON_RO = ["eu", "tu", "el", "noi", "voi", "ei"];
  const VERBES = {
    "être": { ro: "a fi", f: ["suis", "es", "est", "sommes", "êtes", "sont"], c: ["en retard", "en classe", "à la maison"] },
    "avoir": { ro: "a avea", f: ["ai", "as", "a", "avons", "avez", "ont"], c: ["un chien", "faim", "un cahier rouge"] },
    "aller": { ro: "a merge", f: ["vais", "vas", "va", "allons", "allez", "vont"], c: ["au collège", "à la piscine", "chez le médecin"] },
    "faire": { ro: "a face", f: ["fais", "fais", "fait", "faisons", "faites", "font"], c: ["les devoirs", "du sport", "un gâteau"] },
    "parler": { ro: "a vorbi", f: ["parle", "parles", "parle", "parlons", "parlez", "parlent"], c: ["français", "avec le professeur", "roumain"] },
    "aimer": { ro: "a iubi / a-i plăcea", f: ["aime", "aimes", "aime", "aimons", "aimez", "aiment"], c: ["les SVT", "le football", "la musique"] },
    "jouer": { ro: "a se juca", f: ["joue", "joues", "joue", "jouons", "jouez", "jouent"], c: ["au football", "aux jeux vidéo", "dehors"] },
    "regarder": { ro: "a privi", f: ["regarde", "regardes", "regarde", "regardons", "regardez", "regardent"], c: ["la télévision", "le tableau", "un film"] },
    "finir": { ro: "a termina", f: ["finis", "finis", "finit", "finissons", "finissez", "finissent"], c: ["l'exercice", "le repas", "les devoirs"] },
    "prendre": { ro: "a lua", f: ["prends", "prends", "prend", "prenons", "prenez", "prennent"], c: ["le bus", "un stylo", "un goûter"] },
  };
  const avecPron = (p, forme) => (p === "je" && /^[aeéèêiou]/.test(forme) ? "j'" + forme : p + " " + forme);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function conjugaison() {
    const inf = pick(Object.keys(VERBES)), v = VERBES[inf], i = rnd(0, 5), c = pick(v.c);
    const bonne = avecPron(PRON[i], v.f[i]);
    const autres = shuffle([0, 1, 2, 3, 4, 5].filter((j) => v.f[j] !== v.f[i])).map((j) => ({
      html: avecPron(PRON[i], v.f[j]), why: `« ${v.f[j]} » va avec « ${PRON[j]} », pas avec « ${PRON[i]} ».` }));
    return qcm("Conjugaison", `Verbe <b>${inf}</b> au présent. Complète : « … ${c}. » (sujet : <b>${PRON[i]}</b>)`,
      `Alege forma corectă a verbului „${inf}” (${v.ro}) la prezent, cu subiectul „${PRON[i]}” (${PRON_RO[i]}).`,
      { html: bonne }, autres, `${cap(bonne)} ${c}. Au présent : ${PRON.map((p, j) => avecPron(p, v.f[j])).join(", ")}.`);
  }
  const PC = [["manger", "mangé", "une pomme"], ["jouer", "joué", "au football"], ["regarder", "regardé", "un film"], ["finir", "fini", "les devoirs"],
    ["faire", "fait", "du vélo"], ["prendre", "pris", "le bus"], ["voir", "vu", "des amis"], ["lire", "lu", "un livre"], ["écrire", "écrit", "une lettre"]];
  const AVOIR = ["ai", "as", "a", "avons", "avez", "ont"];
  function passeCompose() {
    const [inf, pp, c] = pick(PC), i = rnd(0, 5);
    const bonne = avecPron(PRON[i], `${AVOIR[i]} ${pp}`);
    return qcm("Passé composé", `Hier, … ${c}. (verbe <b>${inf}</b>, sujet <b>${PRON[i]}</b>)`,
      `Ieri… Alege forma corectă la „passé composé” (trecut): verbul „avoir” la prezent + participiul trecut.`,
      { html: bonne },
      [{ html: avecPron(PRON[i], `${AVOIR[i]} ${inf}`), why: `Après « avoir », on met le participe passé (${pp}), pas l'infinitif (${inf}).` },
       { html: avecPron(PRON[i], `${AVOIR[(i + 2) % 6]} ${pp}`), why: `Avec « ${PRON[i]} », on dit « ${AVOIR[i]} ».` },
       { html: avecPron(PRON[i], `${AVOIR[(i + 3) % 6]} ${pp}`), why: `Avec « ${PRON[i]} », on dit « ${AVOIR[i]} ».` }],
      `Passé composé = avoir au présent + participe passé : ${cap(bonne)} ${c}.`);
  }
  const NOMS_G = [["maison", "f"], ["livre", "m"], ["école", "f"], ["arbre", "m"], ["table", "f"], ["chien", "m"], ["voiture", "f"], ["ordinateur", "m"],
    ["fenêtre", "f"], ["soleil", "m"], ["ville", "f"], ["stylo", "m"], ["eau", "f"], ["porte", "f"], ["jardin", "m"], ["élève", "m"], ["chaise", "f"], ["téléphone", "m"]];
  const PLURIELS = [["cahier", "cahiers"], ["cheval", "chevaux"], ["jeu", "jeux"], ["bateau", "bateaux"], ["journal", "journaux"], ["ami", "amis"], ["animal", "animaux"], ["oiseau", "oiseaux"]];
  function accords() {
    if (Math.random() < 0.55) {
      const [n, g] = pick(NOMS_G), voy = /^[aeéèêiou]/.test(n);
      const bon = voy ? "l'" : g === "m" ? "le" : "la";
      return qcm("Accords", `Quel est le bon article ? « … ${n} »`, "Alege articolul corect (le = masculin, la = feminin, l' = înaintea unei vocale, les = plural).",
        { html: bon }, ["le", "la", "l'", "les"].filter((x) => x !== bon).map((x) => ({ html: x,
          why: x === "les" ? "« les » est pour le pluriel." : voy ? `Devant une voyelle, « le » et « la » deviennent « l' ».` : `« ${n} » est ${g === "m" ? "masculin" : "féminin"} : on dit « ${bon} ».` })),
        `On dit « ${bon}${voy ? "" : " "}${n} »${voy ? " : devant une voyelle, on met l'" : ` : « ${n} » est ${g === "m" ? "masculin" : "féminin"}`}.`);
    }
    const [s, p] = pick(PLURIELS);
    const faux = [s + "s", s + "x", s.replace(/al$/, "aus"), p + "s"].filter((x) => x !== p);
    return qcm("Accords", `Mets au pluriel : un ${s} → des …`, "Pune la plural.", { html: p },
      faux.map((x) => ({ html: x, why: `Le pluriel de « ${s} » est « ${p} ».` })),
      `Un ${s} → des ${p}.${/x$/.test(p) ? " Les mots en -al, -eau et -eu prennent souvent un x au pluriel." : " En général, on ajoute un s."}`);
  }
  const PHRASES = [
    ["Le magasin ouvre à 9 h et ferme à 19 h.", "À quelle heure ferme le magasin ?", "La ce oră se închide magazinul?", "à 19 h", ["à 9 h", "à 10 h", "à 21 h"]],
    ["Léa a deux frères et une sœur.", "Combien de frères a Léa ?", "Câți frați are Léa?", "deux", ["un", "trois", "aucun"]],
    ["Il pleut, alors Adam prend son parapluie.", "Pourquoi Adam prend-il son parapluie ?", "De ce își ia Adam umbrela?", "parce qu'il pleut", ["parce qu'il fait chaud", "parce qu'il est en retard", "pour aller à la plage"]],
    ["Sofia a oublié son cahier à la maison. Elle est triste.", "Comment se sent Sofia ?", "Cum se simte Sofia?", "triste", ["contente", "fatiguée", "en colère"]],
    ["Le contrôle de maths aura lieu mardi, et celui de français jeudi.", "Quel jour a lieu le contrôle de français ?", "În ce zi este testul de franceză?", "jeudi", ["mardi", "lundi", "vendredi"]],
    ["Lucas mange à la cantine le lundi et le jeudi. Les autres jours, il mange chez lui.", "Où mange Lucas le mardi ?", "Unde mănâncă Lucas marțea?", "chez lui", ["à la cantine", "au restaurant", "chez un ami"]],
    ["Le bus part à 8 h. Ana arrive à l'arrêt à 8 h 10.", "Ana prend-elle le bus ?", "Prinde Ana autobuzul?", "non, il est déjà parti", ["oui, elle est à l'heure", "oui, elle est en avance", "on ne peut pas savoir"]],
    ["Pour la sortie, chaque élève doit apporter un pique-nique et une bouteille d'eau.", "Que doit apporter chaque élève ?", "Ce trebuie să aducă fiecare elev?", "un pique-nique et de l'eau", ["un cahier", "de l'argent", "un ballon"]],
    ["Mihail aime les SVT, surtout quand on étudie les animaux.", "Quelle matière Mihail préfère-t-il ?", "Ce materie preferă Mihail?", "les SVT", ["les maths", "le français", "l'histoire"]],
    ["La piscine est fermée le dimanche.", "Peut-on aller à la piscine dimanche ?", "Putem merge la piscină duminică?", "non", ["oui", "seulement le matin", "seulement l'après-midi"]],
  ];
  function comprendre() {
    const [t, q, ro, bon, faux] = pick(PHRASES);
    return qcm("Comprendre", `Lis : <i>« ${t} »</i><br>${q}`, `Citește propoziția, apoi răspunde: ${ro}`, { html: bon },
      faux.map((x) => ({ html: x, why: "Relis la phrase : la réponse est écrite dedans." })), `La phrase dit : « ${t} » Réponse : ${bon}.`);
  }

  // ---------- Nature des mots et infinitif (séance du 03/12) ----------
  // Chaque phrase : [mot, nature] ; D = déterminant, N = nom, V = verbe, A = adjectif, X = autre
  const PHRASES_NAT = [
    [["Le", "D"], ["petit", "A"], ["chien", "N"], ["mange", "V"], ["une", "D"], ["pomme", "N"], ["rouge", "A"]],
    [["Ma", "D"], ["sœur", "N"], ["lit", "V"], ["un", "D"], ["livre", "N"], ["intéressant", "A"]],
    [["Les", "D"], ["élèves", "N"], ["écoutent", "V"], ["le", "D"], ["professeur", "N"], ["gentil", "A"]],
    [["Le", "D"], ["grand", "A"], ["bus", "N"], ["jaune", "A"], ["arrive", "V"], ["à", "X"], ["la", "D"], ["gare", "N"]],
    [["Nous", "X"], ["regardons", "V"], ["un", "D"], ["film", "N"], ["drôle", "A"]],
    [["La", "D"], ["maison", "N"], ["blanche", "A"], ["est", "V"], ["très", "X"], ["belle", "A"]],
    [["Le", "D"], ["chat", "N"], ["noir", "A"], ["dort", "V"], ["sur", "X"], ["le", "D"], ["canapé", "N"]],
    [["Ils", "X"], ["mangent", "V"], ["une", "D"], ["soupe", "N"], ["chaude", "A"]],
    [["Le", "D"], ["professeur", "N"], ["explique", "V"], ["une", "D"], ["leçon", "N"], ["difficile", "A"]],
    [["Mon", "D"], ["frère", "N"], ["achète", "V"], ["un", "D"], ["nouveau", "A"], ["téléphone", "N"]],
  ];
  const NAT = {
    N: { fr: "un nom", q: "le nom", ro: "substantivul (numele unui lucru, al unei persoane sau al unui animal)", def: "Le nom désigne une personne, un animal ou une chose (chien, livre, maison). On peut mettre « le », « la » ou « un » devant." },
    V: { fr: "un verbe", q: "le verbe", ro: "verbul (acțiunea: ce face cineva)", def: "Le verbe dit ce que l'on fait ou ce que l'on est (mange, lit, est). Il change avec le temps : hier il a mangé, demain il mangera." },
    A: { fr: "un adjectif", q: "un adjectif", ro: "adjectivul (cuvântul care descrie un substantiv: mare, roșu…)", def: "L'adjectif décrit un nom : il dit comment il est (petit, rouge, difficile)." },
    D: { fr: "un déterminant", q: "le déterminant", ro: "articolul (le, la, un, une…)", def: "Le déterminant se place devant le nom (le, la, les, un, une, mon, ma…)." },
  };
  function natureMots() {
    const ph = pick(PHRASES_NAT), phrase = ph.map((w) => w[0]).join(" ") + ".";
    if (Math.random() < 0.6) {
      const cat = pick(["V", "V", "N", "A"]), bons = ph.filter((w) => w[1] === cat);
      const bon = pick(bons)[0];
      const autres = shuffle(ph.filter((w) => w[1] !== cat && w[1] !== "X")).slice(0, 3);
      const label = cat === "A" ? "un adjectif" : cat === "N" ? "un nom" : "le verbe";
      return qcm("Nature des mots", `Lis : <i>« ${phrase} »</i><br>Quel mot est <b>${label}</b> ?`,
        `Citește propoziția. Care cuvânt este ${NAT[cat].ro}?`, { html: bon },
        autres.map((w) => ({ html: w[0], why: `« ${w[0]} » est ${NAT[w[1]].fr}. ${NAT[w[1]].def}` })),
        `${NAT[cat].def} Ici : « ${bon} ».`);
    }
    const [mot, cat] = pick(ph.filter((w) => w[1] !== "X"));
    return qcm("Nature des mots", `Lis : <i>« ${phrase} »</i><br>Quelle est la nature du mot <b>« ${mot} »</b> ?`,
      `Citește propoziția. Ce fel de cuvânt este „${mot}”? (substantiv, verb, adjectiv sau articol)`, { html: NAT[cat].fr },
      Object.keys(NAT).filter((k) => k !== cat).map((k) => ({ html: NAT[k].fr, why: NAT[cat].def })),
      `« ${mot} » est ${NAT[cat].fr}. ${NAT[cat].def}`);
  }
  const INFS = [["il mange", "manger", "mangé", "mangeons"], ["ils finissent", "finir", "fini", "finis"], ["elle lit", "lire", "lu", "lisons"],
    ["nous écrivons", "écrire", "écrit", "écrivez"], ["il va", "aller", "allé", "vont"], ["ils sont", "être", "été", "est"], ["elles ont", "avoir", "eu", "avons"],
    ["je fais", "faire", "fait", "faisons"], ["il prend", "prendre", "pris", "prenons"], ["vous regardez", "regarder", "regardé", "regardent"],
    ["il dort", "dormir", "dormi", "dorment"], ["elle vient", "venir", "venu", "viennent"], ["tu parles", "parler", "parlé", "parlons"], ["nous jouons", "jouer", "joué", "jouent"]];
  function infinitif() {
    const [forme, inf, pp, autre] = pick(INFS);
    const verbe = forme.split(" ").slice(1).join(" ");
    return qcm("Infinitif", `Quel est l'<b>infinitif</b> du verbe dans « ${forme} » ?`,
      `Care este infinitivul verbului? (infinitivul = forma verbului din dicționar, ca „a mânca”)`, { html: inf },
      [{ html: verbe, why: `« ${verbe} » est le verbe conjugué, pas l'infinitif.` }, { html: pp, why: `« ${pp} » est le participe passé (comme dans « j'ai ${pp} »).` },
       { html: autre, why: `« ${autre} » est une autre forme conjuguée du même verbe.` }],
      `L'infinitif est la forme du verbe qu'on trouve dans le dictionnaire. Il se termine souvent par -er, -ir, -re ou -oir. « ${forme} » → ${inf}.`);
  }

  const THEMES = {
    "Additions": addition, "Soustractions": soustraction, "Tables": tables, "Multiplications": multiplication, "Divisions": division,
    "Nombres négatifs": negatifs, "Priorités": priorites, "Problèmes": probleme,
    "Mots des consignes": consignes, "Vocabulaire": vocabulaire, "Conjugaison": conjugaison, "Passé composé": passeCompose, "Accords": accords, "Comprendre": comprendre,
    "Nature des mots": natureMots, "Infinitif": infinitif,
  };
  const MATHS = ["Additions", "Soustractions", "Tables", "Multiplications", "Divisions", "Nombres négatifs", "Priorités", "Problèmes"];

  // Défi du jour : 5 questions de français, 5 de maths (soustraction et problèmes en priorité)
  function defiDuJour(avoid) {
    // Priorités (séance du 03/12) : nature des mots, infinitif, compréhension,
    // tables de multiplication et opérations posées.
    const plan = [natureMots, natureMots, infinitif, pick([comprendre, consignes]), pick([conjugaison, passeCompose]),
      tables, tables, soustraction, pick([multiplication, division]), probleme];
    return plan.map((g) => fresh(g, avoid));
  }
  function serieTheme(name, n = 10, avoid) { return Array.from({ length: n }, () => fresh(THEMES[name], avoid)); }
  function fresh(gen, avoid) {
    let q = gen();
    for (let t = 0; t < 30 && avoid && avoid.has(q.prompt); t++) q = gen();
    if (avoid) avoid.add(q.prompt);
    return q;
  }
  function parseAnswer(str) {
    if (typeof str !== "string") return null;
    const s = str.trim().replace(/\s+/g, "").replace(/[%€h]/gi, "").replace(/[−–]/g, "-").replace(",", ".");
    if (!s) return null;
    let m = s.match(/^(-?\d+)\/(-?\d+)$/);
    if (m) { const d = parseInt(m[2], 10); if (d === 0) return null; return { n: parseInt(m[1], 10), d }; }
    if (/^-?\d+(\.\d+)?$/.test(s)) { const dec = (s.split(".")[1] || "").length, d = Math.pow(10, dec); return { n: Math.round(parseFloat(s) * d), d }; }
    return null;
  }
  const sameValue = (p, q) => p.n * q.d === q.n * p.d;
  const isReduced = (p) => gcd(p.n, p.d) === 1 && p.d > 0;
  const serialize = (q) => ({ theme: q.theme, prompt: q.prompt, ro: q.ro, type: q.type, answer: q.answer, display: q.display, explain: q.explain,
    choices: q.choices ? q.choices.map(({ html, correct, why }) => ({ html, correct, why })) : undefined });
  const revive = (q) => ({ ...q, choices: q.choices ? shuffle(q.choices) : undefined });

  const api = { THEMES, MATHS, defiDuJour, serieTheme, programme: () => [], programmeActif: () => false, NB_JOURS: 0, serialize, revive, parseAnswer, sameValue, isReduced, reduce, frac };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Gen = api;
})(typeof window !== "undefined" ? window : globalThis);
