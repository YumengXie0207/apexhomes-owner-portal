/**
 * The operations team's Milestone Achieved emails, one per contract milestone.
 *
 * Bodies are the team's own staged templates, kept close to verbatim — they
 * carry wording that has already survived real clients, and rewriting them
 * here would quietly replace the company's voice with mine. Two changes only:
 * a "Hi" that was typed as "i" in Milestone 5, and the trailing duplicate
 * sign-off in Milestone 1.
 *
 * Subjects are not in the source document. These are derived from the
 * milestone names so the subject line and the portal say the same thing, and
 * they are the one part here that nobody has approved yet.
 *
 * Square brackets mark the team's own conditional passages — rainy season,
 * whether material selections are confirmed. They are left in the draft for
 * staff to resolve before sending, because only the person sending knows.
 */

/** A blank the sender must fill before the email can go out. */
export interface EmailBlank {
  token: string;
  label: string;
  /** What good input looks like, shown under the field. */
  hint?: string;
  multiline?: boolean;
}

export interface MilestoneEmail {
  order: number;
  subject: string;
  body: string;
  /** Blanks that project data cannot fill. */
  blanks: EmailBlank[];
}

const OPTIONS: EmailBlank[] = [
  { token: "option_1", label: "Time option 1", hint: "e.g. Tue Sep 2, 10:00am" },
  { token: "option_2", label: "Time option 2" },
  { token: "option_3", label: "Time option 3" },
];

const INSPECTION: EmailBlank = {
  token: "inspection_record",
  label: "Inspection record",
  hint: "Paste the record, or name the file you attached to this milestone.",
  multiline: true,
};

export const MILESTONE_EMAILS: MilestoneEmail[] = [
  {
    order: 1,
    subject: "Welcome aboard — your {{project_type}} at {{project_address}}",
    blanks: [],
    body: `Hi {{client_first_name}},

Good day! Thank you so much for signing your contract with Apex Homes. We're excited to officially begin your {{project_type}} project at {{project_address}}, and we're grateful for the opportunity to work with you.

You should have received a copy of your signed contract via DocuSign. If you can't find it, just let me know and I'll be happy to send it to you.

As we prepare for the upcoming property survey, could you please send over a copy of the title report for your property? Having the title report on hand will be super helpful for our survey team as they gather all the necessary details for your project.

Thank you again, {{client_first_name}}. We're looking forward to getting started!`,
  },
  {
    order: 2,
    subject: "Design confirmed — next steps for your {{project_type}}",
    blanks: [],
    body: `Hi {{client_first_name}},

Good afternoon! Thank you very much for signing the Design Confirmation Letter. We've received the signed document, and we truly appreciate your time and support in finalizing the design with us.

This completes Milestone 2: Design Confirmation Letter Issuance. Our Billing Team will send you the invoice for this milestone shortly.

Next Step: Design Package Preparation
Our design team will now prepare the complete design package for your {{project_type}}, including:
Architectural drawings
Structural and truss engineering
Title 24 energy documentation
Solar engineering
Permit application documents

This phase typically takes about 4-5 weeks. During this time, we'll also send you the City permit application forms via DocuSign for your signature, and we'll continue working with you to finalize your material selections.

Please note that the design is now confirmed. Changes to the layout from this point may require additional design time, revision fees, and could affect the schedule, so please let us know right away if anything comes up.

We'll keep you updated on our progress along the way. Please feel free to reach out anytime if you have any questions.

Thank you, {{client_first_name}}! Have a great day!`,
  },
  {
    order: 3,
    subject: "Permit application submitted to {{city}}",
    blanks: [],
    body: `Hi {{client_first_name}},

Good day! I hope you're doing well.

Great news! Our designer has completed the full design package, and we have officially submitted your building permit application to {{city}}. This marks the completion of the design phase and Milestone 3: Submission of Building Permit Application. Thank you very much for your time and patience throughout the design stage.

What to expect during City review:
Review time: The City's first round of review comments typically takes about 21 business days. Full approval often takes longer, depending on the number of review rounds and any additional requirements from the City's departments. We'll respond to every comment as quickly and completely as possible.
City fees: The City will issue invoices during the review for plan check fees, impact fees and other applicable fees. These are paid directly to the City. We'll forward each invoice to you as soon as we receive it and help you through the payment.

We'll share all permitting updates in this email thread so everything stays in one place. Please feel free to reach out anytime if you have any questions.

Thank you again, and we look forward to keeping you updated!`,
  },
  {
    order: 4,
    subject: "Your building permit is approved",
    blanks: [
      {
        token: "city_invoice_number",
        label: "City invoice number",
        hint: "From the City's final permit fee invoice.",
      },
      { token: "city_invoice_amount", label: "City invoice amount" },
      {
        token: "city_payment_instructions",
        label: "How to pay the City",
        hint: "The City's own instructions. Apex bank details never go in an email.",
        multiline: true,
      },
    ],
    body: `Hi {{client_first_name}},

Good day! We're excited to share that your building permit application has been approved by {{city}} and is now ready for permit issuance. Congratulations!

This completes Milestone 4: City Official Building Permit Approved. Our Billing Team will send you the invoice for this milestone shortly.

Here are the next steps:
Final Building Permit Fees
The City has issued the final building permit fee invoice for your {{project_type}}. Please find it attached for your reference.
Invoice Number: {{city_invoice_number}}
Total Amount Due: {{city_invoice_amount}}
How to pay: {{city_payment_instructions}}
The City issues the permit only after these fees are paid, so this is the step that moves your project forward. Once payment is complete, please reply to this email with your confirmation so we can coordinate with the City right away.

Utility and Material Preparations
In the meantime, I'd also like to coordinate with you over the next few weeks regarding the utility application and material selections. I'll be sending separate emails with more details for each item.

Thank you very much! We're excited to move toward the construction phase and bring your {{project_type}} to life. Please don't hesitate to reach out if you have any questions.`,
  },
  {
    order: 5,
    subject: "Permit issued — let's schedule your pre-construction meeting",
    blanks: OPTIONS,
    body: `Hi {{client_first_name}},

Good day! We're happy to share that your {{project_type}} building permit has officially been issued. Congratulations!

Here are the next steps as we prepare for construction:

On-Site Pre-Construction Kickoff Meeting
We'd like to schedule an on-site meeting at {{project_address}} with our construction and project teams. We'll review the construction setup, site requirements and project guidelines, and confirm the site is ready for groundbreaking. It's also a great chance to ask our construction team any questions.
Would any of these times work for you?
{{option_1}}
{{option_2}}
{{option_3}}

Construction Preparation and Timeline
Our team needs about 2-3 weeks to prepare the necessary documents, coordinate across departments and plan the project start. Once we agree on a start date with you, we'll send you the construction timeline.
[Rainy season, Nov-Mar: Please note that we're entering the rainy season, which can affect early site work such as excavation and foundations. We can talk through the best start date at the kickoff.]

PG&E Coordination
Our utility team will begin preparing the PG&E application and will reach out if we need any information from you.

Material Selections
[If confirmed: Thank you for confirming your material selections. We'll proceed with construction based on these selections.]
[If still open: We'll also follow up on any remaining material selections so they're confirmed before construction starts.]

We're excited to move into the construction phase with you! Please feel free to reach out if you have any questions.`,
  },
  {
    order: 6,
    subject: "Framing inspection passed",
    blanks: [INSPECTION],
    body: `Hi {{client_first_name}},

Good day! I hope you're doing well.

Another milestone completed! Your {{project_type}} has successfully passed the framing inspection, thanks to our construction team's hard work. This marks the completion of Milestone 6: Building Inspection - Framing Approved.

Please see the inspection record [and site photos] below for your reference.
{{inspection_record}}

Next Phase: MEP Rough-In
Our team will now move on to the mechanical, electrical and plumbing rough-in work. We'll keep you posted on progress and upcoming inspections.

Our Billing Team will send you the invoice for this milestone in the coming days.

Thank you, and congratulations on reaching another milestone!`,
  },
  {
    order: 7,
    subject: "MEP rough-in inspection passed",
    blanks: [INSPECTION],
    body: `Hi {{client_first_name}},

Good day! Great news: the MEP (mechanical, electrical and plumbing) rough-in inspection has been successfully completed and passed, thanks to our construction team's efforts. This brings us to Milestone 7: Building Inspection - MEP Approved.

Please see the inspection record [and site photos] below for your reference.
{{inspection_record}}

Next Phase: Insulation and Interior Finishing
Our team will now move on to insulation, drywall and the interior finishing work. We'll keep you updated on progress and upcoming inspections.

Our Billing Team will send you the invoice for this milestone in the coming days.

Thank you, and congratulations on reaching another important milestone!`,
  },
  {
    order: 8,
    subject: "Interior finishing is substantially complete",
    blanks: [
      {
        token: "site_photos",
        label: "Site photos",
        hint: "Name the photos you attached to this milestone, or paste links.",
        multiline: true,
      },
    ],
    body: `Hi {{client_first_name}},

Good day! We're happy to share that we've completed another milestone: Milestone 8: Interior Finishing Substantially Complete. Thank you to our construction team for their efforts!

The main interior finish work is now in place, including drywall, flooring, painting, cabinetry, interior doors, and lighting and plumbing fixtures. Please see the site photos [and inspection record] below for your reference.
{{site_photos}}

Next Steps: Final Inspection
Our team will now complete the remaining items and prepare your {{project_type}} for the City's final building inspection. We'll let you know as soon as the inspection is scheduled.
[If PG&E is pending: We're also continuing to coordinate with PG&E on your electrical service and will keep you updated on their schedule.]

Our Billing Team will send you the invoice for this milestone in the coming days.

Thank you so much, {{client_first_name}}! We're getting close to the finish line.`,
  },
  {
    order: 9,
    subject: "Your {{project_type}} is complete",
    blanks: OPTIONS.slice(0, 2),
    body: `Hi {{client_first_name}},

Good day! We're happy to share that your {{project_type}} has officially passed the final building inspection. Congratulations on reaching this important milestone, and on the completion of your project!

This completes Milestone 9: All Building Inspections Approved. We'll share the signed inspection record with you for your records.

Final Walkthrough and Key Handover
We'd love to walk through your new {{project_type}} with you, go over any final items together, and hand over your keys. Please let us know your availability, and we'll find a time that works for you and our team.
{{option_1}}
{{option_2}}

During the walkthrough, we'll have a chance to review your new {{project_type}} together and answer any questions you may have. Please also know that your project is covered by our warranty, so if you notice anything that needs attention after the handover, our team will be happy to assist in accordance with the 1-year warranty coverage.

Thank you so much, {{client_first_name}}, for your trust and patience throughout this project. We genuinely appreciate having the opportunity to work with you and look forward to handing over your new {{project_type}}!`,
  },
];

export const emailForMilestone = (order: number) =>
  MILESTONE_EMAILS.find((e) => e.order === order);

/** Values the project already knows. Everything else is a blank. */
export interface EmailContext {
  client_first_name: string;
  project_type: string;
  project_address: string;
  city: string;
}

export function fillEmail(
  template: string,
  context: EmailContext,
  blanks: Record<string, string> = {},
): string {
  const values: Record<string, string> = { ...context, ...blanks };
  return template.replace(/\{\{(\w+)\}\}/g, (match, token: string) => {
    const value = values[token];
    // An unfilled blank stays visible as its own token rather than becoming an
    // empty gap — a half-filled draft should look obviously unfinished.
    return value && value.trim() ? value : match;
  });
}

/** Tokens still unresolved in a filled draft. */
export const remainingTokens = (filled: string): string[] => [
  ...new Set([...filled.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1])),
];
