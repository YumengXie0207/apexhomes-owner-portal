/**
 * The portal welcome email.
 *
 * Sent once per project, by hand, by the coordinator — after the feasibility
 * review clears and before design kickoff. It is the moment the client stops
 * being a signed contract and becomes a portal user, so it carries three
 * things at once: how the portal works, how to get into it, and how to book
 * the kickoff meeting.
 *
 * The prose here is preset and the same for every client. Everything the
 * coordinator types is passed in — see `InviteInput`.
 */

/** Verified sending domain. See docs/portal-invite-email.md. */
export const SENDER = {
  name: "ApexHomes Project Team",
  email: "project@apexhomes.us",
} as const;

export const PORTAL_URL = "https://apexhomes-owner-portal.vercel.app";

/** How long the kickoff meeting runs, stated so clients can plan around it. */
export const KICKOFF_DURATION = "about 90 minutes";

export const MIN_SLOTS = 3;
export const MAX_SLOTS = 5;

/** What the client should do once they are in. Preset. */
export const FIRST_STEPS: { title: string; body: string }[] = [
  {
    title: "Open Documents",
    body: "Your contract and signed plans are already filed there.",
  },
  {
    title: "Open Milestones",
    body: "Your full schedule, from design through to handoff.",
  },
  {
    title: "Note how to reach us",
    body: "Anything you need from us goes through Tickets in the portal, so it gets assigned and tracked. Your coordinator replies by email within 24–36 hours.",
  },
];

export interface InviteInput {
  /** Written by the coordinator. */
  subject: string;
  clientName: string;
  address: string;
  /** The client's portal sign-in address. */
  loginEmail: string;
  /** Temporary password. A one-time set-password link is the better pattern — see the doc. */
  loginPassword: string;
  coordinatorName: string;
  coordinatorEmail: string;
  /** Three to five proposed kickoff times, as the coordinator wrote them. */
  slots: string[];
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------------------------------------------------------------- plain text */

export function renderText(input: InviteInput): string {
  const slots = input.slots
    .filter((s) => s.trim())
    .map((s) => `  - ${s.trim()}`)
    .join("\n");

  const steps = FIRST_STEPS.map((s) => `  - ${s.title}: ${s.body}`).join("\n");

  return `Hi ${input.clientName},

Your feasibility review is complete and your ADU at ${input.address} is cleared
to proceed. We are ready to start design.

Two things to get you going.


1. YOUR OWNER PORTAL

Everything about your build lives in one place: your milestones and dates,
every document and permit, your payment schedule, and anything you raise
with us.

Sign in at ${PORTAL_URL}

  Email:    ${input.loginEmail}
  Password: ${input.loginPassword}

Please change your password after signing in for the first time, under
Account Settings.

Worth doing first:

${steps}


2. YOUR DESIGN KICKOFF

This is where we turn your scope into drawings. Allow ${KICKOFF_DURATION}.

Reply to this email with whichever of these suits you:

${slots}

If none of them work, say so and we will find another time.


YOUR COORDINATOR

${input.coordinatorName} is your point of contact from here.
${input.coordinatorEmail}

Replying to this email reaches them directly.

— ${SENDER.name}
${PORTAL_URL}
`;
}

/* --------------------------------------------------------------------- html */

export function renderHtml(input: InviteInput): string {
  const slots = input.slots
    .filter((s) => s.trim())
    .map(
      (s) => `<tr><td style="padding:0 0 8px 0;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
          <tr>
            <td width="8" style="padding:0;vertical-align:top;">
              <div style="width:6px;height:6px;border-radius:3px;background:#4C6A2A;margin-top:7px;"></div>
            </td>
            <td style="padding:0 0 0 12px;font-size:15px;line-height:21px;color:#1D2515;">${esc(s.trim())}</td>
          </tr>
        </table>
      </td></tr>`,
    )
    .join("");

  const steps = FIRST_STEPS.map(
    (s) => `<tr><td style="padding:0 0 12px 0;font-size:14px;line-height:20px;color:#515944;">
      <strong style="color:#1D2515;font-weight:600;">${esc(s.title)}</strong><br />${esc(s.body)}
    </td></tr>`,
  ).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(input.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#F3F5EC;">
<!-- Preview text, hidden in the body but shown in the inbox list. -->
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">
Your portal sign-in and a few times for the design kickoff.
</div>

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#F3F5EC;">
<tr><td align="center" style="padding:32px 16px;">

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:600px;max-width:100%;background:#FFFFFF;border:1px solid #E2E6DA;border-radius:16px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">

  <tr><td style="padding:28px 32px 0 32px;">
    <div style="font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#4C6A2A;">ApexHomes</div>
  </td></tr>

  <tr><td style="padding:18px 32px 0 32px;">
    <h1 style="margin:0;font-size:26px;line-height:32px;font-weight:600;color:#1D2515;">Hi ${esc(input.clientName)},</h1>
    <p style="margin:14px 0 0 0;font-size:15px;line-height:23px;color:#515944;">
      Your feasibility review is complete and your ADU at
      <strong style="color:#1D2515;font-weight:600;">${esc(input.address)}</strong>
      is cleared to proceed. We are ready to start design.
    </p>
    <p style="margin:12px 0 0 0;font-size:15px;line-height:23px;color:#515944;">
      Two things to get you going.
    </p>
  </td></tr>

  <tr><td style="padding:28px 32px 0 32px;">
    <div style="height:1px;background:#E2E6DA;"></div>
  </td></tr>

  <!-- 1. Portal -->
  <tr><td style="padding:24px 32px 0 32px;">
    <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#7E8770;">Step One</div>
    <h2 style="margin:8px 0 0 0;font-size:19px;line-height:25px;font-weight:600;color:#1D2515;">Your Owner Portal</h2>
    <p style="margin:10px 0 0 0;font-size:15px;line-height:23px;color:#515944;">
      Everything about your build in one place: your milestones and dates, every
      document and permit, your payment schedule, and anything you raise with us.
    </p>
  </td></tr>

  <tr><td style="padding:18px 32px 0 32px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#EDF2E3;border:1px solid #D6E0C2;border-radius:12px;">
      <tr><td style="padding:18px 20px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#7E8770;">Sign in</div>
        <div style="margin-top:10px;font-size:14px;line-height:22px;color:#1D2515;">
          <span style="color:#7E8770;display:inline-block;width:76px;">Address</span>
          <a href="${PORTAL_URL}" style="color:#37521E;font-weight:600;text-decoration:underline;">${PORTAL_URL.replace("https://", "")}</a><br />
          <span style="color:#7E8770;display:inline-block;width:76px;">Email</span>
          <strong style="font-weight:600;">${esc(input.loginEmail)}</strong><br />
          <span style="color:#7E8770;display:inline-block;width:76px;">Password</span>
          <strong style="font-weight:600;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${esc(input.loginPassword)}</strong>
        </div>
        <div style="margin-top:12px;font-size:13px;line-height:19px;color:#515944;">
          Please change your password after signing in for the first time, under
          <strong style="color:#1D2515;font-weight:600;">Account Settings</strong>.
        </div>
      </td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:20px 32px 0 32px;">
    <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#7E8770;padding-bottom:12px;">Worth doing first</div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${steps}</table>
  </td></tr>

  <tr><td style="padding:14px 32px 0 32px;">
    <div style="height:1px;background:#E2E6DA;"></div>
  </td></tr>

  <!-- 2. Kickoff -->
  <tr><td style="padding:24px 32px 0 32px;">
    <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#7E8770;">Step Two</div>
    <h2 style="margin:8px 0 0 0;font-size:19px;line-height:25px;font-weight:600;color:#1D2515;">Your design kickoff</h2>
    <p style="margin:10px 0 0 0;font-size:15px;line-height:23px;color:#515944;">
      This is where we turn your scope into drawings. Allow ${KICKOFF_DURATION}.
      Reply to this email with whichever of these suits you.
    </p>
  </td></tr>

  <tr><td style="padding:16px 32px 0 32px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${slots}</table>
    <p style="margin:8px 0 0 0;font-size:13px;line-height:19px;color:#7E8770;">
      If none of them work, say so and we will find another time.
    </p>
  </td></tr>

  <tr><td style="padding:22px 32px 0 32px;">
    <div style="height:1px;background:#E2E6DA;"></div>
  </td></tr>

  <!-- Coordinator -->
  <tr><td style="padding:22px 32px 28px 32px;">
    <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#7E8770;">Your coordinator</div>
    <div style="margin-top:8px;font-size:15px;line-height:23px;color:#1D2515;">
      <strong style="font-weight:600;">${esc(input.coordinatorName)}</strong> is your point of contact from here.<br />
      <a href="mailto:${esc(input.coordinatorEmail)}" style="color:#37521E;font-weight:600;text-decoration:underline;">${esc(input.coordinatorEmail)}</a>
    </div>
    <p style="margin:10px 0 0 0;font-size:13px;line-height:19px;color:#7E8770;">
      Replying to this email reaches them directly.
    </p>
  </td></tr>

  <tr><td style="padding:20px 32px;background:#EDF2E3;border-top:1px solid #E2E6DA;">
    <div style="font-size:12px;line-height:18px;color:#7E8770;">
      ${esc(SENDER.name)} · <a href="${PORTAL_URL}" style="color:#7E8770;text-decoration:underline;">${PORTAL_URL.replace("https://", "")}</a><br />
      You are receiving this because you signed an ADU contract with ApexHomes.
    </div>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

export function renderInvite(input: InviteInput) {
  return {
    subject: input.subject,
    from: `${SENDER.name} <${SENDER.email}>`,
    replyTo: input.coordinatorEmail,
    to: input.loginEmail,
    html: renderHtml(input),
    text: renderText(input),
  };
}
