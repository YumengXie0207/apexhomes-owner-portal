import { formatDate, formatTime } from "./format";
import { getMessages, isStaff } from "./store";
import type { ChatMessage } from "@/components/chat";
import type { Role } from "./types";

/**
 * Shape the thread for whoever is reading it. Staff see staff replies on the
 * right; the customer sees their own there. Either way "mine" means "my side of
 * the conversation", so the transcript reads the same from both ends.
 */
export function buildThread(viewerRole: Role): ChatMessage[] {
  const viewerIsStaff = isStaff(viewerRole);

  return getMessages().map((message) => {
    const mine = message.fromStaff === viewerIsStaff;
    return {
      id: message.id,
      body: message.body,
      mine,
      who: mine ? "You" : message.authorName,
      at: `${formatDate(message.at.slice(0, 10))}|${formatTime(message.at)}`,
    };
  });
}
