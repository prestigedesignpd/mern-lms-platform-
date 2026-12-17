import { MESSAGES } from "../constants/messages";
import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";
import { comparePassword, hashPassword } from "../utils/password";

export const userService = {
  async getProfile(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found.");
    }
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      isVerified: user.isVerified,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      phone: user.phone,
      location: user.location,
      preferredLanguage: user.preferredLanguage,
      notificationPreferences: user.notificationPreferences,
    };
  },

  async updateProfile(
    userId: string,
    payload: {
      name?: string;
      bio?: string;
      phone?: string;
      location?: string;
      avatarUrl?: string;
      preferredLanguage?: "en" | "fr" | "es" | "ar";
    }
  ) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: payload },
      { new: true, runValidators: true }
    );
    if (!user) {
      throw new ApiError(404, "User not found.");
    }
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      isVerified: user.isVerified,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      phone: user.phone,
      location: user.location,
      preferredLanguage: user.preferredLanguage,
    };
  },

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ) {
    const user = await User.findById(userId).select("+passwordHash");
    if (!user) {
      throw new ApiError(404, "User not found.");
    }

    const matches = await comparePassword(currentPassword, user.passwordHash);
    if (!matches) {
      throw new ApiError(400, "Current password is incorrect.");
    }

    user.passwordHash = await hashPassword(newPassword);
    await user.save();

    return { message: MESSAGES.USER.PASSWORD_UPDATED };
  },

  async updateNotificationPreferences(
    userId: string,
    preferences: {
      emailNotifications: boolean;
      courseUpdates: boolean;
      marketingEmails: boolean;
    }
  ) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { notificationPreferences: preferences } },
      { new: true, runValidators: true }
    );
    if (!user) {
      throw new ApiError(404, "User not found.");
    }
    return user.notificationPreferences;
  },

  async getWishlist(userId: string) {
    const user = await User.findById(userId).populate({
      path: "wishlist",
      match: { status: "published" },
      populate: [
        { path: "instructor", select: "name avatarUrl" },
        { path: "category", select: "name slug" },
      ],
    });
    if (!user) throw new ApiError(404, "User not found.");
    return user.wishlist;
  },

  async addToWishlist(userId: string, courseId: string) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { wishlist: courseId } },
      { new: true }
    );
    if (!user) throw new ApiError(404, "User not found.");
    return { wishlist: user.wishlist };
  },

  async removeFromWishlist(userId: string, courseId: string) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { wishlist: courseId } },
      { new: true }
    );
    if (!user) throw new ApiError(404, "User not found.");
    return { wishlist: user.wishlist };
  },
};
