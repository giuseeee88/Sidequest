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
    email: "admin@sidequest.it",
    nickname: "admin",
    password: "Admin123!",
    isAdmin: true,
    dataSuspended: null,
    isBanned: false,
  });

  const mario = await User.create({
    email: "mario.rossi@sidequest.it",
    nickname: "mariorossi",
    password: "Password123!",
    isAdmin: false,
    dataSuspended: null,
    isBanned: false,
  });

  const giulia = await User.create({
    email: "giulia.bianchi@sidequest.it",
    nickname: "giuliabianchi",
    password: "Password123!",
    isAdmin: false,
    dataSuspended: null,
    isBanned: false,
  });

  const luca = await User.create({
    email: "luca.verdi@sidequest.it",
    nickname: "lucaverdi",
    password: "Password123!",
    isAdmin: false,
    dataSuspended: futureIsoDate(15),
    isBanned: false,
  });

  const sara = await User.create({
    email: "sara.neri@sidequest.it",
    nickname: "saraneri",
    password: "Password123!",
    isAdmin: false,
    dataSuspended: null,
    isBanned: true,
  });

  const m1 = await Mission.create({
    name: "Caccia fotografica a Piazza del Plebiscito",
    description: "Scatta due foto caratteristiche tra il colonnato e il Palazzo Reale.",
    preconditions: "Smartphone carico",
    location: "Piazza del Plebiscito, Napoli",
    lat: 40.8359,
    lng: 14.2488,
    category: "photography",
    timer: null,
    isVisible: true,
    status: "active",
    FkUserId: mario.id,
  });

  const m2 = await Mission.create({
    name: "Esplorazione del Centro Storico",
    description: "Percorri Spaccanapoli scoprendo tre luoghi simbolici del centro antico.",
    preconditions: "Scarpe comode",
    location: "Spaccanapoli, Napoli",
    lat: 40.8492,
    lng: 14.2571,
    category: "exploration",
    timer: null,
    isVisible: true,
    status: "active",
    FkUserId: mario.id,
  });

  const m3 = await Mission.create({
    name: "L'Enigma di Castel dell'Ovo",
    description: "Missione segreta a tempo: accetta la sfida per svelare gli indizi nascosti.",
    preconditions: "Connessione internet attiva",
    location: "Castel dell'Ovo, Napoli",
    lat: 40.8282,
    lng: 14.2475,
    category: "riddle",
    timer: 7200,
    isVisible: true,
    status: "active",
    FkUserId: mario.id,
  });

  const m4 = await Mission.create({
    name: "Sfida lampo a Posillipo",
    description: "Missione segreta a tempo di 30 minuti con vista sul golfo.",
    preconditions: null,
    location: "Parco Virgiliano, Napoli",
    lat: 40.7995,
    lng: 14.1795,
    category: "creative_challenge",
    timer: 1800,
    isVisible: true,
    status: "active",
    FkUserId: giulia.id,
  });

  const m5 = await Mission.create({
    name: "Passeggiata culturale a Capodimonte",
    description: "Visita guidata autonoma nel bosco e nei pressi del museo.",
    preconditions: null,
    location: "Bosco di Capodimonte, Napoli",
    lat: 40.867,
    lng: 14.2506,
    category: "cultural_activity",
    timer: null,
    isVisible: false,
    status: "suspended",
    moderationReason: "In attesa di verifica contenuti.",
    FkUserId: mario.id,
  });

  const m6 = await Mission.create({
    name: "Sfida non conforme rimossa",
    description: "Missione di esempio in stato removed per test di moderazione.",
    preconditions: null,
    location: "Napoli",
    lat: 40.8518,
    lng: 14.2681,
    category: "other",
    timer: null,
    isVisible: false,
    status: "removed",
    moderationReason: "Contenuto non conforme alle linee guida della piattaforma.",
    FkUserId: luca.id,
  });

  await Task.bulkCreate([
    { description: "Fotografa il colonnato della Basilica di San Francesco di Paola", FkMissionId: m1.id },
    { description: "Fotografa le statue dei re di Napoli sulla facciata del Palazzo Reale", FkMissionId: m1.id },
    { description: "Raggiungi Piazza del Gesù Nuovo", FkMissionId: m2.id },
    { description: "Visita il Chiostro di Santa Chiara", FkMissionId: m2.id },
    { description: "Arriva fino a Piazza San Domenico Maggiore", FkMissionId: m2.id },
    { description: "Individua l'iscrizione antica vicino all'ingresso del castello", FkMissionId: m3.id },
    { description: "Risolvi l'indovinello legato alla leggenda di Virgilio", FkMissionId: m3.id },
    { description: "Raggiungi la terrazza panoramica rivolta verso Nisida", FkMissionId: m4.id },
    { description: "Realizza uno schizzo o una foto creativa del panorama", FkMissionId: m4.id },
    { description: "Raggiungi la Porta Grande del Bosco di Capodimonte", FkMissionId: m5.id },
    { description: "Obiettivo di esempio per missione rimossa", FkMissionId: m6.id },
  ]);

  const m2Tasks = await Task.findAll({ where: { FkMissionId: m2.id }, order: [["id", "ASC"]] });
  const now = new Date();

  await Participation.create({
    FkUserId: giulia.id,
    FkMissionId: m2.id,
    status: "pending",
    createdAt: now,
    expiresAt: null,
  });

  await Participation.create({
    FkUserId: giulia.id,
    FkMissionId: m3.id,
    status: "pending",
    createdAt: now,
    expiresAt: calculateExpiresAt(m3.timer, now),
  });

  const pLucaM2 = await Participation.create({
    FkUserId: luca.id,
    FkMissionId: m2.id,
    status: "approved",
    createdAt: now,
    expiresAt: null,
  });

  await Participation.create({
    FkUserId: giulia.id,
    FkMissionId: m5.id,
    status: "pending",
    createdAt: now,
    expiresAt: null,
  });

  await Evidence.create({
    descrizione: "Foto scattata davanti alla facciata della chiesa del Gesù Nuovo.",
    mediaUrl: "https://example.com/evidences/gesu-nuovo.jpg",
    mediaSource: "camera",
    FkParticipationId: pLucaM2.idParticipation,
    FkMissionId: m2.id,
    FkTaskId: m2Tasks[0]?.id ?? null,
  });

  await Report.bulkCreate([
    {
      FkMissionId: m2.id,
      fkUserIdReporter: giulia.id,
      fkUserIdReported: null,
      reason: "Indicazioni stradali poco chiare nella descrizione della missione.",
      status: "pending",
      decisionReason: null,
    },
    {
      FkMissionId: null,
      fkUserIdReporter: mario.id,
      fkUserIdReported: luca.id,
      reason: "Comportamento scorretto durante la partecipazione.",
      status: "pending",
      decisionReason: null,
    },
    {
      FkMissionId: m5.id,
      fkUserIdReporter: giulia.id,
      fkUserIdReported: luca.id,
      reason: "Contenuto non pertinente alle linee guida.",
      status: "accepted",
      decisionReason: "Violazione confermata in fase di moderazione.",
    },
  ]);

  await Appeal.bulkCreate([
    {
      description: "Chiedo il riesame della mia sospensione temporanea.",
      status: "pending",
      FkUserId: luca.id,
      FkMissionId: null,
    },
    {
      description: "La missione è stata verificata e non viola il regolamento, chiedo il ripristino.",
      status: "pending",
      FkUserId: mario.id,
      FkMissionId: m5.id,
    },
    {
      description: "Primo ricorso per il ban permanente (respinto, è possibile inviarne uno nuovo).",
      status: "rejected",
      FkUserId: sara.id,
      FkMissionId: null,
    },
  ]);

  console.log("Database popolato con successo!\n");
  console.log("Account dimostrativi:");
  console.log(`  [ID ${admin.id}] Admin          : ${admin.email} / Admin123!`);
  console.log(`  [ID ${mario.id}] Utente attivo  : ${mario.email} / Password123!`);
  console.log(`  [ID ${giulia.id}] Utente attivo  : ${giulia.email} / Password123!`);
  console.log(`  [ID ${luca.id}] Utente sospeso : ${luca.email} / Password123! (fino al ${luca.dataSuspended})`);
  console.log(`  [ID ${sara.id}] Utente bannato : ${sara.email} / Password123!`);
  console.log("\nMissioni create:");
  console.log(`  [ID ${m1.id}] Ordinaria attiva senza partecipanti (modificabile/eliminabile da Mario)`);
  console.log(`  [ID ${m2.id}] Ordinaria attiva con partecipazioni (Giulia pending, Luca approved)`);
  console.log(`  [ID ${m3.id}] Segreta a tempo 7200s (Giulia pending -> task sbloccati)`);
  console.log(`  [ID ${m4.id}] Segreta a tempo 1800s di Giulia senza partecipanti (test blocco task)`);
  console.log(`  [ID ${m5.id}] Sospesa (autore Mario, ricorso pending)`);
  console.log(`  [ID ${m6.id}] Rimossa (autore Luca)`);

  await database.close();
}

seed().catch(async (err) => {
  console.error("Errore durante il seed del database:", err);
  await database.close();
  process.exit(1);
});
