import type { Request, Response } from "express";
import { z } from "zod";
import * as openStreetMapService from "../services/openStreetMapService.ts";

const forwardQuerySchema = z.object({
  address: z.string().trim().min(2),
});

const reverseQuerySchema = z.object({
  lat: z.coerce.number().finite().min(-90).max(90),
  lng: z.coerce.number().finite().min(-180).max(180),
});

export async function handleForwardGeocode(req: Request, res: Response): Promise<void> {
  const parsed = forwardQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: "Parametro query 'address' mancante o troppo corto (min 2 caratteri)." });
    return;
  }

  const result = await openStreetMapService.forwardGeocode(parsed.data.address);
  if (!result) {
    res.status(404).json({ error: "Nessuna coordinata trovata per questo indirizzo." });
    return;
  }

  res.status(200).json(result);
}

export async function handleReverseGeocode(req: Request, res: Response): Promise<void> {
  const parsed = reverseQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: "Parametri query 'lat' (-90..90) e 'lng' (-180..180) non validi." });
    return;
  }

  const result = await openStreetMapService.reverseGeocode(parsed.data.lat, parsed.data.lng);
  if (!result) {
    res.status(404).json({ error: "Nessun indirizzo trovato per queste coordinate." });
    return;
  }

  res.status(200).json(result);
}