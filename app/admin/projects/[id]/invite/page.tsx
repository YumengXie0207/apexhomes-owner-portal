import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { InviteForm } from "@/components/invite-form";
import { getSessionUser } from "@/lib/auth";
import { getInvite, getProjectById, getUserById } from "@/lib/store";

export default function InvitePage({ params }: { params: { id: string } }) {
  const project = getProjectById(params.id);
  if (!project) notFound();

  const client = getUserById(project.customerId);
  const me = getSessionUser();
  if (!client || !me) notFound();

  const existing = getInvite(project.id);

  return (
    <div className="py-2">
      <div className="stagger">
        <Link
          href={`/admin/projects/${project.id}`}
          className="group inline-flex items-center gap-2 text-[13px] font-medium text-ink-2 transition hover:text-ink"
        >
          <Icon.arrow className="h-3.5 w-3.5 rotate-180 text-gold transition group-hover:-translate-x-0.5" />
          Back to project
        </Link>
        <h1 className="mt-3 font-display text-3xl font-medium sm:text-[34px]">
          Welcome {client.name} to the portal
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-2">
          Send this once site verification has cleared and you are ready to move
          to conceptual design. It books the design call and hands over the
          portal, in that order.
        </p>
      </div>

      <InviteForm
        projectId={project.id}
        clientName={client.name.split(" ")[0]}
        address={`${project.address}, ${project.city}`}
        alreadySent={Boolean(existing)}
        defaults={{
          loginEmail: existing?.loginEmail ?? client.email,
          coordinatorName: existing?.coordinatorName ?? me.name,
          coordinatorEmail: existing?.coordinatorEmail ?? me.email,
        }}
      />
    </div>
  );
}
