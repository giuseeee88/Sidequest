# SideQuest

**SideQuest** è una web-app che permette alle persone di tutto il mondo di connettersi attraverso la pubblicazione e la partecipazione a sfide (*missioni*), sia ordinarie sia segrete a tempo, articolate in uno o più obiettivi (*task*).

---

## Prerequisiti & Comandi di avvio

Prima di avviare il progetto, creare il file `backend/.env` a partire dal template `backend/dummy_env.env` e popolare le variabili richieste (vedi [Configurazione](#configurazione)):

```bash
cd backend
cp dummy_env.env .env
```

*(Su Windows PowerShell: `Copy-Item dummy_env.env .env`)*

### Avvio con Container Docker (consigliato)

#### Requisiti
- Docker Engine
- Docker Compose v2

#### Comandi di avvio (dalla cartella `backend/`)
```bash
cd backend
docker compose up --build --watch
```

Per avviare i container in background (utile per eseguire subito i comandi di seed o `psql` dallo stesso terminale):
```bash
docker compose up --build -d
```

Per fermare i container (aggiungere `-v` per azzerare il volume del database PostgreSQL):
```bash
docker compose down
```

### Avvio senza Container Docker

#### Requisiti
- Node.js v24 (minimo `>= 20.12`) e `npm`
- PostgreSQL v17 in esecuzione con database già creato
- Server SMTP locale (es. Mailpit sulla porta `1025`) per testare il recupero password

#### Comandi di avvio (dalla cartella `backend/`)
```bash
cd backend
npm ci
npm run dev
```
oppure in modalità compilata:
```bash
npm run build && npm start
```

### Servizi disponibili dopo l'avvio
- **Backend API**: `http://localhost:3000`
- **Swagger UI** *(con `NODE_ENV=development`)*: `http://localhost:3000/api-docs`
- **Specifica OpenAPI JSON** *(con `NODE_ENV=development`)*: `http://localhost:3000/api-docs.json`
- **Mailpit Web UI** *(con Docker Compose, porta host `8026`, per consultare le email di reset password)*: `http://localhost:8026`

---

## Database di esempio (Seed)

All'avvio del server, Sequelize crea e sincronizza automaticamente lo schema relazionale tramite `initDatabase()` (`database.sync()`).

Per popolare il database con dati di esempio pronti all'uso (inclusi account dimostrativi e un account amministratore), eseguire dalla cartella `backend/` con i container avviati (in un secondo terminale se Docker è stato avviato senza `-d`):

- **Con Docker**:
  ```bash
  docker compose exec server npm run seed
  ```
- **Senza Docker**:
  ```bash
  npm run seed
  ```

> **Nota**: lo script esegue `database.sync({ force: true })`, ricrea le tabelle e popola il database con utenti (incluso un amministratore), missioni (ordinarie, segrete a tempo, sospese e rimosse), task, partecipazioni, prove, report e ricorsi dimostrativi, stampando in console le credenziali generate. Per autenticarsi da Swagger UI (`http://localhost:3000/api-docs`), eseguire `POST /auth/login`: il cookie `HttpOnly` `access_token` viene impostato automaticamente.

### Comandi utili per la gestione del database in Docker
- Per azzerare e ricostruire da zero il database locale (rimuovendo il volume PostgreSQL):
  ```bash
  docker compose down -v
  ```
- Per fermare solo il container del database in esecuzione:
  ```bash
  docker compose stop db
  ```

---

## Configurazione

File `backend/.env`:

| Variabile | Obbligatoria | Default | Descrizione |
| --- | --- | --- | --- |
| `PORT` | No | `3000` | Porta su cui ascolta il server Express. |
| `NODE_ENV` | No | `development` *(in Docker)* | In modalità `development` abilita Swagger UI su `http://localhost:3000/api-docs` e la specifica OpenAPI JSON su `/api-docs.json`. |
| `DB_CONNECTION_URI` | **Sì** *(in assenza di Docker)* | Impostata da `compose.yaml` | URI di connessione PostgreSQL utilizzata da Sequelize. |
| `DIALECT` | No | `postgres` | Dialetto SQL utilizzato da Sequelize. |
| `JWT_SECRET` | Consigliata *(32–128 caratteri)* | `dev-secret` | Chiave segreta per firmare e verificare i token JWT. |
| `NOMINATIM_USER_AGENT` | **Sì** | — | User-Agent richiesto dalle policy di OpenStreetMap Nominatim (es. `SideQuest/1.0`). |
| `FRONTEND_ORIGIN` | No | `http://localhost:5173` | Origine del frontend usata per comporre i link di recupero password (già configurata in `compose.yaml`). |
| `SMTP_HOST` | No | `mailpit` *(in Docker)* / `localhost` | Host del server SMTP per l'invio delle email di reset password (in Docker è già configurato verso `mailpit`, con Web UI su `http://localhost:8026`). |
| `SMTP_PORT` | No | `1025` | Porta del server SMTP (in Docker `1025` per Mailpit; Web UI su `http://localhost:8026`). |

---

## Principali funzionalità

- **Autenticazione & Account**
  - Registrazione con accettazione obbligatoria dei termini d'uso
  - Login e logout tramite JWT in cookie (`access_token`, durata 24h)
  - Recupero password stateless via email/Mailpit con token valido 15 minuti (invalidato automaticamente al cambio password)
  - Eliminazione del proprio account previa verifica delle credenziali
  - Consultazione della lista utenti registrati (riservata agli amministratori)
- **Profili & Moderazione Utenti**
  - Consultazione dei profili con visibilità filtrata per ruolo (pubblico, proprietario, amministratore)
  - Aggiornamento parziale del proprio profilo (email, nickname, password)
  - Sospensione temporanea a data futura, ban permanente o riattivazione di un account da parte degli amministratori
- **Missioni & Task**
  - Consultazione e ricerca pubblica delle missioni visibili con filtri per parola chiave, categoria e tipologia (ordinaria o a tempo)
  - Area personale autore per le proprie missioni e vista completa di moderazione con filtro per stato
  - Creazione, modifica parziale e soft-delete di missioni ordinarie o segrete a tempo (durata da 60 secondi a 30 giorni), con limiti giornalieri e blocco delle modifiche in presenza di partecipanti attivi
  - Gestione completa dei task con segretezza degli obiettivi delle missioni a tempo fino alla partecipazione (eccetto autore e amministratori) e vincolo di almeno un task per missione
  - Moderazione diretta della visibilità e dello stato delle missioni con motivazione
- **Partecipazioni & Timer**
  - Iscrizione a missioni altrui con verifica dei duplicati e limiti giornalieri
  - Timer autorevole lato server con calcolo sincronizzato del tempo residuo
  - Aggiornamento dello stato della partecipazione, abbandono volontario e rilevamento automatico della scadenza
- **Segnalazioni, Moderazione & Ricorsi**
  - Invio di segnalazioni motivate su missioni o utenti, consultazione riservata a mittente e amministratori e decisione motivata con eventuali azioni di sospensione, rimozione o ban
  - Invio di ricorsi di ban (per utenti sospesi o bannati) o su missioni oscurate, consultazione dei propri ricorsi e revisione da parte degli amministratori con riattivazione automatica all'approvazione di un ricorso di ban
- **Geolocalizzazione**
  - Forward geocoding (da indirizzo a coordinate) e reverse geocoding (da coordinate a indirizzo) tramite OpenStreetMap (Nominatim) con rate limiting, caching, throttling e attribuzione
- **Sicurezza & Documentazione**
  - CORS e rate limiting globale e dedicato su autenticazione e geocoding
  - Validazione runtime degli input con Zod 4 e controllo dei metodi HTTP non consentiti
  - Documentazione interattiva OpenAPI 3.1 / Swagger UI

---

## Tecnologie scelte

- **Runtime & Backend**: Node.js 24 (ESM), TypeScript 7, Express 5 (API REST).
- **Database & ORM**: PostgreSQL 17, Sequelize 6.
- **Autenticazione & Sicurezza**: JSON Web Token (JWT) in cookie, hashing con salt casuale, CORS e rate limiting.
- **Validazione & Documentazione API**: Zod 4, OpenAPI 3.1 / Swagger UI.
- **Email & Geolocalizzazione**: SMTP con Mailpit, OpenStreetMap.
- **Containerizzazione**: Docker Engine e Docker Compose v2.
