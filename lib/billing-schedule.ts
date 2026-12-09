/**
 * The draw schedule from the signed Apex Homes contract.
 *
 * This is the billing side of the project and nothing else. It used to be
 * derived from the milestone list — each phase carried a `drawPercent` and the
 * payments were generated from those — which quietly made one list answer two
 * questions it could not both answer well.
 *
 * Milestones track progress, and the delivery team will almost certainly want
 * them finer-grained than this. Draws track money, and the contract fixes them
 * exactly. Tying the two meant the schedule could only ever be as detailed as
 * the contract, or the contract could only ever be as detailed as the schedule.
 *
 * It also put the money on the wrong moment. The contract bills on an approval
 * event, not on the work being finished:
 *
 *     Framing                             — work, no draw
 *     Building Inspection – Framing       — 25%
 *
 * Framing finishing and the City signing off on it can be weeks apart, so a
 * draw hung on the work phase comes due before the contract says it does.
 *
 * The wording below is the contract's own, so an invoice can quote it verbatim
 * and the client can match it against the agreement they signed.
 */
export interface DrawRow {
  /** The contract's own wording for the event that releases this draw. */
  milestone: string;
  /** Percent of the contract value. The eight percentage rows sum to 100. */
  percent: number;
  /**
   * Contract execution is a fixed fee rather than a percentage, which is why
   * it sits outside the 100%. Whether the client's contract value is quoted
   * inclusive or exclusive of it is still open with operations — see
   * docs/email-program.md §6 question 1 — so it is modelled as an addition,
   * and the schedule total is contract value plus this fee.
   */
  flatAmount?: number;
}

export const DRAW_SCHEDULE: DrawRow[] = [
  { milestone: "Apex Homes Contract Execution", percent: 0, flatAmount: 1_000 },
  { milestone: "Apex Homes Design Confirmation Letter Issuance", percent: 2.5 },
  { milestone: "Submission of Building Permit Application", percent: 2.5 },
  { milestone: "City Official Building Permit Approved", percent: 5 },
  { milestone: "Construction Mobilization — Pre-Construction Ready", percent: 10 },
  { milestone: "Building Inspection — Framing Approved", percent: 25 },
  { milestone: "Building Inspection — MEP Approved", percent: 25 },
  { milestone: "Interior Finishing Substantially Complete", percent: 25 },
  { milestone: "All Building Inspections Approved", percent: 5 },
];

/** What a draw is worth on a given contract value. */
export const drawAmount = (row: DrawRow, contractValue: number): number =>
  row.flatAmount ?? Math.round((contractValue * row.percent) / 100);

/**
 * What the client pays in total: the contract value plus any fixed fees.
 * Billing reports against this rather than the contract value alone, so the
 * page reconciles with what actually gets invoiced.
 */
export const scheduleTotalFor = (contractValue: number): number =>
  contractValue +
  DRAW_SCHEDULE.reduce((sum, row) => sum + (row.flatAmount ?? 0), 0);
