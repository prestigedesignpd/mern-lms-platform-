import { env } from "../config/env";
import { getImageKitClient } from "../config/imagekit";
import { ApiError } from "../utils/ApiError";

export const imagekitService = {
  getUploadAuthParams() {
    const client = getImageKitClient();
    if (!client || !env.IMAGEKIT_PUBLIC_KEY || !env.IMAGEKIT_URL_ENDPOINT) {
      throw new ApiError(
        503,
        "ImageKit is not configured on the server. Set IMAGEKIT_* environment variables."
      );
    }

    const auth = client.getAuthenticationParameters();
    return {
      ...auth,
      publicKey: env.IMAGEKIT_PUBLIC_KEY,
      urlEndpoint: env.IMAGEKIT_URL_ENDPOINT,
    };
  },

  async uploadBuffer(params: {
    buffer: Buffer;
    fileName: string;
    folder: "thumbnails" | "videos" | "avatars" | "resources";
    isPrivateFile?: boolean;
  }) {
    const client = getImageKitClient();
    if (!client) {
      throw new ApiError(503, "ImageKit is not configured on the server.");
    }

    const response = await client.upload({
      file: params.buffer,
      fileName: params.fileName,
      folder: `/lms/${params.folder}`,
      useUniqueFileName: true,
      isPrivateFile: Boolean(params.isPrivateFile),
    });

    return {
      fileId: response.fileId,
      url: response.url,
      name: response.name,
      size: response.size,
      fileType: response.fileType,
    };
  },

  async deleteFile(fileId: string): Promise<void> {
    const client = getImageKitClient();
    if (!client) {
      throw new ApiError(503, "ImageKit is not configured on the server.");
    }
    await client.deleteFile(fileId);
  },

  getSignedMediaUrl(pathOrUrl: string, expireSeconds = 3600): string {
    const client = getImageKitClient();
    if (!client) {
      return pathOrUrl;
    }

    const isFullUrl = pathOrUrl.startsWith("http");
    return client.url({
      ...(isFullUrl ? { src: pathOrUrl } : { path: pathOrUrl }),
      signed: true,
      expireSeconds,
    });
  },
};
