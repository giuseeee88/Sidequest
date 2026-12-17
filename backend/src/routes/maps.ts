import { Router } from "express";
import { handleForwardGeocode, handleReverseGeocode } from "../controllers/mapsControllers.ts";
import { userAuth } from "../middlewares/userAuth.ts";
import mapsRateLimiter from "../middlewares/rateLimiterMaps.ts";

const geocodingRouter: Router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     GeocodeResult:
 *       type: object
 *       required:
 *         - lat
 *         - lng
 *         - attribution
 *       properties:
 *         lat:
 *           type: number
 *           format: double
 *           example: 45.070312
 *         lng:
 *           type: number
 *           format: double
 *           example: 7.6868565
 *         city:
 *           type: string
 *           nullable: true
 *           example: Torino
 *         formattedAddress:
 *           type: string
 *           nullable: true
 *           example: Piazza Castello, Centro, Circoscrizione 1, Torino, Piemonte, 10121, Italia
 *         placeId:
 *           type: string
 *           nullable: true
 *           example: "123456789"
 *         attribution:
 *           type: string
 *           example: Data © OpenStreetMap contributors, ODbL 1.0
 */

geocodingRouter.use(userAuth.checkAuth, mapsRateLimiter);

/**
 * @swagger
 * /maps/forward:
 *   get:
 *     tags:
 *       - Maps
 *     summary: Converte un indirizzo in coordinate geografiche
 *     description: Effettua il forward geocoding tramite OpenStreetMap (Nominatim) a partire dal parametro query `address`. Richiede autenticazione ed è soggetto a rate limiting.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: address
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 2
 *         description: Indirizzo o luogo da geocodificare (almeno 2 caratteri).
 *         example: Piazza Castello, Torino
 *     responses:
 *       200:
 *         description: Coordinate trovate con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GeocodeResult'
 *       400:
 *         description: Parametro query `address` mancante o troppo corto.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Parametro query 'address' mancante o troppo corto (min 2 caratteri).
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       404:
 *         description: Nessuna coordinata trovata per questo indirizzo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Nessuna coordinata trovata per questo indirizzo.
 *       429:
 *         description: Troppe richieste.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Troppe richieste, riprova più tardi.
 *       500:
 *         description: Errore interno durante il geocoding.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno durante il geocoding.
 */
geocodingRouter.get("/forward", handleForwardGeocode);

/**
 * @swagger
 * /maps/reverse:
 *   get:
 *     tags:
 *       - Maps
 *     summary: Converte coordinate geografiche in un indirizzo
 *     description: Effettua il reverse geocoding tramite OpenStreetMap (Nominatim) a partire dai parametri query `lat` e `lng`. Richiede autenticazione ed è soggetto a rate limiting.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *           format: double
 *           minimum: -90
 *           maximum: 90
 *         description: Latitudine compresa tra -90 e 90.
 *         example: 45.070312
 *       - in: query
 *         name: lng
 *         required: true
 *         schema:
 *           type: number
 *           format: double
 *           minimum: -180
 *           maximum: 180
 *         description: Longitudine compresa tra -180 e 180.
 *         example: 7.6868565
 *     responses:
 *       200:
 *         description: Indirizzo trovato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GeocodeResult'
 *       400:
 *         description: Parametri query `lat` o `lng` mancanti o fuori intervallo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Parametri query 'lat' (-90..90) e 'lng' (-180..180) non validi.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       404:
 *         description: Nessun indirizzo trovato per queste coordinate.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Nessun indirizzo trovato per queste coordinate.
 *       429:
 *         description: Troppe richieste.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Troppe richieste, riprova più tardi.
 *       500:
 *         description: Errore interno durante il reverse geocoding.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno durante il reverse geocoding.
 */
geocodingRouter.get("/reverse", handleReverseGeocode);

export default geocodingRouter;
