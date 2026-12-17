import { apiClient } from "@/services/api/axios";

export interface ImageKitAuthParams {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
  urlEndpoint: string;
}

export interface ConfirmUploadPayload {
  fileId: string;
  url: string;
  name: string;
  size: number;
  mimeType: string;
  folder: "thumbnails" | "videos" | "avatars" | "resources";
}

export interface UploadedMediaResponse {
  fileId: string;
  url: string;
  name: string;
  size: number;
  fileType: string;
}

export interface LessonPlaybackAuthResponse {
  signedUrl: string;
  expiresAt: string;
}

export const uploadService = {
  async getImageKitAuth() {
    const { data } =
      await apiClient.get<ImageKitAuthParams>("/uploads/imagekit-auth");
    return data;
  },

  async uploadFile(
    file: File,
    folder: "thumbnails" | "videos" | "avatars" | "resources"
  ) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const { data } = await apiClient.post<UploadedMediaResponse>(
      "/uploads/file",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return data;
  },

  async confirmUpload(payload: ConfirmUploadPayload) {
    const { data } = await apiClient.post<{ fileId: string; url: string }>(
      "/uploads/confirm",
      payload
    );
    return data;
  },

  async deleteMedia(fileId: string) {
    const { data } = await apiClient.delete<{ deleted: boolean }>(
      `/uploads/${encodeURIComponent(fileId)}`
    );
    return data;
  },

  async getLessonPlaybackUrl(lessonId: string) {
    const { data } = await apiClient.get<LessonPlaybackAuthResponse>(
      `/lessons/${encodeURIComponent(lessonId)}/playback`
    );
    return data;
  },
};
