import { z } from "zod";

export const publicProfileSchema = z.object({
  id: z.number(),
  nickname: z.string(),
});

export const ownerProfileSchema = publicProfileSchema.extend({
  email: z.email(),
  dataSuspended: z.string().nullable(),
  isBanned: z.boolean(),
});

export const adminProfileSchema = ownerProfileSchema.extend({
  isAdmin: z.boolean(),
  lastAccess: z.coerce.date().nullable(),
});

export type PublicProfileDTO = z.infer<typeof publicProfileSchema>;
export type OwnerProfileDTO = z.infer<typeof ownerProfileSchema>;
export type AdminProfileDTO = z.infer<typeof adminProfileSchema>;

export function formatProfile(rawUser: unknown, viewer: { isAdmin: boolean; isOwner?: boolean }): PublicProfileDTO | OwnerProfileDTO | AdminProfileDTO {
  if (viewer.isAdmin) 
    return adminProfileSchema.parse(rawUser);
  if (viewer.isOwner) 
    return ownerProfileSchema.parse(rawUser);

  return publicProfileSchema.parse(rawUser);
}

