export const ARN_NUMBER = "366905";
export const ARN_LABEL = `ARN Number: ${ARN_NUMBER}`;

export interface DistributorCredential {
  product: "SIF" | "AIF" | "PMS";
  /** TODO: Fill in exact certification / exam / empanelment name */
  certificationName: string;
  /** TODO: Fill in registration ID / ARN / APMI / SEBI reference number */
  registrationOrArnId: string;
  /** TODO: Fill in certificate validity (e.g. "Valid until DD MMM YYYY") */
  validity: string;
}

/**
 * TODO: Populate your verified certification details below.
 * Empty entries are intentionally hidden from the UI until filled in.
 */
export const DISTRIBUTOR_CREDENTIALS: DistributorCredential[] = [
  {
    product: "SIF",
    certificationName: "", // TODO: Add SIF certification name
    registrationOrArnId: "", // TODO: Add SIF registration / ARN number
    validity: "", // TODO: Add SIF certification validity
  },
  {
    product: "AIF",
    certificationName: "", // TODO: Add AIF certification name
    registrationOrArnId: "", // TODO: Add AIF registration / certification ID
    validity: "", // TODO: Add AIF certification validity
  },
  {
    product: "PMS",
    certificationName: "", // TODO: Add PMS certification name
    registrationOrArnId: "", // TODO: Add PMS APMI / distributor ID
    validity: "", // TODO: Add PMS certification validity
  },
];

export function getFilledDistributorCredentials(): DistributorCredential[] {
  return DISTRIBUTOR_CREDENTIALS.filter(
    (item) =>
      item.certificationName.trim().length > 0 &&
      item.registrationOrArnId.trim().length > 0
  );
}
