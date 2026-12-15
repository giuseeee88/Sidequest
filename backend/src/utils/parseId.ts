import * as z from "zod";

const positiveIntIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.int32());

export function parseId(raw: unknown): number | null {
  const result = positiveIntIdSchema.safeParse(raw);
  return result.success ? result.data : null;
}