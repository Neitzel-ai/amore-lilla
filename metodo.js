// Pagina "Come funziona": riassunto indipendente, dalle pagine pubbliche di Kathy Weber e dalla CNV di Rosenberg.
const STEPS4 = [
  ["1. Guarda", "In silenzio", "Cosa vedo e sento, come una telecamera? Senza voti e senza etichette.", "Due scarpe volano in corridoio. Lui grida: «No!»"],
  ["2. Senti", "In silenzio", "Cosa succede nel mio corpo? Dagli un nome: sono stanco, sono teso, sono triste.", "Mascella dura. Sono sotto pressione."],
  ["3. Trova il bisogno", "In silenzio", "Di cosa ho bisogno io? E lui, forse?", "Io: ordine e puntualità. Lui, forse: decidere qualcosa da solo."],
  ["4. Chiedi", "Adesso parli", "Una richiesta concreta, che regge un no. Oppure una strada che puoi prendere tu.", "«Tra cinque minuti usciamo. Prima la destra o la sinistra?»"]
];
const TRY = [
  ["Tuo figlio ha rovesciato il latte e ride. Qual è l'osservazione?", ["Lo fa apposta.", "Il latte è sul tavolo e lui ride.", "È maleducato."], 1, "Questo lo filma anche una telecamera. Il resto sono voti."],
  ["Che cosa senti? Scegli un sentimento vero.", ["Mi sento preso in giro.", "Sento che non mi rispetta.", "Sono stanco e irritato."], 2, "Parla di te. «Preso in giro» racconta cosa avrebbe fatto lui."],
  ["Che bisogno c'è sotto?", ["Che lui pulisca subito.", "Calma e un po' d'aiuto.", "Una sedia più alta."], 1, "Calma e aiuto servono a tutti. Pulire subito è una strategia, una fra tante."],
  ["E adesso cosa dici?", ["Se non pulisci, niente cartoni.", "Quante volte te lo devo dire?", "Il latte va via con lo straccio. Lo prendi tu o lo prendo io?"], 2, "Chiaro, concreto, senza minaccia. E lui può scegliere il come."]
];
const GRID = [["Sopravvivenza", "i primi anni", "Cura", "vicinanza, cibo, sonno, calore"], ["Sicurezza", "circa 2-5 anni, prima fase", "Guida", "orientamento, confini, protezione"], ["Appartenenza", "circa 5-8 anni, seconda fase", "Amore", "empatia, comunità, gioco"], ["Rispetto", "da circa 9 anni, terza fase", "Stima", "essere sé stessi, essere presi sul serio"]];
const DEEP = [
  ["L'atteggiamento conta più della tecnica", ["I quattro passi sono solo metà della storia. L'altra metà sono le convinzioni che ci stanno sotto. Senza quelle, resta una formula recitata.", "Ecco le principali: tutti abbiamo gli stessi bisogni. Ognuno fa del suo meglio con quello che ha. Gli altri possono far scattare un mio sentimento, la causa è il mio bisogno. E dei miei bisogni sono responsabile io."]],
  ["Prima tu, poi l'altro", ["Come in aereo: prima la tua maschera. Weber parte dall'ascolto di sé, in silenzio. Solo dopo viene l'ascolto dell'altro.", "Il motivo è pratico: chi è pieno di rabbia sente soltanto quella. Bastano trenta secondi: cosa vedo, cosa sento, cosa mi serve?"]],
  ["Guidare, senza fare il capo", ["Avere un figlio con dei bisogni non vuol dire dirgli sempre sì. Il genitore decide che cosa succede. Il figlio può decidere una parte del come.", "Se il limite scatena una tempesta, la tempesta ha il permesso di esserci. Tu resti vicino e il limite resta fermo. Così impara a reggere la frustrazione.", "Il segnale che manca guida: morde, urla, rifiuta tutto, cerca il bordo. Spesso sta chiedendo: chi tiene il timone?"]],
  ["Perché senza premi e punizioni", ["Una punizione può fermare un gesto. Però insegna a evitare te, più che a capire. Il premio funziona allo stesso modo, solo con il fiocco: si fa per averlo.", "Al loro posto: capire il motivo, proteggere chi va protetto, cercare un accordo. Esempio di Weber: l'adolescente torna tardi. Invece di chiuderlo in casa, chiedi cosa è successo e costruite insieme una regola che regga."]],
  ["Richiesta o ordine?", ["La prova è semplice: cosa fai se arriva un no? Se segue il muso, era un ordine.", "Quando serve sicurezza, guida in modo chiaro e basta. Meglio un «adesso usciamo» sincero che una finta domanda."]],
  ["Sciacallo e giraffa", ["Rosenberg usava due animali. Lo sciacallo giudica, accusa, pretende. La giraffa ha un cuore enorme e il collo lungo: sente e vede lontano.", "Lo sciacallo non è cattivo. Urla perché un bisogno è rimasto inascoltato. Si può tradurre."]],
  ["Il bambino che eri", ["A volte reagisci dieci volte più forte di quanto serva. Allora spesso si è svegliato un allarme vecchio, di quando eri piccolo.", "Weber lo chiama inneres Kind, bambino interiore. L'idea: accorgersi dell'allarme, e dare oggi a quella parte quello che allora mancava. Se fa molto male, meglio con un professionista."]],
  ["Che cosa non è", ["Non è un trucco per ottenere quello che vuoi. Se lo usi così, gli altri lo sentono subito.", "Non è lasciar fare tutto. E non è uno strumento per situazioni di violenza: lì prima ci si mette al sicuro.", "Non promette miracoli. È un allenamento, e si sbaglia spesso. Poi si ripara."]]
];

$("m4").append(...STEPS4.map(([t, w, d, x]) => el("li", {}, el("b", {}, t), el("small", {}, w), el("p", { style: "margin-top:6px" }, d), el("p", { style: "margin-top:10px;color:#ffca57" }, x))));
$("mGrid").append(...GRID.map(([n, a, r, x]) => el("div", { class: "tr" }, el("b", {}, `${n} → ${r}`), el("span", {}, `${a}: ${x}`))));
$("mDeep").append(...DEEP.map(([t, ps]) => el("details", {}, el("summary", {}, t), el("div", {}, ps.map(p => el("p", {}, p))))));
{
  let i = 0;
  const draw = pickd => {
    const box = $("mTry"), s = TRY[i];
    if (!s) return box.replaceChildren(el("p", { class: "big" }, "Fatto. Quattro passi, uno solo ad alta voce."), el("p", {}, "La prossima volta, nella vita vera, prova anche solo il primo: guarda come una telecamera."), el("div", { class: "row" }, el("button", { class: "go", onclick: () => go("consiglio") }, "Prova con una tua situazione"), el("button", { onclick: () => { i = 0; draw(); } }, "Ancora")));
    const good = pickd === s[2];
    box.replaceChildren(el("small", {}, `Passo ${i + 1} di ${TRY.length}`), el("p", { class: "big" }, s[0]),
      el("div", { class: "stack" }, s[1].map((x, j) => el("button", { class: pickd != null && j === s[2] ? "n3" : "", disabled: pickd != null, onclick: () => { if (j === s[2]) beep([523, 784], .09); else thump(); draw(j); } }, x))),
      ...(pickd == null ? [] : [el("p", {}, el("b", {}, good ? "Centro. " : "Quasi. "), s[3]), el("div", {}, el("button", { class: "go", onclick: () => { i++; if (i === TRY.length) takeoff(() => draw()); else draw(); } }, i === TRY.length - 1 ? "Finito!" : "Avanti"))]));
  };
  draw();
}
