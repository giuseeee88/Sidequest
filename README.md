# Sidequest
Sidequest è una web-app che permette alle persone di tutto il mondo di connettersi attraverso la pubblicazione di sfide (che possono essere segrete a tempo o meno).

## Prerequisiti & Comandi di avvio
Popolare il file `backend/dummy_env.env` e rinominarlo  in `.env` (vedi [Configurazione](#configurazione)).

### Avvio con Container Docker (fortemente consigliato)
#### Requisiti:
- Docker Engine
- Docker Compose v2
#### Comando di avvio:

```bash
cd backend
docker compose up --build
```

### Avvio senza Container Docker
#### Requisiti: 
- npm
- Node.js v24 (minimo ≥ 20.12)
- PostgreSQL v17 (in esecuzione, con database già creato)
#### Comando di avvio:  
```bash
cd backend
npm ci
npm run dev        
```
oppure:
```bash
npm run build && npm start
```

Una volta avviato, il server è raggiungibile su `http://localhost:3000` (e la documentazione Swagger su `http://localhost:3000/api-docs` con `NODE_ENV=development`).
### Script Seed
Per poter testare l'app con un database popolato si può utilizzare il seguente comando:
`docker compose exec server npm run seed`
## Configurazione
File `backend/.env`:

| Variabile | Obbligatoria | Default | Descrizione |
| --- | --- | --- | --- |
| `PORT` | No | `3000` | Porta su cui ascolta il server. |
| `NODE_ENV` | No | — | In modalità `development` viene attivato Swagger viene attivato OpenAPI accessibile al path `localhost:3000/api-docs`  |
| `DB_CONNECTION_URI` | **Sì** (In assenza di Docker) | — | Seleziona il database con cui parla la web-app |
| `DIALECT` | No | `postgres` | Dialetto del database usato da Sequelize. |
| `JWT_SECRET` | Consigliata (dai 32 ai 128 caratteri) | `dev-secret` | Chiave segreta per firmare i token JWT. |
| `NOMINATIM_USER_AGENT` | Si | — | User agent necessario per poter utilizzare OpenStreetMap |
| `FRONTEND_ORIGIN` | Si | — | URI dove è hostato il frontend, durante lo sviluppo mettere l'URI specificato nel Docker compose |
| `SMTP_HOST` | Si | — | Server su cui è hostato SMTP, mettere localhost |
| `SMTP_PORT` | Si | — | Porta del server su cui è hostato SMTP, mettere la stessa porta indicata sul Docker compose |


## Principali funzionalità

- **Autenticazione & Account**
  - Registrazione 
  - Login e logout tramite JWT in cookie 
    - Nome cookie: `access_token`
    - Durata: 24h
  - Gestione utenti e permessi
    - Lista utenti autenticati
    - Eliminazione account
    - Gestione ruolo dell'utente (se è un admin o meno)
    - Gestione sospensioni 
- **Missioni / Sfide**
  - Consultazione di sfide
  - Gestione per utenti autenticati non sospesi
    - Creazione 
    - Modifica 
    - Eliminazione 
- **Partecipazioni**
  - Iscrizione a una missione
  - Visualizzazione delle proprie partecipazioni
  - Disiscrizione da una missione
- **Ricorsi & Moderazione**
  - Azioni utente
    - Invio di ricorsi di ban (per utenti sospesi)
    - Invio di ricorsi su singole missioni
    - Visualizzazione dei propri ricorsi 
  - Revisione da parte degli admin
    - Consultazione dei ricorsi 
    - Approvazione o rifiuto 
- **Sicurezza & Documentazione**
  - Sicurezza
    - Rate limiting globale e sull'autenticazione
    - Validazione degli input
    - Controllo dei metodi HTTP
    - CORS con credenziali
  - Documentazione
    - OpenAPI/Swagger 

## Tecnologie scelte
- **Backend**: Node.js 24 (ESM), TypeScript 7, Express 5.
- **Database & ORM**: PostgreSQL 17, Sequelize 6.
- **Autenticazione & Sicurezza**: `jsonwebtoken`, `cookie-parser`, `crypto` , `cors`, `express-rate-limit`.
- **Validazione & Documentazione**: Zod 4, `morgan`, `swagger-jsdoc`, `swagger-ui-express`.
- **Containerizzazione**: Docker & Docker Compose.

