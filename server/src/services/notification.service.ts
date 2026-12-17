import { Notification } from "../models/Notification.model";

export const notificationService = {
  async listUserNotifications(userId: string) {
    const items = await Notification.find({
      recipient: userId,
      audience: "user",
    })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = items.filter((n) => n.unread).length;
    return { items, unreadCount };
  },

  async markAllUserNotificationsRead(userId: string) {
    const result = await Notification.updateMany(
      { recipient: userId, audience: "user", unread: true },
      { $set: { unread: false } }
    );
    return { updated: result.modifiedCount };
  },
};
