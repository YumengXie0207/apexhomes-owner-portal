import { redirect } from "next/navigation";

/** The old chat lives on as tickets. Keeps existing links and bookmarks working. */
export default function MessagesPage() {
  redirect("/tickets");
}
