import {
  Appeal,
  database,
  Evidence,
  Mission,
  Participation,
  Report,
  Task,
  User,
} from "./models/Database.ts";
import { calculateExpiresAt } from "./utils/parseTimer.ts";

function futureIsoDate(daysAhead: number): string {
  return new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

async function seed(): Promise<void> {
  await database.authenticate();
  await database.sync({ force: true });

  const admin = await User.create({
    email: "gendo.ikari@sidequest.it",
    nickname: "gendoikari",
    password: "Admin123!",
    isAdmin: true,
    dataSuspended: null,
    isBanned: false,
  });

  const shinji = await User.create({
    email: "shinji.ikari@sidequest.it",
    nickname: "shinjiikari",
    password: "Password123!",
    isAdmin: false,
    dataSuspended: null,
    isBanned: false,
  });

  const schrodinger = await User.create({
    email: "erwin.schrodinger@sidequest.it",
    nickname: "schrodinger",
    password: "Password123!",
    isAdmin: false,
    dataSuspended: null,
    isBanned: false,
  });

  const power = await User.create({
    email: "power.nyako@sidequest.it",
    nickname: "powernyako",
    password: "Password123!",
    isAdmin: false,
    dataSuspended: futureIsoDate(15),
    isBanned: false,
  });

  const miyazaki = await User.create({
    email: "hidetaka.miyazaki@sidequest.it",
    nickname: "miyazaki",
    password: "Password123!",
    isAdmin: false,
    dataSuspended: null,
    isBanned: true,
  });

  const m1 = await Mission.create({
    name: "Sali sul colonnato, Shinji: Caccia ai Gatti del Plebiscito",
    description:
      "Scatta due foto caratteristiche tra il colonnato e il Palazzo Reale senza scappare come al solito. Bonus sincronizzazione al 400% se trovi un gatto randagio.",
    preconditions: "Smartphone carico, lettore SDAT funzionante e zero crisi esistenziali",
    location: "Piazza del Plebiscito, Napoli",
    lat: 40.8359,
    lng: 14.2488,
    category: "photography",
    timer: null,
    isVisible: true,
    status: "active",
    FkUserId: shinji.id,
  });

  const m2 = await Mission.create({
    name: "Pellegrinaggio ad Anor Londo (Spaccanapoli Edition)",
    description:
      "Percorri Spaccanapoli accendendo tre falò simbolici del centro antico senza farti invadere. Loda il Sole tra i vicoli!",
    preconditions: "Fiaschetta d'Estus carica, anello di Havel e scarpe comode per il fast roll",
    location: "Spaccanapoli, Napoli",
    lat: 40.8492,
    lng: 14.2571,
    category: "exploration",
    timer: null,
    isVisible: true,
    status: "active",
    FkUserId: shinji.id,
  });

  const m3 = await Mission.create({
    name: "Il Paradosso di Castel dell'Ovo: Gatto Vivo o Morto?",
    description:
      "Missione segreta a tempo: i Rotoli del Mar Morto della NERV e gli appunti perduti di Ettore Majorana si incontrano qui. Accetta la sfida per far collassare la funzione d'onda.",
    preconditions: "Connessione internet attiva, una scatola chiusa e calcolatrice quantistica",
    location: "Castel dell'Ovo, Napoli",
    lat: 40.8282,
    lng: 14.2475,
    category: "riddle",
    timer: 7200,
    isVisible: true,
    status: "active",
    FkUserId: shinji.id,
  });

  const m4 = await Mission.create({
    name: "Sfida lampo del Diavolo Motosega a Posillipo",
    description:
      "Missione segreta a tempo di 30 minuti con vista sul golfo: ritrai Pochita o il gatto Nyako prima che Makima prenda il controllo della missione.",
    preconditions: null,
    location: "Parco Virgiliano, Napoli",
    lat: 40.7995,
    lng: 14.1795,
    category: "creative_challenge",
    timer: 1800,
    isVisible: true,
    status: "active",
    FkUserId: schrodinger.id,
  });

  const m5 = await Mission.create({
    name: "Simposio a Capodimonte: da Galileo al Sistema MAGI",
    description:
      "Visita guidata autonoma tra le teorie di Marie Curie, i diagrammi di Feynman e i supercomputer della NERV nel bosco.",
    preconditions: null,
    location: "Bosco di Capodimonte, Napoli",
    lat: 40.867,
    lng: 14.2506,
    category: "cultural_activity",
    timer: null,
    isVisible: false,
    status: "suspended",
    moderationReason:
      "Sospesa dal comitato SEELE: in attesa di verifica su possibili radiazioni di Marie Curie e appunti di relatività non validati.",
    FkUserId: shinji.id,
  });

  const m6 = await Mission.create({
    name: "Palude Velenosa Obbligatoria con Tasse al 100%",
    description:
      "Missione di esempio in stato removed ideata da Power con la consulenza di Miyazaki: attraversa una palude tossica per venerare Nyako.",
    preconditions: null,
    location: "Napoli",
    lat: 40.8518,
    lng: 14.2681,
    category: "other",
    timer: null,
    isVisible: false,
    status: "removed",
    moderationReason:
      "Contenuto non conforme alle linee guida della Pubblica Sicurezza: vietato aggiungere paludi velenose alla mappa di Napoli.",
    FkUserId: power.id,
  });

  await Task.bulkCreate([
    {
      description: "Fotografa il colonnato della Basilica di San Francesco di Paola in posa da AT Field",
      FkMissionId: m1.id,
    },
    {
      description: "Fotografa un gatto di piazza vicino alle statue dei re di Napoli (bonus se somiglia a Pen Pen)",
      FkMissionId: m1.id,
    },
    {
      description: "Raggiungi il falò di Piazza del Gesù Nuovo ed esegui il gesto 'Loda il Sole' di Solaire",
      FkMissionId: m2.id,
    },
    {
      description: "Visita il Chiostro di Santa Chiara e stringi il Patto della Foresta con un gatto locale (stile Alvina)",
      FkMissionId: m2.id,
    },
    {
      description: "Arriva fino a Piazza San Domenico Maggiore evitando l'imboscata di Patches lo Iena",
      FkMissionId: m2.id,
    },
    {
      description: "Individua l'iscrizione antica vicino all'ingresso del castello e decifrala usando le equazioni di Dirac",
      FkMissionId: m3.id,
    },
    {
      description: "Risolvi l'indovinello sull'uovo di Virgilio e il gatto di Schrödinger prima del Third Impact",
      FkMissionId: m3.id,
    },
    {
      description: "Raggiungi la terrazza panoramica rivolta verso Nisida senza stringere patti con il Diavolo Pistola",
      FkMissionId: m4.id,
    },
    {
      description: "Realizza uno schizzo creativo di Pochita o di un gatto che osserva il golfo mangiando pane e marmellata",
      FkMissionId: m4.id,
    },
    {
      description: "Raggiungi la Porta Grande del Bosco di Capodimonte e spiega il principio di Heisenberg a un gatto di passaggio",
      FkMissionId: m5.id,
    },
    {
      description: "Attraversa la Città Infame senza usare muschio viola (obiettivo di esempio per missione rimossa)",
      FkMissionId: m6.id,
    },
  ]);

  const m2Tasks = await Task.findAll({ where: { FkMissionId: m2.id }, order: [["id", "ASC"]] });
  const now = new Date();

  await Participation.create({
    FkUserId: schrodinger.id,
    FkMissionId: m2.id,
    status: "pending",
    createdAt: now,
    expiresAt: null,
  });

  await Participation.create({
    FkUserId: schrodinger.id,
    FkMissionId: m3.id,
    status: "pending",
    createdAt: now,
    expiresAt: calculateExpiresAt(m3.timer, now),
  });

  const pPowerM2 = await Participation.create({
    FkUserId: power.id,
    FkMissionId: m2.id,
    status: "approved",
    createdAt: now,
    expiresAt: null,
  });

  await Participation.create({
    FkUserId: schrodinger.id,
    FkMissionId: m5.id,
    status: "pending",
    createdAt: now,
    expiresAt: null,
  });

  await Evidence.create({
    descrizione:
      "Foto scattata davanti al Gesù Nuovo in posa 'Loda il Sole' tenendo in braccio il mio gatto Nyako. Inchinatevi umani!",
    mediaUrl: "https://example.com/evidences/praise-the-sun-nyako.jpg",
    mediaSource: "camera",
    FkParticipationId: pPowerM2.idParticipation,
    FkMissionId: m2.id,
    FkTaskId: m2Tasks[0]?.id ?? null,
  });

  await Report.bulkCreate([
    {
      FkMissionId: m2.id,
      fkUserIdReporter: schrodinger.id,
      fkUserIdReported: null,
      reason:
        "Indicazioni criptiche quanto la lore di Dark Souls: il falò è contemporaneamente acceso e spento finché non lo osservi.",
      status: "pending",
      decisionReason: null,
    },
    {
      FkMissionId: null,
      fkUserIdReporter: shinji.id,
      fkUserIdReported: power.id,
      reason:
        "Comportamento scorretto: Power ha urlato che vincerà il Premio Nobel e ha provato a lanciare un gatto contro l'EVA-01.",
      status: "pending",
      decisionReason: null,
    },
    {
      FkMissionId: m5.id,
      fkUserIdReporter: schrodinger.id,
      fkUserIdReported: power.id,
      reason:
        "Ha manomesso la missione scientifica sostituendo le formule di Einstein con scarabocchi di motoseghe.",
      status: "accepted",
      decisionReason:
        "Violazione confermata all'unanimità dai tre supercomputer MAGI (Melchior, Balthasar e Casper).",
    },
  ]);

  await Appeal.bulkCreate([
    {
      description:
        "Chiedo la revoca immediata della sospensione! È stata tutta colpa di Denji, io e Nyako siamo innocenti e merito il Nobel per la Fisica!",
      status: "pending",
      FkUserId: power.id,
      FkMissionId: null,
    },
    {
      description:
        "Non scappo più! La missione su Galileo, Curie e il sistema MAGI non viola il regolamento, chiedo il ripristino prima che mio padre Gendo si arrabbi.",
      status: "pending",
      FkUserId: shinji.id,
      FkMissionId: m5.id,
    },
    {
      description:
        "Primo ricorso per il ban permanente: giuro che la prossima missione non avrà paludi velenose né boss a tre fasi (respinto, è possibile inviarne uno nuovo).",
      status: "rejected",
      FkUserId: miyazaki.id,
      FkMissionId: null,
    },
  ]);

  console.log("Database popolato con successo! (Progetto per il Perfezionamento del Seed completato)\n");
  console.log("Account dimostrativi:");
  console.log(`  [ID ${admin.id}] Admin (NERV)   : ${admin.email} / Admin123!`);
  console.log(`  [ID ${shinji.id}] Utente attivo  : ${shinji.email} / Password123!`);
  console.log(`  [ID ${schrodinger.id}] Utente attivo  : ${schrodinger.email} / Password123!`);
  console.log(`  [ID ${power.id}] Utente sospeso : ${power.email} / Password123! (fino al ${power.dataSuspended})`);
  console.log(`  [ID ${miyazaki.id}] Utente bannato : ${miyazaki.email} / Password123!`);
  console.log("\nMissioni create:");
  console.log(`  [ID ${m1.id}] Ordinaria attiva senza partecipanti (modificabile/eliminabile da Shinji)`);
  console.log(`  [ID ${m2.id}] Ordinaria attiva con partecipazioni (Schrödinger pending, Power approved)`);
  console.log(`  [ID ${m3.id}] Segreta a tempo 7200s (Schrödinger pending -> task sbloccati)`);
  console.log(`  [ID ${m4.id}] Segreta a tempo 1800s di Schrödinger senza partecipanti (test blocco task)`);
  console.log(`  [ID ${m5.id}] Sospesa (autore Shinji, ricorso pending)`);
  console.log(`  [ID ${m6.id}] Rimossa (autore Power)`);

  await database.close();
}

seed().catch(async (err) => {
  console.error("Errore durante il seed del database:", err);
  await database.close();
  process.exit(1);
});