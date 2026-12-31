// Testi per la piramide e per le fasi, più i bisogni aggiuntivi.
[[["movimento", "Movimento", "Correre, saltare, sciogliere il corpo."], ["quiete", "Quiete", "Meno rumore, meno stimoli."]],
 [["struttura", "Struttura", "Ritmi e riti che tornano."], ["giustizia", "Giustizia", "Sentire che si guarda a tutti."]],
 [["scambio", "Scambio", "Raccontare e ascoltare."], ["casa", "Sentirsi a casa", "Un posto mio, tra le vostre braccia."]],
 [["liberta", "Libertà", "Spazio senza dover chiedere."], ["fiducia", "Fiducia", "Qualcuno crede in me."]]
].forEach((l, i) => l.forEach(n => { LEVELS[i].needs.push(n); NEEDS[n[0]] = { id: n[0], name: n[1], info: n[2], level: i + 1 }; }));
Object.assign(IDEAS, {
  movimento: "Dieci minuti fuori, o una gara di salti in corridoio, prima di cena.", quiete: "Un quarto d'ora di casa silenziosa: schermi spenti, luci basse, ognuno dove vuole.",
  struttura: "Tre cose nello stesso ordine, ogni sera, disegnate sul muro.", giustizia: "Un giro di parola: ognuno dice cosa gli serve, e nessuno commenta.",
  scambio: "Dieci minuti a testa per raccontare, con un cucchiaio come microfono.", casa: "Un nido di cuscini per terra, e ci si sta tutti dentro.",
  liberta: "Un'ora libera a testa questa settimana, segnata sul calendario.", fiducia: "Affidate a ognuno una cosa vera, e poi lasciatela fare."
});
Object.assign(NEED_WHY, {
  movimento: "un corpo fermo troppo a lungo esplode", quiete: "un sistema pieno chiede silenzio", struttura: "i riti dicono: qui è tutto a posto", giustizia: "chi si sente trascurato conta anche le briciole",
  scambio: "quello che resta dentro diventa pesante", casa: "dove ci si sente accolti si può mollare la presa", liberta: "senza spazio ogni richiesta sembra una gabbia", fiducia: "chi si sente capace ci prova"
});

const PYR = [
  { v: "Cura", p: "È il nutrimento della piantina. Un corpo stanco, affamato o troppo stimolato collabora poco. Vale per i grandi come per i piccoli.", g: "Qualcuno si prende cura di me.", s: ["Controlla in fretta: fame, sonno, caldo, troppo rumore?", "Offri il contatto", "Cancella il prossimo impegno"] },
  { v: "Guida", p: "È la terra ferma dove tengono le radici. Chi sa cosa arriva e chi guida può lasciarsi andare.", g: "Sono al sicuro.", s: ["Di' cosa succede adesso, invece di chiederlo", "Annuncia i passaggi", "Disegnate insieme il ritmo della giornata"] },
  { v: "Amore", p: "È il posto nell'aiuola. Qui si tratta di essere visti con tutti i sentimenti, e di fare parte senza doverselo guadagnare.", g: "Ho il mio posto tra voi.", s: ["Dieci minuti, solo voi due", "Ascolta prima di cercare soluzioni", "Ridete insieme"] },
  { v: "Stima", p: "È la luce in cui ogni pianta si apre a modo suo. Decidere, essere presi sul serio, poter essere diversi.", g: "Posso essere me e so badare a me.", s: ["Lascia decisioni vere", "Chiedi un parere e lascialo stare lì", "Rispetta la sua privacy"] }
];
const PHX = [
  { t: "Arrivare", w: "Ti racconta tutto con il corpo: piange, si gira, si aggrappa. Le parole servono poco, anche le tue.",
    x: [["Piange appena lo posi", "Forse: «Mi serve contatto e calore per dormire.»"], ["Morde mentre vi coccolate", "Forse: «Adesso è troppo. Ho bisogno di quiete.»"], ["Si attacca alla tua gamba", "Forse: «Ho bisogno di sapere che ci sei.»"]], f: "Vai, tieni, nutri. Con la vicinanza, a questa età, viziare è impossibile.", m: "«Sono qui. Ti tengo.»" },
  { t: "1ª fase", w: "Scopre il suo «io». La volontà è enorme, il freno nel cervello sta ancora crescendo. Se qualcosa va storto, le emozioni lo travolgono. Quelli che una volta chiamavano capricci sono un grande passo verso l'autonomia.",
    x: [["«No, no e no!»", "Forse: «Mi manca un orientamento. Fammi vedere come si va avanti.»"], ["«Papà cattivo!»", "Forse: «È troppo per me, e ho bisogno di te.»"], ["«Da solo!»", "Forse: «Dammi tempo, e fidati.»"]], f: "Guida con affetto e chiarezza. Che i denti si lavano lo decidi tu. Con quale spazzolino, lui. Troppa scelta lo confonde.", m: "«Adesso mettiamo le scarpe. Ti aiuto. Prima la destra o la sinistra?»" },
  { t: "2ª fase", w: "Denti nuovi, faccia nuova, scuola, amici nuovi. Un giorno è gigante, la sera torna piccolissimo. Dietro a tante cose c'è una domanda: faccio parte anch'io?",
    x: [["«Volete più bene agli altri!»", "Forse: «Ho un posto sicuro tra voi?»"], ["«Ti odio!»", "Forse: «Sono ferito. Mi reggi anche così?»"], ["«Nessuno gioca con me!»", "Forse: «Ho bisogno di compagnia, e che tu senta con me.»"]], f: "Mostra il tuo amore senza condizioni. Porta i sentimenti insieme a lui, regala tempo a due, e continua a dare sostegno.", m: "«Che delusione, eh? Vieni, mi siedo con te.»" },
  { t: "3ª fase", w: "Il cervello è un grande cantiere, il corpo pure. Si stacca da te, e nello stesso momento gli serve un porto sicuro. Prova chi vuole essere.",
    x: [["«Chi se ne importa!»", "Forse: «Adesso è tutto troppo.»"], ["«Tu capisci zero!»", "Forse: «Ascoltami, senza darmi subito un voto.»"], ["Porta chiusa, musica alta", "Forse: «Mi serve spazio per me.»"]], f: "Lascia responsabilità, mostra interesse, tieni la porta aperta. Gli accordi nascono insieme.", m: "«Sono in cucina, se ti va un po' di compagnia.»" }
];
const SMALL = [["ma", "e, intanto", "Tutto quello che sta prima del «ma» sparisce."], ["non", "di' cosa vuoi", "«Cammina piano» mostra una strada, «non correre» la lascia al buio."], ["devo, devi", "scelgo, vorrei, posso", "Il dovere preme. La scelta libera."], ["si fa, non si fa", "io", "Chi è questo «si»? Di' cosa conta per te."], ["subito, dopo", "un momento preciso", "«Quando la pasta è pronta» lo capisce anche lui."], ["sempre, mai", "oggi, tre volte", "Chi generalizza invita a difendersi."], ["scusa", "mi dispiace, è responsabilità mia", "Fuori dalla colpa, dentro la responsabilità."]];
const POD = [["Machtkämpfe beenden: finire i bracci di ferro", "223-machtkaempfe-mit-kindern-beenden"], ["Elterliche Führung: quando serve la tua guida", "115-elterliche-fuehrung"], ["Wutanfälle begleiten: accompagnare la rabbia", "170-wutanfaelle-bei-kindern"], ["Elterliche Liebe zeigen: mostrare l'amore", "192-elterliche-liebe-zeigen"], ["Pubertät ohne Machtkampf: adolescenza senza guerra", "187-pubertaet-ohne-machtkampf"], ["Wenn der Partner anders erzieht: educare in modo diverso", "209-wenn-der-partner-anders-erzieht"], ["Inneres Kind heilen: il bambino che eri", "217-inneres-kind-heilen"]];
