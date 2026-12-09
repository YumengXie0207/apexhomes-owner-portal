/**
 * The portal welcome email.
 *
 * Sent once per project, by hand, by the coordinator — after site verification
 * clears and before conceptual design starts. It does two jobs, named in that
 * order because booking the call is the one with a deadline:
 *
 *   1. Book the conceptual design call
 *   2. Hand over the portal
 *
 * Markup follows the house email shell: 600px, Literata over Georgia, the
 * #FFF8EC / #FAF9F5 / #EEF2E9 palette, MSO conditionals, and the standard
 * header and footer.
 *
 * The prose is preset and identical for every client. Everything the
 * coordinator types is passed in — see `InviteInput`.
 */

/** Verified sending domain. See docs/portal-invite-email.md. */
export const SENDER = {
  name: "Apex Homes Project Team",
  email: "project@apexhomes.us",
} as const;

export const PORTAL_URL = "https://apexhomes-owner-portal.vercel.app";
export const SITE_URL = "https://www.apex-homes.us";
export const UTM = "utm_source=portal&utm_medium=email&utm_campaign=portal_welcome";

/** How long the design call runs, stated so clients can plan around it. */
export const CALL_DURATION = "about 90 minutes";

/**
 * How long the setup link stays good for.
 *
 * Lives here rather than in the store because the email quotes it, and a
 * number the client reads must be the number the server enforces.
 */
export const SETUP_LINK_HOURS = 24;

export const MIN_SLOTS = 3;
export const MAX_SLOTS = 5;

/**
 * Subject line. Preset, not typed — it has to carry both jobs of the email in
 * one line, every time, and that is not something worth re-deciding per send.
 * The address leads because it is what tells a client which project this is.
 */
export function subjectFor(address: string): string {
  return `${address}: your portal, and booking your design call`;
}

/**
 * What each area of the portal is for.
 *
 * Written as an orientation, not a to-do list: at this point in a build most of
 * these are empty, and telling a client to go and look at nothing wastes the
 * goodwill of a first email.
 *
 * These four are self-explanatory and get one line each. Tickets does not —
 * it is the one habit this email has to establish, so it is pulled out of the
 * list entirely and given its own block below.
 */
export const PORTAL_AREAS: { name: string; body: string }[] = [
  {
    name: "Overview",
    body: "Where your build stands at a glance, and what is happening next.",
  },
  {
    name: "Milestones",
    body: "Every phase from design through to handoff, with dates as they are set.",
  },
  {
    name: "Documents",
    body: "Your signed contract today; drawings, permits and reports as they are issued.",
  },
  {
    name: "Billing",
    body: "Your draw schedule, and every invoice and receipt as it is raised.",
  },
];

export interface InviteInput {
  clientName: string;
  address: string;
  /** The client's portal sign-in address. */
  loginEmail: string;
  /** Single-use link to choose a password. Nothing usable outlives it. */
  setupUrl: string;
  coordinatorName: string;
  coordinatorEmail: string;
  /** Three to five proposed call times, as the coordinator wrote them. */
  slots: string[];
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const SERIF = "'Literata',Georgia,serif";

/* ---------------------------------------------------------------- plain text */

export function renderText(input: InviteInput): string {
  const slots = input.slots
    .filter((s) => s.trim())
    .map((s) => `  - ${s.trim()}`)
    .join("\n");

  const areas = PORTAL_AREAS.map((a) => `  ${a.name} — ${a.body}`).join("\n");

  return `Hi ${input.clientName},

Good news: site verification for ${input.address} is complete, and we are ready
to move on to conceptual design.

This email does two things — it books your design call, and it gives you
access to your Apex Homes portal.


1. BOOK YOUR CONCEPTUAL DESIGN CALL

This is your chance to meet the design team and walk through your whole
project scope - what you want, what the site will allow, and what we are
going to draw. Everything after this follows from it, so it is the one thing
holding the schedule up. Allow ${CALL_DURATION}.

REPLY TO THIS EMAIL with whichever of these suits you:

${slots}

If none of them work, reply and say so — we will find another time.


2. YOUR APEX HOMES PORTAL

Everything about your build in one place.

What you will find inside - it is early, so some of these fill up as we go:

${areas}

TICKETS - THIS IS HOW YOU REACH US

Anything you need from us during the build goes here: a question about the
schedule, something that does not look right on site, an invoice you do not
recognise, a document you cannot find, or a change you are thinking about.

You pick a category and tell us what is happening. It gets a number, a named
owner and a status you can follow - and ${input.coordinatorName} replies to
your own email inbox within 24-36 hours, so you are never sitting in the
portal waiting for an answer.

Why not just email? An email sits with one person and stops when that person
is away. A ticket is assigned and tracked, so nothing quietly goes missing -
and you can see where it stands without having to ask.

YOUR SIGN-IN

Choose your password here - the link works for ${SETUP_LINK_HOURS} hours:

${input.setupUrl}

  Portal   ${PORTAL_URL}
  Email    ${input.loginEmail}

If the link has expired by the time you get to it, just reply and we will
send another.


YOUR COORDINATOR

${input.coordinatorName} is your point of contact from here.
${input.coordinatorEmail}

Replying to this email reaches them directly.

— ${SENDER.name}


(c) 2026 Apex Homes. All rights reserved.
A subsidiary of AlphaX RE Capital - Bay Area, California
${SITE_URL}
`;
}

/* --------------------------------------------------------------------- html */

function sectionHeading(step: string, title: string): string {
  return `
  <tr><td class="mobile-pad" style="padding:0 40px 0 40px;">
    <p style="margin:0; font-family:${SERIF}; font-size:12px; letter-spacing:2px; text-transform:uppercase; color:#6C8B3D;">${step}</p>
    <h2 style="margin:6px 0 0 0; font-family:${SERIF}; font-size:21px; line-height:1.35; font-weight:600; color:#000000;">${title}</h2>
  </td></tr>`;
}

function divider(): string {
  return `
  <tr><td class="mobile-pad" style="padding:28px 40px 0 40px;">
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"><tbody><tr>
      <td style="border-top:1px solid #E3E0D8; font-size:0; line-height:0;">&nbsp;</td>
    </tr></tbody></table>
  </td></tr>`;
}

export function renderHtml(input: InviteInput): string {
  const subject = subjectFor(input.address);

  const slots = input.slots
    .filter((s) => s.trim())
    .map(
      (s) => `
            <tr><td style="padding:0 0 10px 0;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"><tbody><tr>
                <td width="10" valign="top" style="padding:7px 0 0 0;">
                  <div style="width:6px; height:6px; border-radius:3px; background-color:#6C8B3D; font-size:0; line-height:0;">&nbsp;</div>
                </td>
                <td style="padding:0 0 0 14px; font-family:${SERIF}; font-size:16px; line-height:1.5; color:#000000;">${esc(s.trim())}</td>
              </tr></tbody></table>
            </td></tr>`,
    )
    .join("");

  const areas = PORTAL_AREAS.map(
    (a) => `
            <tr><td style="padding:0 0 12px 0; font-family:${SERIF}; font-size:15px; line-height:1.5; color:#444444;">
              <span style="color:#000000; font-weight:600;">${esc(a.name)}</span><br />${esc(a.body)}
            </td></tr>`,
  ).join("");

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="format-detection" content="telephone=no">
<title>${esc(subject)}</title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<![endif]-->
<style>
  body { margin:0; padding:0; background-color:#FFF8EC; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table { border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; }
  img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; }
  a { text-decoration:none; }
  @media screen and (max-width:620px) {
    .email-container { width:100% !important; }
    .mobile-pad { padding-left:20px !important; padding-right:20px !important; }
    .hero-title { font-size:24px !important; line-height:1.3 !important; }
    .footer-link { display:block !important; padding:4px 0 !important; }
    .cred-label { display:block !important; width:auto !important; padding-bottom:2px !important; }
    .cred-value { display:block !important; width:auto !important; padding-bottom:12px !important; }
  }
</style>
</head>
<body style="margin:0; padding:0; background-color:#FFF8EC;">

<!-- Preheader (hidden) -->
<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:#FFF8EC;">
  Site verification is done. Pick a time for your design call, and set up your portal sign-in.
  &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
</div>

<center style="width:100%; background-color:#FFF8EC;">
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FFF8EC;">
<tbody><tr><td align="center" style="padding:0;">

<!--[if mso]><table role="presentation" border="0" cellpadding="0" cellspacing="0" width="600"><tr><td><![endif]-->
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="600" class="email-container" style="width:600px; max-width:600px; background-color:#FAF9F5;">
<tbody>

<!-- ===== HEADER ===== -->
<tr>
  <td align="center" style="background-color:#EEF2E9; padding:18px 40px;">
    <a href="${SITE_URL}/?${UTM}&amp;utm_content=header_logo" target="_blank" style="text-decoration:none;">
      <img alt="Apex Homes" src="${SITE_URL}/wp-content/uploads/2026/06/Apex_Homes_logo_transparent_highres.png" width="110" style="display:block; border:0; width:110px; height:auto; margin:0 auto;">
    </a>
  </td>
</tr>

<!-- ===== OPENING ===== -->
<tr>
  <td class="mobile-pad" style="padding:32px 40px 0 40px;">
    <h1 class="hero-title" style="margin:0; font-family:${SERIF}; font-size:28px; line-height:1.3; font-weight:600; color:#000000;">Hi ${esc(input.clientName)},</h1>
    <p style="margin:16px 0 0 0; font-family:${SERIF}; font-size:16px; line-height:1.65; color:#000000;">
      Good news: site verification for <strong>${esc(input.address)}</strong> is
      complete, and we are ready to move on to conceptual design.
    </p>
    <p style="margin:12px 0 0 0; font-family:${SERIF}; font-size:16px; line-height:1.65; color:#000000;">
      This email does two things — it <strong>books your design call</strong>, and
      it gives you <strong>access to your Apex Homes portal</strong>.
    </p>
  </td>
</tr>
${divider()}

<!-- ===== 1. BOOK THE CALL ===== -->
${sectionHeading("Step One", "Book your conceptual design call")}
<tr>
  <td class="mobile-pad" style="padding:10px 40px 0 40px;">
    <p style="margin:0; font-family:${SERIF}; font-size:16px; line-height:1.65; color:#000000;">
      This is your chance to <strong>meet the design team and walk through
      your whole project scope</strong> — what you want, what the site will
      allow, and what we are going to draw. Everything after this follows from
      it, so it is the one thing holding the schedule up. Allow
      ${CALL_DURATION}.
    </p>
  </td>
</tr>
<tr>
  <td class="mobile-pad" style="padding:18px 40px 0 40px;">
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#EEF2E9; border:1px solid #D6E0C2;">
      <tbody><tr><td style="padding:20px 22px;">
        <p style="margin:0 0 14px 0; font-family:${SERIF}; font-size:16px; line-height:1.5; color:#000000;">
          <strong>Reply to this email</strong> with whichever of these suits you:
        </p>
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"><tbody>${slots}</tbody></table>
        <p style="margin:6px 0 0 0; font-family:${SERIF}; font-size:14px; line-height:1.5; color:#666666;">
          If none of them work, reply and say so — we will find another time.
        </p>
      </td></tr></tbody>
    </table>
  </td>
</tr>
${divider()}

<!-- ===== 2. THE PORTAL ===== -->
${sectionHeading("Step Two", "Your Apex Homes portal")}
<tr>
  <td class="mobile-pad" style="padding:10px 40px 0 40px;">
    <p style="margin:0; font-family:${SERIF}; font-size:16px; line-height:1.65; color:#000000;">
      Everything about your build in one place — your schedule, your documents,
      your billing, and anything you need to raise with us.
    </p>
  </td>
</tr>

<!--
  What is inside comes BEFORE how to get in. The reason to open the portal is
  more persuasive than the mechanics of signing in, and the sign-in block reads
  better as the last thing in the section — the step you take once you know why.
-->
<tr>
  <td class="mobile-pad" style="padding:22px 40px 0 40px;">
    <p style="margin:0; font-family:${SERIF}; font-size:16px; line-height:1.65; color:#000000;">
      <strong>What you will find inside.</strong> It is early days, so several of
      these fill up as we go.
    </p>
  </td>
</tr>

<!-- Small by design: it is a glimpse, not the explanation. -->
<tr>
  <td class="mobile-pad" align="center" style="padding:16px 40px 0 40px;">
    <img src="${PORTAL_URL}/email/portal-overview.png" width="360" alt="The portal, showing the build address, contract dates, progress, and the navigation down the left" style="display:block; width:100%; max-width:360px; height:auto; border:1px solid #E3E0D8;">
  </td>
</tr>

<tr>
  <td class="mobile-pad" style="padding:20px 40px 0 40px;">
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"><tbody>${areas}</tbody></table>
  </td>
</tr>

<!--
  Tickets gets the same treatment as the booking block because it is the other
  thing this email has to land. Everything above is description; this is a
  habit we are asking the client to form, and it only forms if they understand
  why it is better for them than emailing one person.
-->
<tr>
  <td class="mobile-pad" style="padding:20px 40px 0 40px;">
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#EEF2E9; border:1px solid #D6E0C2;">
      <tbody><tr><td style="padding:20px 22px;">
        <p style="margin:0; font-family:${SERIF}; font-size:17px; font-weight:600; line-height:1.4; color:#000000;">
          Tickets — this is how you reach us
        </p>
        <p style="margin:12px 0 0 0; font-family:${SERIF}; font-size:15px; line-height:1.6; color:#000000;">
          Anything you need from us during the build goes here: a question about
          the schedule, something that does not look right on site, an invoice
          you do not recognise, a document you cannot find, or a change you are
          thinking about.
        </p>
        <p style="margin:12px 0 0 0; font-family:${SERIF}; font-size:15px; line-height:1.6; color:#000000;">
          You pick a category and tell us what is happening. It gets a number, a
          named owner and a status you can follow — and
          <strong>${esc(input.coordinatorName)} replies to your own email
          inbox</strong> within 24&ndash;36 hours, so you are never sitting in
          the portal waiting for an answer.
        </p>
        <p style="margin:12px 0 0 0; font-family:${SERIF}; font-size:15px; line-height:1.6; color:#444444;">
          <em>Why not just email?</em> An email sits with one person and stops
          when that person is away. A ticket is assigned and tracked, so nothing
          quietly goes missing — and you can see where it stands without having
          to ask.
        </p>
      </td></tr></tbody>
    </table>
  </td>
</tr>

<!-- Sign-in, last: the step you take once you know why. -->
<tr>
  <td class="mobile-pad" style="padding:20px 40px 0 40px;">
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FFFFFF; border:1px solid #E3E0D8;">
      <tbody><tr><td style="padding:20px 22px;">
        <p style="margin:0 0 14px 0; font-family:${SERIF}; font-size:12px; letter-spacing:2px; text-transform:uppercase; color:#666666;">Your sign-in</p>
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"><tbody>
          <tr>
            <td class="cred-label" width="150" style="padding:0 0 10px 0; font-family:${SERIF}; font-size:14px; color:#666666;">Portal</td>
            <td class="cred-value" style="padding:0 0 10px 0; font-family:${SERIF}; font-size:15px; color:#000000;">
              <a href="${PORTAL_URL}/?${UTM}&amp;utm_content=signin" target="_blank" style="color:#37521E; font-weight:600; text-decoration:underline;">${PORTAL_URL.replace("https://", "")}</a>
            </td>
          </tr>
          <tr>
            <td class="cred-label" width="150" style="padding:0; font-family:${SERIF}; font-size:14px; color:#666666;">Email</td>
            <td class="cred-value" style="padding:0; font-family:${SERIF}; font-size:15px; font-weight:600; color:#000000;">${esc(input.loginEmail)}</td>
          </tr>
        </tbody></table>

        <!--
          A link, not a password. bgcolor sits on the cell rather than the
          anchor because Outlook drops padding on an anchor but honours a
          table cell, so the button is a button everywhere.
        -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="margin-top:18px;"><tbody><tr>
          <td align="center" bgcolor="#4C6A2A" style="border-radius:6px;">
            <a href="${esc(input.setupUrl)}" target="_blank" style="display:inline-block; padding:13px 26px; border-radius:6px; font-family:${SERIF}; font-size:16px; font-weight:600; color:#FFFFFF; text-decoration:none;">Choose your password</a>
          </td>
        </tr></tbody></table>

        <p style="margin:14px 0 0 0; font-family:${SERIF}; font-size:14px; line-height:1.5; color:#666666;">
          The link works for ${SETUP_LINK_HOURS} hours. If it has expired by the
          time you get to it, reply and we will send another.
        </p>
      </td></tr></tbody>
    </table>
  </td>
</tr>
${divider()}

<!-- ===== COORDINATOR ===== -->
<tr>
  <td class="mobile-pad" style="padding:24px 40px 36px 40px;">
    <p style="margin:0; font-family:${SERIF}; font-size:12px; letter-spacing:2px; text-transform:uppercase; color:#666666;">Your coordinator</p>
    <p style="margin:10px 0 0 0; font-family:${SERIF}; font-size:16px; line-height:1.65; color:#000000;">
      <strong>${esc(input.coordinatorName)}</strong> is your point of contact from here.<br />
      <a href="mailto:${esc(input.coordinatorEmail)}" style="color:#37521E; font-weight:600; text-decoration:underline;">${esc(input.coordinatorEmail)}</a>
    </p>
    <p style="margin:10px 0 0 0; font-family:${SERIF}; font-size:14px; line-height:1.5; color:#666666;">
      Replying to this email reaches them directly.
    </p>
  </td>
</tr>

<!-- ===== FOOTER ===== -->
<tr>
  <td style="background-color:#EEF2E9; padding:28px 40px;">
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"><tbody><tr>
      <td align="center" style="padding-bottom:18px;">
        <a href="https://facebook.com/apexhomesadu" target="_blank" style="display:inline-block; padding:0 6px;"><img src="${SITE_URL}/wp-content/uploads/2026/04/facebook.png" width="24" height="24" alt="Facebook" style="display:inline-block; width:24px; height:24px;"></a>
        <a href="https://instagram.com/apexhomesadu" target="_blank" style="display:inline-block; padding:0 6px;"><img src="${SITE_URL}/wp-content/uploads/2026/04/instagram.png" width="24" height="24" alt="Instagram" style="display:inline-block; width:24px; height:24px;"></a>
        <a href="https://linkedin.com/company/apex-homes-us/" target="_blank" style="display:inline-block; padding:0 6px;"><img src="${SITE_URL}/wp-content/uploads/2026/04/linkedin.png" width="24" height="24" alt="LinkedIn" style="display:inline-block; width:24px; height:24px;"></a>
        <a href="https://youtube.com/@apexhomesadu" target="_blank" style="display:inline-block; padding:0 6px;"><img src="${SITE_URL}/wp-content/uploads/2026/04/youtube.png" width="24" height="24" alt="YouTube" style="display:inline-block; width:24px; height:24px;"></a>
      </td>
    </tr></tbody></table>
    <p style="margin:0 0 6px 0; text-align:center; font-family:${SERIF}; font-size:16px; color:#000000;">&copy; 2026 Apex Homes. All rights reserved.</p>
    <p style="margin:0 0 16px 0; text-align:center; font-family:${SERIF}; font-size:14px; color:#666666;">A subsidiary of AlphaX RE Capital &middot; Bay Area, California</p>
    <!--
      The house shell carries {{Unsubscribe}} and {{EmailPreferenceCenter}}.
      Both are Pardot merge tags, and this email is transactional — it goes out
      from the portal, not a campaign, so those tags would reach the client
      unrendered. There is also nothing here to unsubscribe from: it is the
      credentials for an account they are already paying for.
    -->
    <p style="margin:0; text-align:center; line-height:1.8;">
      <a class="footer-link" href="${SITE_URL}/privacy-policy/" style="font-family:${SERIF}; font-size:14px; color:#666666; text-decoration:underline;">Privacy</a>
      <span style="color:#666666; padding:0 6px;">&middot;</span>
      <a class="footer-link" href="${SITE_URL}/?${UTM}&amp;utm_content=footer_website" style="font-family:${SERIF}; font-size:14px; color:#666666; text-decoration:underline;">Visit Website</a>
    </p>
    <p style="margin:14px 0 0 0; text-align:center; font-family:${SERIF}; font-size:12px; line-height:1.5; color:#999999;">
      You are receiving this because you signed an ADU contract with Apex Homes.
    </p>
  </td>
</tr>

</tbody>
</table>
<!--[if mso]></td></tr></table><![endif]-->

</td></tr></tbody>
</table>
</center>
</body>
</html>`;
}

export function renderInvite(input: InviteInput) {
  return {
    subject: subjectFor(input.address),
    from: `${SENDER.name} <${SENDER.email}>`,
    replyTo: input.coordinatorEmail,
    to: input.loginEmail,
    html: renderHtml(input),
    text: renderText(input),
  };
}
