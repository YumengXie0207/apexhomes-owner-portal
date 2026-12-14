import { DRAW_SCHEDULE } from "./billing-schedule";

/**
 * The nine milestones of the signed Apex Homes contract.
 *
 * The contract's payment table has two kinds of row inside each numbered
 * milestone: the work Apex performs ("Service Provided"), and the single event
 * that releases the draw. The releasing event closes the milestone, and it is
 * what the operations team's Milestone Achieved emails are named after — so a
 * client who reads "Milestone 6: Building Inspection, Framing Approved" finds
 * that same wording at the top of the portal.
 *
 * The portal used to carry sixteen invented construction phases instead. They
 * read plausibly and matched nothing: not the contract, not the emails, not
 * Billing. A client told "Milestone 6 complete" found Framing sitting at phase
 * eight.
 *
 * Names and percentages are taken from DRAW_SCHEDULE rather than repeated
 * here, so Milestones and Billing cannot drift apart — they are two views of
 * one table in one contract.
 */
export interface ContractTask {
  name: string;
  /** The contract's own "Service Provided" wording. */
  description: string;
}

/** Work items per milestone, in contract order. */
const WORK: ContractTask[][] = [
  [
    {
      name: "Site Verification",
      description:
        "Review of title and property records, boundary verification, and preparation of a design base map reflecting property conditions, easements, and key site features as the basis for design and permitting.",
    },
  ],
  [
    {
      name: "Conceptual Design",
      description:
        "Preparation of draft site and building plans for design direction. Major changes require mutual agreement and may incur additional charges. Includes up to two (2) rounds of revisions; additional revisions shall be billed at $200/hour.",
    },
  ],
  [
    {
      name: "Design Package Preparation",
      description:
        "Prepare the Design Package, including architectural drawing, Title-24 documentation, structural, truss and solar engineering, and permit application documents.",
    },
  ],
  [
    {
      name: "Building Permit Services",
      description:
        "Design and permit team shall finalize documentation and coordinate with the city to address comments, revisions, and required resubmissions.",
    },
  ],
  [
    {
      name: "Pre-Construction",
      description:
        "Upon official permit issuance, construction shall commence after pre-construction assessment and project readiness confirmation.",
    },
  ],
  [
    {
      name: "Foundation",
      description:
        "Rebar inspection approved by city review and foundation installation is complete.",
    },
    {
      name: "Framing",
      description:
        "Rough framing construction, as outlined in the scope, is complete.",
    },
  ],
  [
    {
      name: "MEP Rough-In",
      description:
        "Mechanical, Electrical, and Plumbing rough-in work is completed per project scope.",
    },
  ],
  [
    {
      name: "Interior Finishing",
      description:
        "Interior finishes within the Scope of Work, including drywall, flooring, painting, cabinetry, interior doors, lighting fixtures, plumbing fixtures, and other finish work, and has been substantially completed.",
    },
  ],
  [
    {
      name: "Project Completion",
      description:
        "Final building inspection has been approved by the applicable authority having jurisdiction. Last payment is not dependent on utility activation.",
    },
  ],
];

/**
 * What the milestone means for the client, in one line. The contract's own
 * wording is kept on the work items; this is the summary that sits under the
 * name in the portal.
 */
const SUMMARY: string[] = [
  "Your contract is signed and we verify the property — title, boundaries and site conditions — as the basis for design.",
  "We prepare the draft site and building plans, and you sign the Design Confirmation Letter to lock the design.",
  "We complete the full design package and submit your building permit application to the City.",
  "We work through the City's review comments until the permit is approved.",
  "The permit is issued and we confirm the site is ready for construction to begin.",
  "Foundation and framing go up, and the City inspects the framing.",
  "Mechanical, electrical and plumbing rough-in goes in, and the City inspects it.",
  "Drywall, flooring, paint, cabinetry, doors and fixtures — the interior is substantially complete.",
  "The final building inspection is approved and your project is complete.",
];

export const CONTRACT_MILESTONES = DRAW_SCHEDULE.map((row, index) => ({
  order: index + 1,
  /** The releasing event, worded as the contract and the emails word it. */
  name: row.milestone,
  description: SUMMARY[index],
  tasks: WORK[index],
  percent: row.percent,
  flatAmount: row.flatAmount,
}));

export const milestoneByOrder = (order: number) =>
  CONTRACT_MILESTONES.find((m) => m.order === order);
