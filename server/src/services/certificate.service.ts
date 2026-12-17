import { Certificate } from "../models/Certificate.model";
import { ApiError } from "../utils/ApiError";

export const certificateService = {
  async listMyCertificates(studentId: string) {
    return Certificate.find({ student: studentId })
      .populate({
        path: "course",
        select: "title slug thumbnailUrl instructor",
        populate: { path: "instructor", select: "name" },
      })
      .sort({ issuedAt: -1 });
  },

  async getCertificateById(certificateId: string, studentId: string) {
    const cert = await Certificate.findOne({
      _id: certificateId,
      student: studentId,
    })
      .populate("student", "name email")
      .populate({
        path: "course",
        select: "title slug durationSeconds instructor",
        populate: { path: "instructor", select: "name" },
      });

    if (!cert) {
      throw new ApiError(404, "Certificate not found.");
    }

    return cert;
  },
};
