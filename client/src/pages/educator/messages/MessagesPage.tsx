import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCheck,
  Mail,
  MessageSquare,
  Paperclip,
  Send,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { courseService } from "@/services/course.service";
import { useAuthStore } from "@/store";
import type { EducatorConversation } from "@/types/educator.types";

type MessageTab = "all" | "unread" | "starred";

export function MessagesPage() {
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [activeTab, setActiveTab] = useState<MessageTab>("all");
  const [selectedId, setSelectedId] = useState<string>("");
  const [starredIds, setStarredIds] = useState<string[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [replyText, setReplyText] = useState("");

  const messagesQuery = useQuery({
    queryKey: ["educator-messages"],
    queryFn: () => courseService.getMessages(),
  });

  const sendMutation = useMutation({
    mutationFn: (payload: { recipientId: string; body: string }) =>
      courseService.sendMessage(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["educator-messages"] });
    },
  });

  const conversations: EducatorConversation[] = useMemo(() => {
    const grouped = new Map<string, EducatorConversation>();
    for (const msg of messagesQuery.data ?? []) {
      const isMe = msg.sender?._id === currentUserId;
      const peer = isMe ? msg.recipient : msg.sender;
      if (!peer) continue;
      const peerId = peer._id;
      const time = new Date(msg.createdAt).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
      const existing = grouped.get(peerId);
      const entry = {
        id: msg._id,
        sender: (isMe ? "educator" : "student") as "educator" | "student",
        text: msg.body,
        time,
      };
      if (existing) {
        existing.messages.unshift(entry);
      } else {
        grouped.set(peerId, {
          id: peerId,
          studentName: peer.name,
          studentAvatarUrl:
            peer.avatarUrl ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(peer.name)}&background=6D28D9&color=fff`,
          lastMessagePreview: msg.body,
          timeAgo: new Date(msg.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          unreadCount: 0,
          starred: starredIds.includes(peerId),
          activeNow: true,
          messages: [entry],
        });
      }
    }
    return Array.from(grouped.values()).map((c) => ({
      ...c,
      unreadCount: readIds.includes(c.id) ? 0 : c.unreadCount,
    }));
  }, [messagesQuery.data, currentUserId, starredIds, readIds]);

  const counts = useMemo(
    () => ({
      all: conversations.length,
      unread: conversations.filter((c) => c.unreadCount > 0).length,
      starred: conversations.filter((c) => c.starred).length,
    }),
    [conversations]
  );

  const filteredConversations = useMemo(() => {
    if (activeTab === "unread") {
      return conversations.filter((c) => c.unreadCount > 0);
    }
    if (activeTab === "starred") {
      return conversations.filter((c) => c.starred);
    }
    return conversations;
  }, [conversations, activeTab]);

  const activeConversation =
    conversations.find((c) => c.id === selectedId) ?? filteredConversations[0];

  const handleSelectConversation = (id: string) => {
    setSelectedId(id);
    setMobileShowThread(true);
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleToggleStar = (id: string) => {
    setStarredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleMarkAllRead = () => {
    setReadIds(conversations.map((c) => c.id));
    toast.success("All messages marked as read.");
  };

  const handleSendReply = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || !activeConversation) {
      return;
    }

    setReplyText("");
    try {
      await sendMutation.mutateAsync({
        recipientId: activeConversation.id,
        body: trimmed,
      });
    } catch {
      toast.error("Unable to send message right now.");
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Messages
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Communicate with your students and stay connected.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Messages illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Filter Tabs + Mark All Read */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              {
                id: "all",
                label: `All Messages (${counts.all})`,
                icon: MessageSquare,
              },
              { id: "unread", label: `Unread (${counts.unread})`, icon: Mail },
              {
                id: "starred",
                label: `Starred (${counts.starred})`,
                icon: Star,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleMarkAllRead}
          className="h-9 rounded-none px-4 text-xs font-semibold"
        >
          <CheckCheck className="size-3.5 text-primary" />
          <span>Mark All as Read</span>
        </Button>
      </div>

      {/* Split Conversation List + Active Thread */}
      <div className="grid min-h-[480px] border border-border bg-white lg:grid-cols-12">
        {/* Conversation List */}
        <div
          className={cn(
            "divide-y divide-border border-border lg:col-span-5 lg:border-r",
            mobileShowThread ? "hidden lg:block" : "block"
          )}
        >
          {filteredConversations.map((conv) => {
            const isSelected = activeConversation?.id === conv.id;
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => handleSelectConversation(conv.id)}
                className={cn(
                  "flex w-full items-center gap-3 p-4 text-left transition-colors",
                  isSelected
                    ? "border-l-4 border-l-primary bg-primary-soft/45"
                    : "hover:bg-muted/40"
                )}
              >
                <img
                  src={conv.studentAvatarUrl}
                  alt={conv.studentName}
                  className="size-10 shrink-0 rounded-full bg-secondary object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-foreground sm:text-sm">
                      {conv.studentName}
                    </p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {conv.timeAgo}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-muted-foreground">
                      {conv.lastMessagePreview}
                    </p>
                    {conv.unreadCount > 0 && (
                      <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Chat Thread */}
        <div
          className={cn(
            "flex flex-col justify-between lg:col-span-7",
            mobileShowThread ? "flex" : "hidden lg:flex"
          )}
        >
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileShowThread(false)}
                    aria-label="Back to conversations"
                    className="inline-flex size-8 items-center justify-center border border-border text-foreground lg:hidden"
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                  <img
                    src={activeConversation.studentAvatarUrl}
                    alt={activeConversation.studentName}
                    className="size-9 rounded-full bg-secondary object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {activeConversation.studentName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Student ·{" "}
                      <span
                        className={
                          activeConversation.activeNow
                            ? "font-semibold text-emerald-600"
                            : ""
                        }
                      >
                        {activeConversation.activeNow
                          ? "Active now"
                          : "Offline"}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleStar(activeConversation.id)}
                  aria-label="Star conversation"
                  className="inline-flex size-8 items-center justify-center text-muted-foreground hover:text-amber-500"
                >
                  <Star
                    className={cn(
                      "size-4",
                      activeConversation.starred &&
                        "fill-amber-400 text-amber-500"
                    )}
                  />
                </button>
              </div>

              {/* Message Bubbles */}
              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
                {activeConversation.messages.map((msg) => {
                  const isEducator = msg.sender === "educator";
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col",
                        isEducator ? "items-end" : "items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[85%] px-4 py-2.5 text-xs leading-relaxed sm:max-w-md sm:text-sm",
                          isEducator
                            ? "bg-primary text-primary-foreground"
                            : "bg-primary-soft/75 text-foreground"
                        )}
                      >
                        {msg.text}
                      </div>
                      <span className="mt-1 text-[10px] text-muted-foreground">
                        {msg.time}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Reply Input */}
              <form
                onSubmit={handleSendReply}
                className="flex items-center gap-2 border-t border-border p-3 sm:p-4"
              >
                <button
                  type="button"
                  onClick={() => toast.info("File attachments coming soon.")}
                  aria-label="Attach file"
                  className="inline-flex size-10 shrink-0 items-center justify-center border border-border text-muted-foreground hover:text-foreground"
                >
                  <Paperclip className="size-4" />
                </button>
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your message..."
                  className="h-10 min-w-0 flex-1 border border-input bg-surface-subtle px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
                <Button
                  type="submit"
                  className="h-10 shrink-0 rounded-none bg-primary px-4 text-primary-foreground hover:bg-primary-hover"
                >
                  <Send className="size-4" />
                </Button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-xs text-muted-foreground">
              Select a conversation to view messages.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
