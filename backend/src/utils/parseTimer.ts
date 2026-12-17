export const MIN_MISSION_TIMER_SECONDS = 60;
export const MAX_MISSION_TIMER_SECONDS = 30 * 24 * 60 * 60; // 30 giorni

export interface UnpackedTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
}

export interface RemainingTime extends UnpackedTime {
  isExpired: boolean;
}

/**
 * Calcola la data UTC di scadenza aggiungendo `timerSeconds` a `from` (default: ora).
 * Restituisce `null` se la missione non è a tempo (`timerSeconds === null`).
 */
export function calculateExpiresAt(
  timerSeconds: number | null,
  from: Date = new Date()
): Date | null {
  if (timerSeconds === null) {
    return null;
  }

  return new Date(from.getTime() + timerSeconds * 1000);
}

/**
 * Spacchetta un numero di secondi in giorni, ore, minuti e secondi.
 */
export function unpackSeconds(totalSeconds: number): UnpackedTime {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));

  const days = Math.floor(safeSeconds / 86400);
  const hours = Math.floor((safeSeconds % 86400) / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds: safeSeconds,
  };
}

/**
 * Calcola e spacchetta il tempo residuo fino a `expiresAt` rispetto a `now`.
 * Restituisce `null` se la partecipazione non ha scadenza (`expiresAt === null`).
 */
export function getRemainingTime(
  expiresAt: Date | null,
  now: Date = new Date()
): RemainingTime | null {
  if (expiresAt === null) {
    return null;
  }

  const remainingMs = Math.max(0, expiresAt.getTime() - now.getTime());
  const unpacked = unpackSeconds(remainingMs / 1000);

  return {
    ...unpacked,
    isExpired: remainingMs === 0,
  };
}
