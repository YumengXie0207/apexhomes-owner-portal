import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { MilestoneEmailForm } from "@/components/milestone-email-form";
import { emailForMilestone, fillEmail } from "@/lib/milestone-emails";
import {
  getMilestoneByOrder,
  getMilestoneDocs,
  getMilestoneDraw,
  getProjectById,
  getUserById,
} from "@/lib/store";
import { money } from "@/lib/format";

export default function MilestoneEmailPage({
  params,
}: {
  params: { id: string; order: string };
}) {
  const project = getProjectById(params.id);
  if (!project) notFound();

  const order = Number(params.order);
  const milestone = Number.isInteger(order)
    ? getMilestoneByOrder(project.id, order)
    : undefined;
  const template = emailForMilestone(order);
  const client = getUserById(project.customerId);
  if (!milestone || !template || !client) notFound();

  const draw = getMilestoneDraw(project.id, order);
  const attachments = getMilestoneDocs(project.id, order).map((d) => d.name);

  const context = {
    client_first_name: client.name.split(" ")[0],
    // Every project here is an ADU. If the company starts building anything
    // else this becomes a field on the project.
    project_type: "ADU",
    project_address: `${project.address}, ${project.city}`,
    city: project.city,
  };

  // Staff open an email that already reads like an email. What the project
  // knows is substituted before the draft reaches them; what is left in braces
  // is exactly what they still have to answer, which is the only reason to
  // show a token at all.

  return (
    <div className="py-2">
      <Link
        href={`/admin/projects/${project.id}`}
        className="group inline-flex items-center gap-2 text-[13px] font-medium text-ink-2 transition hover:text-ink"
      >
        <Icon.arrow className="h-3.5 w-3.5 rotate-180 text-gold transition group-hover:-translate-x-0.5" />
        Back to project
      </Link>

      <div className="mt-3">
        <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
          Milestone {milestone.order} of 9 · {project.address}
        </div>
        <h1 className="mt-1 font-display text-3xl font-medium sm:text-[34px]">
          {milestone.name}
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-2">
          The operations team&rsquo;s staged template, with everything the
          project already knows filled in.
          {draw
            ? ` This milestone releases draw ${draw.draw} — ${money(draw.amount)}. The invoice goes out separately; attach it to the milestone so the client can find it.`
            : ""}
        </p>
      </div>

      <MilestoneEmailForm
        milestoneId={milestone.id}
        to={`${client.name} <${client.email}>`}
        subject={fillEmail(template.subject, context)}
        body={fillEmail(template.body, context)}
        blanks={template.blanks}
        attachments={attachments}
        sentAt={milestone.emailSentAt}
        sentBy={milestone.emailSentBy}
        context={context}
      />
    </div>
  );
}
