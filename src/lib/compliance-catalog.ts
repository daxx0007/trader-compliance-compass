import kagjaatData from "@/data/kagjaat-data.json";
import sectorApprovalData from "@/data/sector-approval-links.json";

export type ChecklistGroup = "must-do" | "do-later" | "benefits";

export const COMPLIANCE_SECTORS = kagjaatData.options.sector;
export const COMPLIANCE_SUBSECTORS = kagjaatData.options.subsector;
export const COMPLIANCE_DOCUMENTS = kagjaatData.docs;
export const COMPLIANCE_METADATA = kagjaatData.meta;
export const SECTOR_APPROVALS = sectorApprovalData.approvals;

export type ComplianceDocument = (typeof COMPLIANCE_DOCUMENTS)[number] & {
  links?: { label: string; url: string }[];
};
export type SectorApproval = (typeof SECTOR_APPROVALS)[number];

export interface SectorApprovalContext {
  sectorSelections: ComplianceSectorSelection[];
  workers: string;
  machines: boolean | null;
  sales: string;
  interstate: boolean;
  exporting: boolean;
  has: string[];
}

const MANUFACTURING_FOOD_ACTIVITY_IDS = new Set([
  "food-grain-milling",
  "food-fruit-vegetable-processing",
  "food-dairy-processing",
  "food-meat-fish-processing",
  "food-bakery-confectionery",
  "food-beverage-production",
  "food-packaging",
]);
const MANUFACTURING_POLLUTION_ACTIVITY_IDS = new Set([
  "food-grain-milling",
  "food-fruit-vegetable-processing",
  "food-dairy-processing",
  "food-meat-fish-processing",
  "food-beverage-production",
  "textile-dyeing-printing",
  "leather-tanning",
  "leather-finishing",
  "chemical-manufacture",
  "pharma-api",
  "pharma-formulation",
  "fertilizer-manufacture",
  "fertilizer-blending",
  "rubber-products",
  "plastic-recycling",
  "metal-smelting-casting",
  "metal-rolling-forging",
  "metal-surface-treatment",
  "auto-painting-coating",
  "battery-manufacture",
  "cement-concrete",
  "glass-manufacture",
  "ceramics-tiles",
  "ceramics-finishing",
  "wood-sawmilling",
  "pulp-paper-making",
  "commercial-printing",
  "label-printing",
  "flexible-packaging",
  "jewellery-finishing",
]);
const MANUFACTURING_ACTIVITY_DOCUMENT_IDS: Record<string, string[]> = {
  "food-grain-milling": ["fssai", "pollution"],
  "food-fruit-vegetable-processing": ["fssai", "pollution"],
  "food-dairy-processing": ["fssai", "pollution"],
  "food-meat-fish-processing": ["fssai", "pollution"],
  "food-bakery-confectionery": ["fssai"],
  "food-beverage-production": ["fssai", "pollution"],
  "food-packaging": ["fssai", "lm_packer"],
  "textile-dyeing-printing": ["pollution", "garment_label"],
  "textile-garment-making": ["garment_label", "fibre_label"],
  "leather-tanning": ["pollution", "hazard"],
  "leather-finishing": ["pollution", "hazard"],
  "chemical-manufacture": ["pollution", "hazard"],
  "pharma-api": ["pollution", "hazard", "drug_lic"],
  "pharma-formulation": ["pollution", "hazard", "drug_lic"],
  "fertilizer-manufacture": ["pollution", "hazard", "fert_mfg"],
  "fertilizer-blending": ["pollution", "hazard", "fert_mfg"],
  "textile-spinning": ["garment_label"],
  "textile-weaving-knitting": ["garment_label"],
  "textile-made-ups": ["garment_label"],
  "plastic-packaging": ["lm_packer"],
  "rubber-products": ["pollution"],
  "plastic-recycling": ["pollution", "hazard"],
  "metal-smelting-casting": ["pollution", "hazard"],
  "metal-rolling-forging": ["pollution"],
  "metal-surface-treatment": ["pollution", "hazard"],
  "auto-painting-coating": ["pollution"],
  "battery-manufacture": ["pollution", "hazard"],
  "cement-concrete": ["pollution"],
  "glass-manufacture": ["pollution"],
  "ceramics-tiles": ["pollution"],
  "ceramics-finishing": ["pollution"],
  "wood-sawmilling": ["pollution"],
  "pulp-paper-making": ["pollution"],
  "commercial-printing": ["pollution"],
  "label-printing": ["pollution"],
  "flexible-packaging": ["pollution", "lm_packer"],
  "contract-packaging": ["lm_packer"],
  "jewellery-making": ["hallmark"],
  "jewellery-finishing": ["pollution", "hazard", "hallmark"],
};

export function getApplicableSectorApprovals(
  sectors: string[],
  state: string,
  context: SectorApprovalContext,
  checklistItems: { id: string }[] = [],
  documents: ComplianceDocument[] = [],
): SectorApproval[] {
  if (state.trim().toLocaleLowerCase() !== COMPLIANCE_METADATA.state.toLocaleLowerCase()) {
    return [];
  }

  const checklistApprovalLinks: Record<string, string[]> = {
    "gst-review": ["gst"],
    "local-permissions": ["trade-licence"],
    iec: ["iec"],
    esi: ["esic"],
    epf: ["epfo"],
    "factory-check": ["factory-plan", "factory-licence"],
  };
  const coveredApprovalIds = new Set([
    ...checklistItems.flatMap((item) => checklistApprovalLinks[item.id] ?? []),
    ...documents.flatMap((document) =>
      DOCUMENT_APPROVAL_LINKS[document.id] ? [DOCUMENT_APPROVAL_LINKS[document.id]] : [],
    ),
  ]);

  return SECTOR_APPROVALS.filter(
    (approval) =>
      (approval.sectors.includes("all") ||
        sectors.some((sector) => approval.sectors.includes(sector))) &&
      approvalIsTriggered(approval.id, context) &&
      !coveredApprovalIds.has(approval.id),
  );
}

function approvalIsTriggered(id: string, context: SectorApprovalContext): boolean {
  const alreadyHave: Record<string, string[]> = {
    gst: ["gst"],
    epfo: ["epf"],
    esic: ["esi"],
    "trade-licence": ["trade"],
    "shops-establishment": ["shop"],
    iec: ["iec"],
    udyam: ["udyam"],
  };
  if (alreadyHave[id]?.some((registration) => context.has.includes(registration))) return false;

  const workerCount = context.workers === "0" ? 0 : Number.parseInt(context.workers, 10) || 0;
  const selected = (sector: string, activities?: string[]) =>
    context.sectorSelections.some(
      (selection) =>
        selection.sector === sector &&
        (!activities || selection.activities.some((activity) => activities.includes(activity.id))),
    );
  const hasActivity = (activities: string[]) =>
    context.sectorSelections.some((selection) =>
      selection.activities.some((activity) => activities.includes(activity.id)),
    );

  switch (id) {
    case "udyam":
    case "groundwater-noc":
      return false;
    case "gst": {
      const categories = context.sectorSelections.flatMap(getSelectionActivityCategories);
      return (
        (context.interstate && categories.some((category) => category !== "services")) ||
        (!["", "lt20"].includes(context.sales) &&
          (context.sales !== "20-40" || categories.includes("services")))
      );
    }
    case "epfo":
      return workerCount >= 20;
    case "esic":
      return workerCount >= 10;
    case "fssai":
      return context.sectorSelections.some((selection) => {
        const subsector = selection.subsector.toLocaleLowerCase();
        const activities = selection.activities.map((activity) => activity.id);
        return (
          (selection.sector === "hospitality" &&
            activities.some((activity) =>
              ["food-preparation", "food-service", "catering"].includes(activity),
            )) ||
          (selection.sector === "manufacturing" &&
            (selection.activities.some((activity) =>
              MANUFACTURING_FOOD_ACTIVITY_IDS.has(activity.id),
            ) ||
              /food/i.test(subsector))) ||
          (selection.sector === "trade" &&
            (selection.activities.some((activity) =>
              ["food-retail", "food-wholesale", "food-distribution"].includes(activity.id),
            ) ||
              /grocery|food/i.test(subsector))) ||
          (selection.sector === "agriculture" &&
            /fish|dairy|poultry|food/i.test(selection.subsector))
        );
      });
    case "wbpcb":
      return (
        selected("agriculture", ["processing"]) ||
        context.sectorSelections.some(
          (selection) =>
            selection.sector === "agriculture" &&
            ["Forestry and plantations", "Agricultural support services"].includes(
              selection.subsector,
            ),
        ) ||
        context.sectorSelections.some(
          (selection) =>
            selection.sector === "mining" &&
            [
              "Coal and mineral mining",
              "Metal ore mining",
              "Stone, sand and aggregates",
              "Petroleum and natural gas extraction",
              "Mining support services",
            ].includes(selection.subsector),
        ) ||
        selected("manufacturing", [...MANUFACTURING_POLLUTION_ACTIVITY_IDS]) ||
        context.sectorSelections.some(
          (selection) =>
            selection.sector === "manufacturing" &&
            (SECTOR_SUBSECTOR_DOCUMENT_IDS.manufacturing?.[selection.subsector] ?? []).includes(
              "pollution",
            ),
        ) ||
        context.sectorSelections.some(
          (selection) =>
            selection.sector === "construction" &&
            (SECTOR_SUBSECTOR_DOCUMENT_IDS.construction?.[selection.subsector] ?? []).includes(
              "pollution",
            ),
        ) ||
        selected("hospitality", ["food-preparation"]) ||
        selected("energy", ["generation", "equipment-manufacturing"]) ||
        selected("waste", ["treatment", "recycling", "disposal"])
      );
    case "factory-plan":
    case "factory-licence":
      return selected("manufacturing") && workerCount >= 20;
    case "trade-licence":
      return true;
    case "shops-establishment":
      return context.sectorSelections.some((selection) =>
        selection.sector === "trade" ||
        selection.activities.some((activity) =>
          ["trade", "both", "services"].includes(activity.category),
        ),
      );
    case "fire-safety":
      return hasActivity([
        "food-preparation",
        "food-service",
        "catering",
        "accommodation",
        "event-organisation",
        "treatment",
        "diagnostics",
      ]);
    case "rera":
      return selected("real-estate", [
        "development",
        "redevelopment",
        "residential-development",
        "commercial-development",
        "industrial-development",
        "brokerage",
      ]);
    case "iec":
      return (
        context.exporting &&
        context.sectorSelections.some((selection) =>
          ["agriculture", "mining", "manufacturing", "trade"].includes(selection.sector),
        )
      );
    case "drug-licence":
      return context.sectorSelections.some((selection) =>
        selection.sector === "manufacturing"
          ? selection.activities.some((activity) =>
              ["pharma-api", "pharma-formulation"].includes(activity.id),
            ) || /pharmaceutical/i.test(selection.subsector)
          : selection.sector === "trade"
            ? selection.activities.some((activity) =>
                ["dispensing", "pharma-wholesale", "pharma-distribution"].includes(activity.id),
              ) || /pharmaceutical|medical retail/i.test(selection.subsector)
            : selection.activities.some((activity) =>
                ["dispensing", "diagnostic-products"].includes(activity.id),
              ) || /pharma|drug/i.test(selection.subsector),
      );
    case "psara":
      return hasActivity(["security"]);
    case "clinical-establishment":
      return selected("healthcare", ["treatment", "diagnostics"]);
    case "biomedical-waste":
      return selected("healthcare", ["treatment", "diagnostics", "caregiving"]);
    case "telecom-permissions":
      return selected("telecom", ["network-operation", "internet-provision", "installation"]);
    case "financial-regulator":
      return selected("bfsi", ["banking", "lending", "insurance", "broking", "payments"]);
    case "mining-lease":
      return context.sectorSelections.some(
        (selection) =>
          selection.sector === "mining" &&
          ["Coal and mineral mining", "Metal ore mining", "Stone, sand and aggregates"].includes(
            selection.subsector,
          ),
      );
    case "hydrocarbon-license":
      return context.sectorSelections.some(
        (selection) =>
          selection.sector === "mining" &&
          selection.subsector === "Petroleum and natural gas extraction",
      );
    case "excise":
      return context.sectorSelections.some((selection) =>
        /alcohol|liquor|brewery|distillery/i.test(selection.subsector),
      );
    case "legal-metrology":
      return context.sectorSelections.some((selection) =>
        selection.activities.some((activity) =>
          [
            "food-packaging",
            "plastic-packaging",
            "flexible-packaging",
            "contract-packaging",
            "food-retail",
            "food-wholesale",
            "agri-commodity-retail",
            "agri-commodity-wholesale",
          ].includes(activity.id),
        ),
      );
    default:
      return false;
  }
}

export interface ComplianceSectorSelection {
  sector: string;
  subsector: string;
  activities: { id: string; label: string; category: string }[];
}

export interface ComplianceAnswers {
  state: string;
  ownership: string;
  sector: string;
  sectorSelections?: ComplianceSectorSelection[];
  activity: string;
  subsector?: string;
  activityDetail?: string;
  workers: string;
  machines: boolean | null;
  sales: string;
  interstate: boolean;
  export: boolean;
  has?: string[];
}

const SECTOR_DOCUMENT_TAGS: Record<string, string[]> = {
  mining: ["mining"],
  agriculture: ["agri"],
  manufacturing: ["manufacturing"],
  trade: ["retail"],
  construction: ["construction"],
  "real-estate": ["real-estate"],
  transport: ["transport"],
  hospitality: ["food"],
  healthcare: ["healthcare"],
  it: ["it"],
  professional: ["professional"],
};

const SECTOR_SUBSECTOR_DOCUMENT_IDS: Record<string, Record<string, string[]>> = {
  agriculture: {
    "Crop farming and horticulture": ["apeda", "phyto"],
    "Animal husbandry and dairy farming": ["fssai"],
    "Poultry and livestock": ["fssai"],
    "Fisheries and aquaculture": ["fssai", "board_reg"],
    "Forestry and plantations": ["pollution"],
    "Seeds, fertilisers and agricultural inputs": ["seed_fert", "fert_mfg"],
  },
  mining: {
    "Coal and mineral mining": ["mine_ec", "mine_safety", "pollution"],
    "Metal ore mining": ["mine_ec", "mine_safety", "pollution"],
    "Stone, sand and aggregates": ["mine_ec", "mine_safety", "pollution"],
    "Petroleum and natural gas extraction": ["mine_ec", "mine_safety", "pollution"],
    "Mining support services": ["mine_safety"],
  },
  manufacturing: {
    "Food processing and beverages": ["fssai", "pollution"],
    "Leather and footwear": ["pollution", "hazard"],
    "Chemicals, pharmaceuticals and fertilisers": ["pollution", "hazard"],
    "Plastic and rubber products": ["pollution", "hazard", "lm_packer"],
    "Metals and metal fabrication": ["pollution", "hazard", "elec_safety"],
    "Machinery and industrial equipment": ["elec_safety"],
    "Automobiles and auto components": ["pollution", "hazard"],
    "Electronics and electrical equipment": ["elec_safety"],
    "Cement, glass and ceramics": ["pollution"],
    "Wood, furniture and paper products": ["pollution"],
    "Printing and packaging": ["pollution", "lm_packer"],
    "Medical devices and equipment": ["md_licence"],
  },
  trade: {
    "Grocery, FMCG and supermarkets": ["fssai", "lm_trader"],
    "Clothing and footwear": ["lm_trader"],
    "Jewellery and accessories": ["hallmark", "lm_trader"],
    "Electronics and appliances": ["lm_trader"],
    "Pharmaceutical and medical retail": [
      "drug_lic",
      "pharmacist",
      "md_sale",
    ],
    "Hardware and construction materials": ["lm_trader"],
    "Automotive sales and spare parts": ["lm_trader"],
    "Agricultural commodities": ["lm_trader", "mandi"],
    "Furniture and stationery": ["lm_trader"],
    "General merchandise": ["lm_trader"],
    "Wholesale distributors and dealers": ["lm_trader"],
  },
  professional: {
    "Chartered accountants and accounting": ["prof_council", "firm_council"],
    "Company secretaries and compliance": ["prof_council", "firm_council"],
    "Legal services": ["prof_council", "firm_council"],
    "Tax consultancy": ["prof_council", "firm_council"],
    "Architecture and engineering consultancy": ["prof_council", "firm_council"],
  },
  construction: {
    "Residential construction": ["contractor_reg", "bocw", "building_plan", "pollution", "rera"],
    "Commercial and industrial construction": [
      "contractor_reg",
      "bocw",
      "building_plan",
      "pollution",
      "elec_safety",
      "rera",
    ],
    "Roads, bridges and highways": ["contractor_reg", "bocw", "pollution"],
    "Railways and infrastructure projects": [
      "contractor_reg",
      "bocw",
      "pollution",
      "elec_safety",
    ],
    "Electrical and plumbing contractors": ["contractor_reg", "bocw", "elec_safety"],
    "Painting and interior finishing": ["contractor_reg", "bocw"],
    "Civil engineering and specialised contractors": [
      "contractor_reg",
      "bocw",
      "building_plan",
      "pollution",
    ],
    "Demolition and site preparation": ["bocw", "building_plan", "pollution"],
  },
};

const SECTOR_ACTIVITY_DOCUMENT_IDS: Record<string, Record<string, string[]>> = {
  agriculture: {
    cultivation: ["apeda", "phyto"],
    breeding: ["fssai"],
    fishing: ["fssai", "board_reg", "phyto", "apeda"],
    processing: ["fssai", "pollution", "apeda", "phyto"],
    "agri-trading": ["mandi", "lm_trader", "seed_fert", "board_reg"],
  },
  trade: {
    "food-retail": ["fssai", "lm_trader"],
    "food-wholesale": ["fssai", "lm_trader"],
    "food-distribution": ["fssai"],
    dispensing: ["drug_lic", "council"],
    "pharma-wholesale": ["drug_lic", "council"],
    "pharma-distribution": ["drug_lic", "council"],
    "agri-commodity-wholesale": ["lm_trader", "mandi"],
    "agri-commodity-commission": ["lm_trader", "mandi"],
  },
  construction: {
    construction: ["contractor_reg", "bocw", "building_plan", "pollution", "elec_safety"],
    "residential-construction": ["contractor_reg", "bocw", "building_plan", "pollution"],
    "residential-contracting": ["contractor_reg", "bocw", "contract_lab", "migrant"],
    "residential-renovation": ["bocw", "building_plan"],
    "residential-installation": ["elec_safety", "contractor_reg", "bocw"],
    "industrial-construction": [
      "contractor_reg",
      "bocw",
      "building_plan",
      "pollution",
      "elec_safety",
    ],
    "industrial-contracting": ["contractor_reg", "bocw", "contract_lab", "migrant"],
    "industrial-installation": ["elec_safety", "contractor_reg", "bocw"],
    "industrial-renovation": ["bocw", "building_plan"],
    "bridge-construction": ["contractor_reg", "bocw", "building_plan", "pollution"],
    roadworks: ["contractor_reg", "bocw", "building_plan", "pollution"],
    "road-maintenance": ["contractor_reg", "bocw", "contract_lab"],
    "railway-construction": ["contractor_reg", "bocw", "building_plan", "pollution"],
    "railway-bridges": ["contractor_reg", "bocw", "building_plan", "pollution"],
    "railway-systems": ["elec_safety", "contractor_reg", "bocw"],
    "electrical-contracting": ["elec_safety", "contractor_reg", "bocw"],
    "plumbing-contracting": ["contractor_reg", "bocw"],
    "infrastructure-contracting": ["contractor_reg", "bocw", "contract_lab", "migrant"],
    "civil-engineering": ["contractor_reg", "bocw", "building_plan", "pollution", "contract_lab"],
    contracting: ["contractor_reg", "bocw", "contract_lab", "migrant"],
    renovation: ["bocw", "building_plan"],
    installation: ["elec_safety", "contractor_reg", "bocw"],
    infrastructure: ["contractor_reg", "bocw", "building_plan", "pollution", "contract_lab"],
    demolition: ["bocw", "building_plan", "pollution"],
    earthworks: ["bocw", "building_plan", "pollution"],
  },
  "real-estate": {
    development: ["rera"],
    redevelopment: ["rera"],
    "residential-development": ["rera"],
    "commercial-development": ["rera"],
    "industrial-development": ["rera"],
    brokerage: ["rera"],
    "residential-brokerage": ["rera"],
    "commercial-brokerage": ["rera"],
    "industrial-brokerage": ["rera"],
  },
  transport: {
    "passenger-transport": ["veh_reg", "comm_dl", "aggregator"],
    freight: ["veh_reg", "goods_permit", "comm_dl", "gta", "hazard"],
    delivery: ["veh_reg", "goods_permit", "comm_dl"],
    storage: ["fire_noc"],
    logistics: ["gta", "customs_broker"],
  },
  hospitality: {
    "food-preparation": ["fssai", "eating_house", "health_trade", "fire_noc", "bis_water"],
    "food-service": ["fssai", "eating_house", "health_trade", "fire_noc"],
    catering: ["fssai", "health_trade", "fire_noc"],
    accommodation: ["fire_noc"],
  },
  healthcare: {
    treatment: ["clinic_reg", "council", "biowaste", "fire_noc"],
    diagnostics: ["clinic_reg", "council", "biowaste", "fire_noc"],
    dispensing: ["drug_lic", "council"],
    rehabilitation: ["clinic_reg", "council"],
  },
  it: {
    hosting: ["dpdp"],
    "it-support": ["dpdp"],
    "it-consulting": ["dpdp"],
    "platform-operation": ["dpdp"],
  },
  professional: {
    consulting: ["indemnity"],
    auditing: ["indemnity"],
    advisory: ["indemnity"],
    design: ["indemnity"],
    "professional-services": ["indemnity"],
  },
};

const SUBSECTOR_DOCUMENT_IDS: Record<string, Record<string, string[]>> = {
  agriculture: {
    "Fisheries and aquaculture": ["fssai", "board_reg"],
    "Animal husbandry and dairy farming": ["fssai"],
    "Poultry and livestock": ["fssai"],
    "Seeds, fertilisers and agricultural inputs": ["seed_fert"],
  },
};

const DOCUMENT_APPROVAL_LINKS: Record<string, string> = {
  factory_licence: "factory-licence",
  pollution: "wbpcb",
  fire_noc: "fire-safety",
  lm_packer: "legal-metrology",
  lm_trader: "legal-metrology",
  iec: "iec",
  fssai: "fssai",
  excise: "excise",
  clinic_reg: "clinical-establishment",
  biowaste: "biomedical-waste",
  drug_lic: "drug-licence",
  rera: "rera",
  gst: "gst",
  trade_licence: "trade-licence",
  shops_est: "shops-establishment",
  esi: "esic",
  epf: "epfo",
  gst_optional: "gst",
  gst_composition: "gst",
  gst_lut: "gst",
};

const COMMON_DOCUMENT_EXCLUSIONS = new Set(["pan", "bank", "address", "udyam", "trade_licence"]);
const OWNED_REGISTRATION_DOCUMENTS: Record<string, string[]> = {
  gst: ["gst", "gst_optional", "gst_composition"],
  trade: ["trade_licence"],
  shop: ["shops_est"],
  esi: ["esi"],
  epf: ["epf"],
  iec: ["iec"],
  udyam: ["udyam"],
};

const SECTOR_APPROVALS_STARTER_LINK = {
  label: "WB sector approvals starting point (not a direct application link)",
  url: "https://silpasathi.wb.gov.in/sector-specific-approvals",
};

export function getApplicableDocuments(answers: ComplianceAnswers): ComplianceDocument[] {
  const selections = answers.sectorSelections ?? [];
  if (
    !selections.length ||
    answers.state.trim().toLocaleLowerCase() !== COMPLIANCE_METADATA.state.toLocaleLowerCase()
  ) {
    return [];
  }

  const allCategories = [
    ...new Set(
      selections.flatMap(getSelectionActivityCategories),
    ),
  ];
  const allActivityDetails = selections.flatMap((selection) =>
    selection.activities.length
      ? selection.activities.map((activity) => activity.label)
      : [selection.subsector],
  );
  const globalAnswers = resolveDocumentAnswers(answers, {
    sector: selections.map((selection) => selection.sector),
    activity: allCategories,
    activityDetail: allActivityDetails,
  });
  const globalDocuments = COMPLIANCE_DOCUMENTS.filter(
    (document) =>
      document.sectors.includes("all") &&
      !COMMON_DOCUMENT_EXCLUSIONS.has(document.id) &&
      documentMatchesAnswers(document, globalAnswers) &&
      !isAlreadyRegistered(document.id, answers.has ?? []),
  );
  const sectorDocuments = selections.flatMap((selection) =>
    getApplicableDocumentsForSelection(selection, answers),
  );
  const uniqueDocuments = [...globalDocuments, ...sectorDocuments].filter(
    (document, index, allDocuments) =>
      allDocuments.findIndex((candidate) => candidate.id === document.id) === index,
  );

  return uniqueDocuments
    .map(addDocumentLinks)
    .sort((a, b) => documentDisplayPriority(a.id) - documentDisplayPriority(b.id));
}

function documentDisplayPriority(id: string): number {
  if (id === "pollution") return 1;
  if (id === "factory_licence") return 2;
  return 0;
}

function getApplicableDocumentsForSelection(
  selection: ComplianceSectorSelection,
  answers: ComplianceAnswers,
): ComplianceDocument[] {
  const nonRoadTransportSubsectors = new Set([
    "Rail transportation",
    "Air transportation",
    "Shipping and inland waterways",
  ]);
  const documentIds = new Set([
    ...(selection.activities.length &&
    !(selection.sector === "transport" && nonRoadTransportSubsectors.has(selection.subsector))
      ? selection.activities.flatMap(
          (activity) => SECTOR_ACTIVITY_DOCUMENT_IDS[selection.sector]?.[activity.id] ?? [],
        )
      : []),
    ...(SUBSECTOR_DOCUMENT_IDS[selection.sector]?.[selection.subsector] ?? []),
    ...(SECTOR_SUBSECTOR_DOCUMENT_IDS[selection.sector]?.[selection.subsector] ?? []),
  ]);
  if (!selection.activities.length) {
    if (selection.sector === "trade" && selection.subsector === "Grocery, FMCG and supermarkets") {
      documentIds.add("fssai");
    }
    if (
      selection.sector === "manufacturing" &&
      selection.subsector === "Textiles, apparel and garments"
    ) {
      documentIds.add("garment_label");
    }
    if (
      selection.sector === "manufacturing" &&
      selection.subsector === "Chemicals, pharmaceuticals and fertilisers"
    ) {
      documentIds.add("drug_lic");
      documentIds.add("fert_mfg");
    }
    if (
      selection.sector === "manufacturing" &&
      selection.subsector === "Gems, jewellery, toys and sports goods"
    ) {
      documentIds.add("hallmark");
    }
  }
  if (selection.sector === "manufacturing" && selection.activities.length) {
    selection.activities.forEach((activity) =>
      (MANUFACTURING_ACTIVITY_DOCUMENT_IDS[activity.id] ?? []).forEach((id) => documentIds.add(id)),
    );
    if (selection.activities.some((activity) => ["make", "both"].includes(activity.category))) {
      documentIds.add("factory_licence");
      documentIds.add("fire_noc");
    }
  } else if (selection.sector === "manufacturing") {
    documentIds.add("factory_licence");
    documentIds.add("fire_noc");
  }
  if (!documentIds.size) return [];

  const sectorTags = [...(SECTOR_DOCUMENT_TAGS[selection.sector] ?? [])];
  if (selection.sector === "manufacturing" && selection.subsector.includes("Food")) {
    sectorTags.push("food");
  }
  if (
    selection.sector === "manufacturing" &&
    selection.subsector === "Textiles, apparel and garments"
  ) {
    sectorTags.push("apparel");
  }
  if (
    selection.sector === "manufacturing" &&
    selection.subsector.toLocaleLowerCase().includes("pharmaceutical")
  ) {
    sectorTags.push("healthcare");
  }
  if (selection.sector === "trade") {
    if (selection.subsector === "Grocery, FMCG and supermarkets") sectorTags.push("food");
    if (selection.subsector === "Pharmaceutical and medical retail") sectorTags.push("healthcare");
    if (selection.subsector === "Agricultural commodities") sectorTags.push("agri");
  }
  const resolvedAnswers = resolveDocumentAnswers(answers, {
    sector: selection.sector,
    activity: getSelectionActivityCategories(selection),
    activityDetail: selection.activities.length
      ? selection.activities.map((activity) => activity.label)
      : [selection.subsector],
  });

  return COMPLIANCE_DOCUMENTS.filter(
    (document) =>
      !document.sectors.includes("all") &&
      documentIds.has(document.id) &&
      sectorTags.some((sector) => document.sectors.includes(sector)) &&
      documentMatchesAnswers(document, resolvedAnswers) &&
      !isAlreadyRegistered(document.id, answers.has ?? []),
  );
}

function getSelectionActivityCategories(selection: ComplianceSectorSelection): string[] {
  if (selection.activities.length) {
    return selection.activities.map((activity) => activity.category);
  }
  if (selection.sector === "trade") return ["trade"];
  if (selection.sector === "construction") return ["make", "services"];
  if (selection.sector === "mining" && selection.subsector === "Mining support services") {
    return ["services"];
  }
  if (selection.sector === "agriculture") {
    if (selection.subsector === "Agricultural support services") return ["services"];
    if (selection.subsector === "Seeds, fertilisers and agricultural inputs") {
      return ["make", "trade"];
    }
  }
  return ["make"];
}

function resolveDocumentAnswers(
  answers: ComplianceAnswers,
  selections: { sector: string | string[]; activity: string | string[]; activityDetail: string[] },
): Record<string, string | string[] | boolean | null> {
  return {
    ...answers,
    ...selections,
    workers: answers.workers === "0" || answers.workers === "1-9" ? "0-9" : answers.workers,
  };
}

function documentMatchesAnswers(
  document: ComplianceDocument,
  answers: Record<string, string | string[] | boolean | null>,
): boolean {
  return (
    document.when.length === 0 ||
    document.when.some((condition) =>
      Object.entries(condition).every(([key, allowedValues]) => {
        const answer = answers[key];
        return (
          answer !== null &&
          answer !== undefined &&
          (Array.isArray(answer)
            ? answer.some((value) => allowedValues.some((allowedValue) => allowedValue === value))
            : allowedValues.some((allowedValue) => allowedValue === answer))
        );
      }),
    )
  );
}

function isAlreadyRegistered(documentId: string, registrations: string[]): boolean {
  return Object.entries(OWNED_REGISTRATION_DOCUMENTS).some(
    ([registration, documents]) =>
      registrations.includes(registration) && documents.includes(documentId),
  );
}

function addDocumentLinks(document: ComplianceDocument): ComplianceDocument {
  const approvalId = DOCUMENT_APPROVAL_LINKS[document.id];
  const approval = SECTOR_APPROVALS.find((item) => item.id === approvalId);
  const links = [
    ...("links" in document ? (document.links ?? []) : []),
    ...(approval?.links ?? []),
  ].filter(
    (link, index, allLinks) =>
      link.url !== document.link && allLinks.findIndex((item) => item.url === link.url) === index,
  );

  return {
    ...document,
    links: links.length || document.link ? links : [SECTOR_APPROVALS_STARTER_LINK],
  };
}

export interface BusinessProfile {
  entityType: string;
  sector: string;
  activity: string;
  activityDetail: string;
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
      "Raw-material, production and origin records to support origin claims",
      "Registration-cum-Membership Certificate (RCMC), if required for your product or benefits",
      "Letter of Undertaking (LUT), when applicable",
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
  activityDetail: "",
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
    summary: "Gather these essential papers once; they support most applications.",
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
    documents: ["Business and authorised-person contact details"],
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
    documents: ["Sales and supply details", "Owner or authorised person's contact details"],
    estimatedDays: "Plan for about 3–7 working days; checks can take longer",
    websites: [{ label: "GST registration portal", url: "https://www.gst.gov.in/" }],
    nextStep: "Check the latest eligibility and document list on the GST portal before applying.",
    badge: "CHECK YOUR CASE",
    badgeTone: "verify",
    showWhen: (profile) => {
      const hasGoodsActivity = /manufacture|sell/i.test(profile.activity);
      const hasServiceActivity = /service/i.test(profile.activity);
      return (
        (profile.interstateSales && hasGoodsActivity) ||
        (!["", "under-20l"].includes(profile.turnover) &&
          (profile.turnover !== "20-40l" || hasServiceActivity))
      );
    },
  },
  {
    id: "local-permissions",
    group: "do-later",
    title: "Local shop or trade licence",
    summary: "Check the licence process for your municipality or Gram Panchayat.",
    detail:
      "The required papers and process vary by local authority. For West Bengal, start with the district or municipal website and confirm whether your premises are covered.",
    documents: ["A short description of what the business does"],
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
      "Employee names, joining dates and wage details",
      "Employer and authorised signatory details",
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
      "Employee names, joining dates and wage details",
      "Employer and authorised signatory details",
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
      "Factory layout and process details",
      "Employee count and machinery or power-use details",
    ],
    estimatedDays: "Allow about 2–6 weeks; state processing times vary",
    websites: [{ label: "Ministry of Labour and Employment", url: "https://labour.gov.in/" }],
    nextStep:
      "Ask your state labour department which factory or safety approval applies before starting operations.",
    badge: "MANUFACTURING",
    badgeTone: "verify",
    showWhen: (profile) =>
      profile.workerCount >= 20 &&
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
