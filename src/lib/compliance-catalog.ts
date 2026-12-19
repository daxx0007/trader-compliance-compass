export type ChecklistGroup = "must-do" | "do-later" | "benefits";

export interface BusinessProfile {
  businessName: string;
  entityType: string;
  sector: string;
  activity: string;
  workerCount: number;
  turnover: string;
  businessStage: string;
  state: string;
  district: string;
  exports: boolean;
  destinations: string;
}

export interface ChecklistItem {
  id: string;
  group: ChecklistGroup;
  title: string;
  summary: string;
  detail: string;
  documents: string[];
  nextStep: string;
  badge: string;
  badgeTone: "start" | "verify" | "benefit";
  showWhen: (profile: BusinessProfile) => boolean;
}

export const DEFAULT_PROFILE: BusinessProfile = {
  businessName: "",
  entityType: "Proprietorship",
  sector: "Apparel",
  activity: "Garment manufacturing",
  workerCount: 0,
  turnover: "",
  businessStage: "Planning",
  state: "West Bengal",
  district: "",
  exports: false,
  destinations: "",
};

const nationalStarterCatalog: ChecklistItem[] = [
  {
    id: "business-proof",
    group: "must-do",
    title: "Gather your business proof pack",
    summary: "Keep the core identity, business and address papers together.",
    detail: "This is a preparation bundle, not a registration. The exact papers depend on how your business is set up.",
    documents: [
      "Owner or authorised signatory photo ID and PAN",
      "Business constitution proof (registration certificate, deed or equivalent)",
      "Business address proof and premises proof, if available",
      "Business bank account proof or cancelled cheque",
    ],
    nextStep: "Collect clear digital copies and note any documents that still need updating.",
    badge: "START HERE",
    badgeTone: "start",
    showWhen: () => true,
  },
  {
    id: "iec",
    group: "must-do",
    title: "Import Export Code (IEC) check",
    summary: "If you plan to export, confirm whether an IEC applies to your goods and activity.",
    detail: "An IEC is commonly part of goods-export preparation. Exemptions and current application steps can vary, so verify your case with the official authority.",
    documents: [
      "Business PAN",
      "Business address details",
      "Bank account details or proof",
      "Business constitution details",
    ],
    nextStep: "Check the latest IEC guidance before starting an application. Fees and exact evidence: Verify.",
    badge: "VERIFY",
    badgeTone: "verify",
    showWhen: () => true,
  },
  {
    id: "gst-review",
    group: "do-later",
    title: "Review GST registration applicability",
    summary: "Turnover, sales and business activity can affect whether registration applies.",
    detail: "Do not rely on a single turnover figure: thresholds, exceptions and state or activity rules can change the answer.",
    documents: [
      "PAN and business constitution proof",
      "Business address proof",
      "Bank account proof",
      "Recent turnover and sales details",
    ],
    nextStep: "Confirm the current rules for your business with the GST portal or a qualified adviser. Thresholds: Verify.",
    badge: "VERIFY",
    badgeTone: "verify",
    showWhen: () => true,
  },
  {
    id: "local-permissions",
    group: "do-later",
    title: "Check local premises permissions",
    summary: "Ask which local permissions apply to your business address and activity.",
    detail: "Local requirements depend on the premises, activity and local authority. This checklist does not assume a particular licence is mandatory.",
    documents: [
      "Business address proof",
      "Rent, lease or ownership proof for the premises",
      "Short description of your activity",
    ],
    nextStep: "Contact the local authority responsible for your business premises and verify the current list.",
    badge: "VERIFY",
    badgeTone: "verify",
    showWhen: () => true,
  },
  {
    id: "worker-review",
    group: "do-later",
    title: "Review worker-related registrations",
    summary: "If you employ workers, check which labour registrations and records apply.",
    detail: "Applicability may depend on worker count, establishment type and other current rules. No threshold is assumed here.",
    documents: [
      "Current worker count and worker categories",
      "Business constitution and premises details",
      "Basic attendance and wage records, if already available",
    ],
    nextStep: "Verify applicable rules and thresholds before registering or filing. Thresholds: Verify.",
    badge: "VERIFY",
    badgeTone: "verify",
    showWhen: (profile) => profile.workerCount > 0,
  },
  {
    id: "udyam",
    group: "benefits",
    title: "Explore Udyam registration",
    summary: "Review whether MSME recognition fits your business and could unlock useful benefits.",
    detail: "This is an opportunity to explore, not a required step for every business. Confirm current eligibility and the application process from the official source.",
    documents: [
      "Business PAN and constitution details",
      "Aadhaar details for the appropriate proprietor or authorised person",
      "Business and bank details",
    ],
    nextStep: "Check current eligibility and official registration guidance. Fees and benefits: Verify.",
    badge: "POTENTIAL BENEFIT",
    badgeTone: "benefit",
    showWhen: () => true,
  },
  {
    id: "export-support",
    group: "benefits",
    title: "Explore export support and trade benefits",
    summary: "Look for current support that matches your products and destination markets.",
    detail: "Benefits and trade-agreement rules vary by product, destination and date. No country-specific agreement or saving is assumed in this starter version.",
    documents: [
      "Product description and classification, to be verified",
      "Target export destinations",
      "Origin and shipment records, when available",
    ],
    nextStep: "Verify current schemes and destination-specific requirements before quoting benefits.",
    badge: "POTENTIAL BENEFIT",
    badgeTone: "benefit",
    showWhen: (profile) => profile.exports,
  },
];

// Add state-and-sector notes here as the catalogue expands; no regional threshold is inferred.
const scopeNotesByStateAndSector: Record<string, Record<string, string>> = {
  "west bengal": {
    apparel: "For West Bengal apparel businesses, verify local permissions with the authority for your specific premises.",
  },
};

export function getChecklistItems(profile: BusinessProfile): ChecklistItem[] {
  const stateKey = profile.state.trim().toLocaleLowerCase();
  const sectorKey = profile.sector.trim().toLocaleLowerCase();
  const regionalNote = scopeNotesByStateAndSector[stateKey]?.[sectorKey];

  return nationalStarterCatalog
    .filter((item) => item.showWhen(profile))
    .map((item) => {
      if (item.id === "iec" && !profile.exports) {
        return { ...item, group: "do-later" as const, summary: "Move this up if you decide to export; verify whether an IEC applies to your goods." };
      }
      if (item.id === "local-permissions" && regionalNote) {
        return { ...item, detail: regionalNote };
      }
      return item;
    });
}