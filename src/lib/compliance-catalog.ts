import kagjaatData from "@/data/kagjaat-data.json";

export type ChecklistGroup = "must-do" | "do-later" | "benefits";

export const COMPLIANCE_SECTORS = kagjaatData.options.sector;
export const COMPLIANCE_DOCUMENTS = kagjaatData.docs;
export const COMPLIANCE_METADATA = kagjaatData.meta;

export type ComplianceDocument = (typeof COMPLIANCE_DOCUMENTS)[number];

export interface ComplianceAnswers {
  state: string;
  ownership: string;
  sector: string;
  activity: string;
  workers: string;
  machines: boolean | null;
  sales: string;
  interstate: boolean;
  export: boolean;
}

export function getApplicableDocuments(answers: ComplianceAnswers): ComplianceDocument[] {
  if (
    answers.state.trim().toLocaleLowerCase() !==
    COMPLIANCE_METADATA.state.toLocaleLowerCase()
  ) {
    return [];
  }

  const resolvedAnswers: Record<string, string | boolean | null> = {
    ...answers,
    workers: answers.workers === "0" || answers.workers === "1-9" ? "0-9" : answers.workers,
  };

  return COMPLIANCE_DOCUMENTS.filter((document) => {
    const sectorMatches =
      document.sectors.includes("all") || document.sectors.includes(answers.sector);
    const conditionsMatch =
      document.when.length === 0 ||
      document.when.some((condition) =>
        Object.entries(condition).every(([key, allowedValues]) => {
          const answer = resolvedAnswers[key];
          return (
            answer !== null &&
            answer !== undefined &&
            allowedValues.some((allowedValue) => allowedValue === answer)
          );
        }),
      );

    return sectorMatches && conditionsMatch;
  });
}

export interface BusinessProfile {
  entityType: string;
  sector: string;
  activity: string;
  workerCount: number;
  turnover: string;
  interstateSales: boolean;
  machines: boolean | null;
  has: string[];
  businessStage: string;
  state: string;
  district: string;
  exports: boolean;
  imports: boolean;
  destinations: string;
}

export interface ChecklistItem {
  id: string;
  group: ChecklistGroup;
  title: string;
  summary: string;
  detail: string;
  documents: string[];
  estimatedDays: string;
  websites: { label: string; url: string }[];
  nextStep: string;
  badge: string;
  badgeTone: "start" | "verify" | "benefit";
  showWhen: (profile: BusinessProfile) => boolean;
}

export interface TradePaperwork {
  title: string;
  documents: string[];
  estimatedDays: string;
  note: string;
  websites: { label: string; url: string }[];
}

export const WEST_BENGAL_DISTRICTS = [
  { name: "Alipurduar", website: "https://alipurduar.gov.in/" },
  { name: "Bankura", website: "https://bankura.gov.in/" },
  { name: "Birbhum", website: "https://birbhum.gov.in/" },
  { name: "Cooch Behar", website: "https://coochbehar.gov.in/" },
  { name: "Dakshin Dinajpur", website: "https://ddinajpur.nic.in/" },
  { name: "Darjeeling", website: "https://darjeeling.gov.in/" },
  { name: "Hooghly", website: "https://hooghly.nic.in/" },
  { name: "Howrah", website: "https://howrah.gov.in/" },
  { name: "Jalpaiguri", website: "https://jalpaiguri.gov.in/" },
  { name: "Jhargram", website: "https://jhargram.gov.in/" },
  { name: "Kalimpong", website: "https://kalimpong.gov.in/" },
  {
    name: "Kolkata",
    website: "https://www.kmcgov.in/KMCPortal/jsp/KMCPortalHome1.jsp",
  },
  { name: "Malda", website: "https://malda.gov.in/" },
  { name: "Murshidabad", website: "https://murshidabad.gov.in/" },
  { name: "Nadia", website: "https://nadia.gov.in/" },
  { name: "North 24 Parganas", website: "https://north24parganas.gov.in/" },
  { name: "Paschim Bardhaman", website: "https://paschimbardhaman.gov.in/" },
  { name: "Paschim Medinipur", website: "https://paschimmedinipur.gov.in/" },
  { name: "Purba Bardhaman", website: "https://purbabardhaman.nic.in/" },
  { name: "Purba Medinipur", website: "https://purbamedinipur.gov.in/" },
  { name: "Purulia", website: "https://purulia.gov.in/" },
  { name: "South 24 Parganas", website: "https://s24pgs.gov.in/" },
  { name: "Uttar Dinajpur", website: "https://uttardinajpur.gov.in/" },
] as const;

export const TRADE_PAPERWORK: Record<"export" | "import", TradePaperwork> = {
  export: {
    title: "Export paperwork",
    documents: [
      "Import Export Code (IEC) from DGFT; exemptions may apply",
      "Raw-material, production and origin records to support origin claims",
      "Registration-cum-Membership Certificate (RCMC), if required for your product or benefits",
      "GST registration and Letter of Undertaking (LUT), when applicable",
      "Certificate of Origin, when required; issuing fees vary",
      "Sales invoice for the overseas buyer",
      "Packing list showing what is in each package",
      "Shipping Bill filed with Indian Customs",
      "Bill of Lading or Air Waybill from the carrier",
    ],
    estimatedDays: "Allow 1–3 working days to prepare; registrations, approvals and clearance vary",
    note: "Some items depend on your product, export benefit and destination. Confirm which documents apply before shipment.",
    websites: [
      { label: "ICEGATE customs portal", url: "https://www.icegate.gov.in/" },
      { label: "DGFT portal", url: "https://www.dgft.gov.in/CP/" },
      {
        label: "Apply for Certificate of Origin",
        url: "https://www.trade.gov.in/pages/certificate-of-origin",
      },
    ],
  },
  import: {
    title: "Import paperwork",
    documents: [
      "Import Export Code (IEC), if required",
      "Supplier's invoice",
      "Packing list showing what is in each package",
      "Certificate of Origin from supplier, if required; supplier fees vary",
      "Bill of Entry for customs",
      "Bill of Lading or Air Waybill from the carrier",
    ],
    estimatedDays: "About 1–3 working days to prepare; customs clearance varies",
    note: "Some products need an import licence or extra certificate. Check before ordering.",
    websites: [
      { label: "ICEGATE customs portal", url: "https://www.icegate.gov.in/" },
      { label: "DGFT portal", url: "https://www.dgft.gov.in/CP/" },
      { label: "DGFT market guide", url: "https://www.trade.gov.in/pages/country-guide" },
    ],
  },
};

export const DEFAULT_PROFILE: BusinessProfile = {
  entityType: "",
  sector: "",
  activity: "",
  workerCount: 0,
  turnover: "",
  interstateSales: false,
  machines: null,
  has: [],
  businessStage: "Planning",
  state: "",
  district: "",
  exports: false,
  imports: false,
  destinations: "",
};

const nationalStarterCatalog: ChecklistItem[] = [
  {
    id: "business-proof",
    group: "must-do",
    title: "Personal and business documents",
    summary: "Gather these common papers before applying.",
    detail:
      "Keep these papers ready. The exact requirements depend on your business type and application.",
    documents: [
      "Owner's photo ID and PAN",
      "Business registration paper",
      "Business address proof",
      "Business bank passbook",
    ],
    estimatedDays: "About 1–3 days to collect",
    websites: [{ label: "West Bengal government portal", url: "https://wb.gov.in/" }],
    nextStep: "Collect clear digital copies and note any documents that still need updating.",
    badge: "START HERE",
    badgeTone: "start",
    showWhen: () => true,
  },
  {
    id: "iec",
    group: "must-do",
    title: "Import Export Code (IEC)",
    summary: "For businesses that export or import goods, unless an exemption applies.",
    detail:
      "Apply online through the official DGFT portal. The portal shows the current government fee before payment. Some activities are exempt; check the current rule for your goods.",
    documents: [
      "Business PAN",
      "Bank account proof",
      "Business address and contact details",
      "Owner or authorised person's details",
    ],
    estimatedDays: "About 1–3 working days after a complete application",
    websites: [
      { label: "Apply for IEC on DGFT", url: "https://www.dgft.gov.in/CP/" },
      {
        label: "IEC requirements and help",
        url: "https://www.dgft.gov.in/CP/?opt=iec-profile-management",
      },
    ],
    nextStep: "Use the official DGFT portal. Processing can take longer if details need checking.",
    badge: "FOR EXPORT / IMPORT",
    badgeTone: "verify",
    showWhen: (profile) => (profile.exports || profile.imports) && profile.activity !== "Services",
  },
  {
    id: "gst-review",
    group: "do-later",
    title: "GST registration",
    summary: "Your sales range or sales channel may mean you need GST registration.",
    detail:
      "The exact rule depends on state, goods or services, inter-state sales and exceptions. Confirm your case on the GST portal.",
    documents: [
      "Business PAN",
      "Business registration papers",
      "Business address proof",
      "Bank account proof",
      "Owner or authorised person's photo and contact details",
    ],
    estimatedDays: "Plan for about 3–7 working days; checks can take longer",
    websites: [{ label: "GST registration portal", url: "https://www.gst.gov.in/" }],
    nextStep: "Check the latest eligibility and document list on the GST portal before applying.",
    badge: "CHECK YOUR CASE",
    badgeTone: "verify",
    showWhen: (profile) =>
      profile.interstateSales || (profile.turnover !== "" && profile.turnover !== "under-20l"),
  },
  {
    id: "local-permissions",
    group: "do-later",
    title: "Local shop or trade licence",
    summary: "Check the licence process for your municipality or Gram Panchayat.",
    detail:
      "The required papers and process vary by local authority. For West Bengal, start with the district or municipal website and confirm whether your premises are covered.",
    documents: [
      "Owner's photo ID or PAN",
      "Business address proof",
      "Business registration papers",
      "A short description of what the business does",
    ],
    estimatedDays: "About 1–4 weeks; depends on your local authority",
    websites: [
      { label: "West Bengal single-window portal", url: "https://silpasathi.wb.gov.in/" },
      { label: "West Bengal government portal", url: "https://wb.gov.in/" },
    ],
    nextStep: "Open the official city or council website and check its latest application steps.",
    badge: "CHECK YOUR CITY",
    badgeTone: "verify",
    showWhen: () => true,
  },
  {
    id: "esi",
    group: "do-later",
    title: "Employees' State Insurance (ESI) registration",
    summary: "May apply to covered workplaces with 10 or more employees.",
    detail:
      "Coverage also depends on workplace type, location and employee wages. Confirm current rules before applying.",
    documents: [
      "Business PAN and registration papers",
      "Business address and bank details",
      "Employee names, joining dates and wage details",
      "Owner or authorised signatory details",
    ],
    estimatedDays: "Plan for about 1–3 weeks; depends on the workplace and records",
    websites: [
      {
        label: "Employees' State Insurance Corporation (ESIC) employer portal",
        url: "https://www.esic.gov.in/",
      },
    ],
    nextStep: "Check whether your workplace is covered and use the official ESIC portal.",
    badge: "10+ EMPLOYEES",
    badgeTone: "verify",
    showWhen: (profile) => profile.workerCount >= 10,
  },
  {
    id: "epf",
    group: "do-later",
    title: "Employees' Provident Fund (EPF)",
    summary: "Generally applies to covered workplaces with 20 or more employees.",
    detail:
      "Applicability depends on the type of establishment and current rules. Confirm your case with EPFO.",
    documents: [
      "Business PAN and registration papers",
      "Business address and bank details",
      "Employee names, joining dates and wage details",
      "Owner or authorised signatory details",
    ],
    estimatedDays: "Plan for about 1–3 weeks; depends on the workplace and records",
    websites: [{ label: "EPFO employer portal", url: "https://www.epfindia.gov.in/" }],
    nextStep: "Check the latest establishment coverage and apply through EPFO.",
    badge: "20+ EMPLOYEES",
    badgeTone: "verify",
    showWhen: (profile) => profile.workerCount >= 20,
  },
  {
    id: "factory-check",
    group: "do-later",
    title: "Factory and workplace safety rules",
    summary: "Manufacturing sites may need factory or workplace safety approvals.",
    detail:
      "The applicable law depends on employee count, machinery, power use and your state. Confirm with the state labour department.",
    documents: [
      "Business registration and premises papers",
      "Factory address, layout and activity details",
      "Employee count and machinery or power-use details",
    ],
    estimatedDays: "Allow about 2–6 weeks; state processing times vary",
    websites: [{ label: "Ministry of Labour and Employment", url: "https://labour.gov.in/" }],
    nextStep:
      "Ask your state labour department which factory or safety approval applies before starting operations.",
    badge: "MANUFACTURING",
    badgeTone: "verify",
    showWhen: (profile) =>
      profile.workerCount >= 10 &&
      (profile.activity.toLowerCase().includes("manufacture") || profile.activity === "make"),
  },
  {
    id: "udyam",
    group: "benefits",
    title: "Register on Udyam (free)",
    summary: "Udyam registration is free on the official government portal.",
    detail:
      "MSME classification uses both investment and turnover. Sales alone do not determine the size class.",
    documents: [
      "Aadhaar and PAN details",
      "Business and bank details",
      "Investment and turnover details",
    ],
    estimatedDays: "Usually the same day when details are ready",
    websites: [{ label: "Official Udyam portal", url: "https://udyamregistration.gov.in/" }],
    nextStep:
      "Registration is free. MSME class uses both investment and turnover, not sales alone.",
    badge: "FREE REGISTRATION",
    badgeTone: "benefit",
    showWhen: () => true,
  },
  {
    id: "export-support",
    group: "benefits",
    title: "Explore export support and trade benefits",
    summary: "Look for current support that matches your products and destination markets.",
    detail:
      "Benefits and trade-agreement rules vary by product, destination and date. No country-specific agreement or saving is assumed in this starter version.",
    documents: [
      "Product description and classification, to be verified",
      "Target export destinations",
      "Origin and shipment records, when available",
    ],
    estimatedDays: "Varies by product and destination",
    websites: [{ label: "DGFT portal", url: "https://www.dgft.gov.in/CP/" }],
    nextStep:
      "Verify current schemes and destination-specific requirements before quoting benefits.",
    badge: "POTENTIAL BENEFIT",
    badgeTone: "benefit",
    showWhen: (profile) => profile.exports,
  },
];

export function getChecklistItems(profile: BusinessProfile): ChecklistItem[] {
  const isWestBengal = profile.state.trim().toLocaleLowerCase() === "west bengal";
  const district = WEST_BENGAL_DISTRICTS.find(
    (item) => item.name.toLocaleLowerCase() === profile.district.trim().toLocaleLowerCase(),
  );

  const alreadyHas: Record<string, string[]> = {
    "gst-review": ["gst"],
    "local-permissions": ["shop", "trade"],
    esi: ["esi"],
    epf: ["epf"],
    udyam: ["udyam"],
    iec: ["iec"],
  };

  return nationalStarterCatalog
    .filter((item) => item.group !== "benefits" && item.showWhen(profile))
    .filter(
      (item) => !alreadyHas[item.id]?.some((registration) => profile.has.includes(registration)),
    )
    .map((item) => {
      if (item.id === "local-permissions" && isWestBengal) {
        return {
          ...item,
          summary: district
            ? `Check the local licence process in ${district.name}.`
            : "Select your district, then check the licence process with your local authority.",
          detail: district
            ? `For ${district.name}, confirm the application and final document list with the municipality or Gram Panchayat responsible for your premises.`
            : "Requirements differ by municipality and Gram Panchayat. Confirm the application and final document list with the authority responsible for your premises.",
          websites: [
            ...item.websites,
            ...(district
              ? [{ label: `${district.name} official website`, url: district.website }]
              : []),
          ],
        };
      }
      return item;
    });
}
