import ImageKit from "imagekit";

import { env } from "./env";

let client: ImageKit | null = null;

export function getImageKitClient(): ImageKit | null {
  if (
    !env.IMAGEKIT_PUBLIC_KEY ||
    !env.IMAGEKIT_PRIVATE_KEY ||
    !env.IMAGEKIT_URL_ENDPOINT ||
    env.IMAGEKIT_PUBLIC_KEY === "your_public_key"
  ) {
    return null;
  }

  if (!client) {
    client = new ImageKit({
      publicKey: env.IMAGEKIT_PUBLIC_KEY,
      privateKey: env.IMAGEKIT_PRIVATE_KEY,
      urlEndpoint: env.IMAGEKIT_URL_ENDPOINT,
    });
  }

  return client;
}
