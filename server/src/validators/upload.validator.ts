import { z } from "zod";

export const confirmUploadSchema = {
  body: z.object({
    fileId: z.string().trim().min(1),
    url: z.string().trim().url(),
    name: z.string().trim().min(1),
    size: z.coerce.number().int().min(1),
    mimeType: z.string().trim().min(1),
    folder: z.enum(["thumbnails", "videos", "avatars", "resources"]),
  }),
};
