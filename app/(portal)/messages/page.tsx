import { Chat } from "@/components/chat";
import { getSessionUser } from "@/lib/auth";
import { buildThread } from "@/lib/chat";
import { getUserById } from "@/lib/store";
import { project } from "@/lib/mock-data";

export default function MessagesPage() {
  const user = getSessionUser()!;
  const pm = getUserById(project.pmId)!;

  return (
    <div className="py-2">
      <div className="stagger">
        <p className="eyebrow">Messages</p>
        <h1 className="font-display text-3xl font-medium sm:text-[34px]">
          Talk to your team, anytime.
        </h1>
      </div>
      <Chat
        messages={buildThread(user.role)}
        header={{
          name: pm.name,
          email: pm.email,
          sub: "Your Project Manager",
        }}
      />
    </div>
  );
}
