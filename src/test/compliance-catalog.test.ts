import { describe, expect, it } from "vitest";

import {
  COMPLIANCE_DOCUMENTS,
  COMPLIANCE_SECTORS,
  COMPLIANCE_SUBSECTORS,
  DEFAULT_PROFILE,
  type ComplianceAnswers,
  type ComplianceSectorSelection,
  getApplicableDocuments,
  getApplicableSectorApprovals,
  getChecklistItems,
  SECTOR_APPROVALS,
  WEST_BENGAL_DISTRICTS,
} from "@/lib/compliance-catalog";
import { getBusinessActivities } from "@/lib/business-classification";

function approvalContext(
  sector: string,
  subsector: string,
  activities: { id: string; category: string }[],
  overrides: Partial<{
    workers: string;
    machines: boolean | null;
    sales: string;
    interstate: boolean;
    exporting: boolean;
    has: string[];
  }> = {},
) {
  return {
    sectorSelections: [
      {
        sector,
        subsector,
        activities: activities.map((activity) => ({ ...activity, label: activity.id })),
      },
    ],
    workers: "0",
    machines: null,
    sales: "lt20",
    interstate: false,
    exporting: false,
    has: [],
    ...overrides,
  };
}

function businessAnswers(
  sectorSelections: ComplianceSectorSelection[],
  overrides: Partial<ComplianceAnswers> = {},
): ComplianceAnswers {
  const activities = sectorSelections.flatMap((selection) => selection.activities);
  return {
    state: "West Bengal",
    ownership: "prop",
    sector: sectorSelections[0]?.sector ?? "",
    sectorSelections,
    activity: activities[0]?.category ?? "",
    workers: "0",
    machines: null,
    sales: "lt20",
    interstate: false,
    export: false,
    has: [],
    ...overrides,
  };
}

describe("starter compliance catalogue", () => {
  it("enables every sector in the uploaded catalog", () => {
    expect(COMPLIANCE_SECTORS.map((sector) => sector.id)).toEqual([
      "agriculture",
      "mining",
      "manufacturing",
      "trade",
      "construction",
      "real-estate",
      "transport",
      "hospitality",
      "healthcare",
      "it",
      "telecom",
      "bfsi",
      "education",
      "professional",
      "media",
      "energy",
      "waste",
      "tourism",
      "administrative",
      "personal",
      "other",
    ]);
  });

  it("provides subsectors for each master sector", () => {
    expect(COMPLIANCE_SUBSECTORS.manufacturing).toContain("Food processing and beverages");
    expect(COMPLIANCE_SUBSECTORS.agriculture).toContain("Fisheries and aquaculture");
    expect(COMPLIANCE_SUBSECTORS.it).toContain("Web and app development");
    expect(COMPLIANCE_SUBSECTORS.personal).toContain("Vehicle repair and servicing");
  });

  it("lists the common essentials once instead of repeating them in each application", () => {
    const items = getChecklistItems({
      ...DEFAULT_PROFILE,
      state: "West Bengal",
      activity: "Manufacture",
      workerCount: 20,
      turnover: "20-40l",
      interstateSales: true,
      exports: true,
    });
    const essentials = items.find((item) => item.id === "business-proof");

    expect(essentials?.documents).toEqual([
      "Owner's photo ID and PAN",
      "Business registration paper",
      "Business address proof",
      "Business bank passbook",
    ]);
    expect(
      items
        .filter((item) => item.id !== "business-proof")
        .flatMap((item) => item.documents)
        .some((document) =>
          /business pan|business registration|business address proof|bank account proof|bank passbook/i.test(
            document,
          ),
        ),
    ).toBe(false);
  });

  it("maps official approval and checklist links to applicable sectors", () => {
    const agricultureApprovals = getApplicableSectorApprovals(
      ["agriculture"],
      "West Bengal",
      approvalContext("agriculture", "Fisheries and aquaculture", [
        { id: "fishing", category: "make" },
      ]),
    );
    const telecomApprovals = getApplicableSectorApprovals(
      ["telecom"],
      "West Bengal",
      approvalContext("telecom", "Telecommunications", [
        { id: "network-operation", category: "services" },
      ]),
    );
    const bfsiApprovals = getApplicableSectorApprovals(
      ["bfsi"],
      "West Bengal",
      approvalContext("bfsi", "Banking, Financial Services and Insurance (BFSI)", [
        { id: "banking", category: "services" },
      ]),
    );
    const tourismApprovals = getApplicableSectorApprovals(
      ["tourism"],
      "West Bengal",
      approvalContext("tourism", "Travel planning", [
        { id: "tour-operation", category: "services" },
      ]),
    );

    expect(agricultureApprovals.map((approval) => approval.id)).toContain("fssai");
    expect(telecomApprovals.map((approval) => approval.id)).toContain("telecom-permissions");
    expect(bfsiApprovals.map((approval) => approval.id)).toContain("financial-regulator");
    expect(tourismApprovals.map((approval) => approval.id)).not.toContain("fssai");
    expect(tourismApprovals.map((approval) => approval.id)).not.toContain("wbpcb");
    expect(SECTOR_APPROVALS).toHaveLength(24);
    expect(
      SECTOR_APPROVALS.every(
        (approval) =>
          approval.links.length >= 2 &&
          approval.links.every((link) => link.url.startsWith("https://")),
      ),
    ).toBe(true);
    expect(
      getApplicableSectorApprovals(
        ["manufacturing"],
        "West Bengal",
        approvalContext("manufacturing", "Textiles, apparel and garments", [
          { id: "textile-garment-making", category: "make" },
        ]),
      ).map((approval) => approval.id),
    ).not.toContain("iec");
    expect(
      getApplicableSectorApprovals(
        ["manufacturing"],
        "West Bengal",
        approvalContext(
          "manufacturing",
          "Textiles, apparel and garments",
          [{ id: "textile-garment-making", category: "make" }],
          { exporting: true },
        ),
      ).map((approval) => approval.id),
    ).toContain("iec");
    expect(
      getApplicableSectorApprovals(
        ["manufacturing"],
        "Maharashtra",
        approvalContext("manufacturing", "Textiles, apparel and garments", [
          { id: "textile-garment-making", category: "make" },
        ]),
      ),
    ).toEqual([]);
  });

  it("includes approvals for forestry, agricultural inputs, mining, and hydrocarbons", () => {
    const forestryDocuments = getApplicableDocuments(
      businessAnswers([
        {
          sector: "agriculture",
          subsector: "Forestry and plantations",
          activities: [{ id: "timber-harvesting", label: "Harvesting timber", category: "make" }],
        },
      ]),
    ).map((document) => document.id);
    const fertilizerDocuments = getApplicableDocuments(
      businessAnswers([
        {
          sector: "agriculture",
          subsector: "Seeds, fertilisers and agricultural inputs",
          activities: [
            { id: "fertilizer-production", label: "Manufacturing fertilisers", category: "make" },
          ],
        },
      ]),
    ).map((document) => document.id);
    const miningDocuments = getApplicableDocuments(
      businessAnswers([
        {
          sector: "mining",
          subsector: "Petroleum and natural gas extraction",
          activities: [{ id: "extraction", label: "Extracting gas", category: "make" }],
        },
      ]),
    ).map((document) => document.id);
    const hydrocarbonApprovals = getApplicableSectorApprovals(
      ["mining"],
      "West Bengal",
      approvalContext("mining", "Petroleum and natural gas extraction", [
        { id: "extraction", category: "make" },
      ]),
    ).map((approval) => approval.id);
    const forestrySupportApprovals = getApplicableSectorApprovals(
      ["agriculture"],
      "West Bengal",
      approvalContext("agriculture", "Agricultural support services", []),
    ).map((approval) => approval.id);

    expect(forestryDocuments).toContain("pollution");
    expect(fertilizerDocuments).toContain("fert_mfg");
    expect(miningDocuments).toEqual(
      expect.arrayContaining(["mine_ec", "mine_safety", "pollution"]),
    );
    expect(hydrocarbonApprovals).toEqual(expect.arrayContaining(["hydrocarbon-license", "wbpcb"]));
    expect(hydrocarbonApprovals).not.toContain("mining-lease");
    expect(forestrySupportApprovals).toContain("wbpcb");
  });

  it("includes conditional licensing for relevant manufacturing activities", () => {
    const documentIdsFor = (subsector: string, activityId: string) =>
      getApplicableDocuments(
        businessAnswers([
          {
            sector: "manufacturing",
            subsector,
            activities: [{ id: activityId, label: activityId, category: "make" }],
          },
        ]),
      ).map((document) => document.id);

    expect(documentIdsFor("Gems, jewellery, toys and sports goods", "jewellery-making")).toContain(
      "hallmark",
    );
    expect(
      documentIdsFor("Chemicals, pharmaceuticals and fertilisers", "fertilizer-manufacture"),
    ).toContain("fert_mfg");
    expect(documentIdsFor("Medical devices and equipment", "medical-device-manufacture")).toContain(
      "md_licence",
    );
    expect(documentIdsFor("Machinery and industrial equipment", "industrial-machinery")).toContain(
      "elec_safety",
    );
    expect(
      documentIdsFor("Electronics and electrical equipment", "electronic-components"),
    ).toContain("elec_safety");
  });

  it("attaches an official source to every displayed sector document", () => {
    for (const sector of COMPLIANCE_SECTORS) {
      const subsector = COMPLIANCE_SUBSECTORS[sector.id as keyof typeof COMPLIANCE_SUBSECTORS]?.[0];
      if (!subsector) continue;
      const activity = getBusinessActivities(sector.id, subsector)[0];
      if (!activity) continue;
      const documents = getApplicableDocuments(
        businessAnswers([
          {
            sector: sector.id,
            subsector,
            activities: [activity],
          },
        ]),
      );
      expect(documents.every((document) => Boolean(document.link || document.links?.length))).toBe(
        true,
      );
    }
  });

  it("matches manufacturing documents to a manufacturing activity and its answers", () => {
    const documents = getApplicableDocuments(
      businessAnswers(
        [
          {
            sector: "manufacturing",
            subsector: "Textiles, apparel and garments",
            activities: [
              {
                id: "textile-dyeing-printing",
                label: "Dyeing or finishing fabric",
                category: "make",
              },
            ],
          },
        ],
        { workers: "10-19", machines: true },
      ),
    );
    const ids = documents.map((document) => document.id);
    const sectorDocuments = documents.filter((document) => !document.sectors.includes("all"));

    expect(ids).toContain("factory_licence");
    expect(ids).toContain("pollution");
    expect(ids).not.toContain("fssai");
    expect(
      documents.every(
        (document) => document.link || ("links" in document && document.links.length > 0),
      ),
    ).toBe(true);
    expect(sectorDocuments.every((document) => !document.sectors.includes("all"))).toBe(true);
  });

  it("falls back to subsector documents when any selected activity is unmapped", () => {
    const ids = getApplicableDocuments(
      businessAnswers([
        {
          sector: "manufacturing",
          subsector: "Textiles, apparel and garments",
          activities: [
            {
              id: "textile-spinning",
              label: "Spinning fibres into yarn",
              category: "make",
            },
            {
              id: "textile-dyeing-printing",
              label: "Dyeing or finishing fabric",
              category: "make",
            },
          ],
        },
      ]),
    ).map((document) => document.id);

    expect(ids).toContain("garment_label");
  });

  it("checks paperwork coverage for every manufacturing subsector activity", () => {
    const activityDocuments: Record<string, string[]> = {
      "food-grain-milling": ["fssai", "pollution"],
      "food-fruit-vegetable-processing": ["fssai", "pollution"],
      "food-dairy-processing": ["fssai", "pollution"],
      "food-meat-fish-processing": ["fssai", "pollution"],
      "food-bakery-confectionery": ["fssai"],
      "food-beverage-production": ["fssai", "pollution"],
      "food-packaging": ["fssai", "lm_packer"],
      "textile-dyeing-printing": ["pollution", "garment_label"],
      "textile-spinning": ["garment_label"],
      "textile-weaving-knitting": ["garment_label"],
      "textile-garment-making": ["garment_label"],
      "textile-made-ups": ["garment_label"],
      "leather-tanning": ["pollution", "hazard"],
      "leather-finishing": ["pollution", "hazard"],
      "chemical-manufacture": ["pollution", "hazard"],
      "pharma-api": ["pollution", "hazard", "drug_lic"],
      "pharma-formulation": ["pollution", "hazard", "drug_lic"],
      "fertilizer-manufacture": ["pollution", "hazard", "fert_mfg"],
      "fertilizer-blending": ["pollution", "hazard", "fert_mfg"],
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
      "jewellery-finishing": ["pollution", "hazard"],
    };

    for (const subsector of COMPLIANCE_SUBSECTORS.manufacturing) {
      const activities = getBusinessActivities("manufacturing", subsector);
      for (const activity of activities) {
        const ids = getApplicableDocuments(
          businessAnswers([{ sector: "manufacturing", subsector, activities: [activity] }], {
            workers: "20-49",
          }),
        ).map((document) => document.id);
        const expected = activityDocuments[activity.id] ?? [];

        expect(ids, `${subsector}: ${activity.label}`).toContain("factory_licence");
        expect(ids, `${subsector}: ${activity.label}`).toContain("fire_noc");
        for (const documentId of expected) {
          expect(ids, `${subsector}: ${activity.label}`).toContain(documentId);
        }
        for (const documentId of ["fssai", "garment_label", "drug_lic"]) {
          if (!expected.includes(documentId)) {
            expect(ids, `${subsector}: ${activity.label}`).not.toContain(documentId);
          }
        }
      }
    }

    const exportLabelIds = getApplicableDocuments(
      businessAnswers(
        [
          {
            sector: "manufacturing",
            subsector: "Textiles, apparel and garments",
            activities: [
              {
                id: "textile-garment-making",
                label: "Cutting and stitching garments",
                category: "make",
              },
            ],
          },
        ],
        { export: true },
      ),
    ).map((document) => document.id);
    expect(exportLabelIds).toContain("fibre_label");
  });

  it("combines and deduplicates documents for multiple sector selections", () => {
    const sectorSelections = [
      {
        sector: "manufacturing",
        subsector: "Food processing and beverages",
        activities: [{ id: "food-packaging", label: "Packing food products", category: "make" }],
      },
      {
        sector: "trade",
        subsector: "Grocery, FMCG and supermarkets",
        activities: [
          { id: "food-retail", label: "Retailing food, groceries or beverages", category: "trade" },
        ],
      },
    ];
    const documents = getApplicableDocuments({
      state: "West Bengal",
      ownership: "prop",
      sector: "manufacturing",
      activity: "make",
      workers: "20-49",
      machines: true,
      sales: "lt20",
      interstate: false,
      export: false,
      sectorSelections,
    });
    const ids = documents.map((document) => document.id);
    const approvals = getApplicableSectorApprovals(
      ["manufacturing", "trade"],
      "West Bengal",
      {
        sectorSelections,
        workers: "20-49",
        machines: true,
        sales: "lt20",
        interstate: false,
        exporting: false,
        has: [],
      },
      [],
      documents,
    );
    const approvalIds = approvals.map((approval) => approval.id);

    expect(ids).toContain("factory_licence");
    expect(ids).toContain("fssai");
    expect(new Set(ids).size).toBe(ids.length);
    expect(approvalIds).not.toContain("fssai");
    expect(approvalIds).not.toContain("wbpcb");
  });

  it("requires a matching answer for conditional rules and supports alternative rules", () => {
    const selection = [
      {
        sector: "manufacturing",
        subsector: "Textiles, apparel and garments",
        activities: [
          { id: "textile-spinning", label: "Spinning fibres into yarn", category: "make" },
        ],
      },
    ];
    const withoutMachineRule = getApplicableDocuments(
      businessAnswers(selection, { workers: "10-19", machines: false }),
    ).map((document) => document.id);
    const withMachines = getApplicableDocuments({
      ...businessAnswers(selection, { workers: "10-19", machines: true }),
    }).map((document) => document.id);

    expect(withoutMachineRule).not.toContain("factory_licence");
    expect(withMachines).toContain("factory_licence");
    expect(withMachines).not.toContain("gst");
    expect(withMachines).not.toContain("pan");
    expect(withMachines).not.toContain("bank");
    expect(withMachines).not.toContain("address");
  });

  it("does not show common documents when no sector is selected", () => {
    const documents = getApplicableDocuments({
      state: "West Bengal",
      ownership: "prop",
      sector: "",
      activity: "make",
      workers: "0",
      machines: null,
      sales: "lt20",
      interstate: false,
      export: false,
      sectorSelections: [],
    });

    expect(documents).toEqual([]);
    expect(COMPLIANCE_DOCUMENTS).toContainEqual(
      expect.objectContaining({ id: "pan", verified: false }),
    );
  });

  it("matches documents to the selected retail subsector and real estate activity", () => {
    const groceryIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "trade",
          subsector: "Grocery, FMCG and supermarkets",
          activities: [
            {
              id: "food-retail",
              label: "Retailing food, groceries or beverages",
              category: "trade",
            },
          ],
        },
      ]),
    ).map((document) => document.id);
    const electronicsIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "trade",
          subsector: "Electronics and appliances",
          activities: [
            { id: "electronics-retail", label: "Retailing electronic devices", category: "trade" },
          ],
        },
      ]),
    ).map((document) => document.id);
    const propertyDevelopmentIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "real-estate",
          subsector: "Residential property",
          activities: [
            {
              id: "residential-development",
              label: "Developing residential property",
              category: "make",
            },
          ],
        },
      ]),
    ).map((document) => document.id);
    const propertyRentalIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "real-estate",
          subsector: "Residential property",
          activities: [
            {
              id: "residential-rent",
              label: "Renting or leasing residential property",
              category: "trade",
            },
          ],
        },
      ]),
    ).map((document) => document.id);

    expect(groceryIds).toContain("fssai");
    expect(electronicsIds).not.toContain("fssai");
    expect(propertyDevelopmentIds).toContain("rera");
    expect(propertyRentalIds).not.toContain("rera");
  });

  it("includes subsector paperwork alongside product-specific trade activities", () => {
    const groceryIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "trade",
          subsector: "Grocery, FMCG and supermarkets",
          activities: [
            {
              id: "food-retail",
              label: "Retailing food, groceries or beverages",
              category: "trade",
            },
          ],
        },
      ]),
    ).map((document) => document.id);
    const nonFoodFmcgIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "trade",
          subsector: "Grocery, FMCG and supermarkets",
          activities: [
            {
              id: "fmcg-retail",
              label: "Retailing household or personal-care goods",
              category: "trade",
            },
          ],
        },
      ]),
    ).map((document) => document.id);
    const pharmacyIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "trade",
          subsector: "Pharmaceutical and medical retail",
          activities: [
            {
              id: "dispensing",
              label: "Dispensing medicines",
              category: "trade",
            },
          ],
        },
      ]),
    ).map((document) => document.id);

    expect(groceryIds).toContain("fssai");
    expect(nonFoodFmcgIds).toContain("fssai");
    expect(pharmacyIds).toContain("drug_lic");
  });

  it("includes trader paperwork for every retail and wholesale subsector", () => {
    const subsectors = [
      "Clothing and footwear",
      "Jewellery and accessories",
      "Electronics and appliances",
      "Hardware and construction materials",
      "Automotive sales and spare parts",
      "Furniture and stationery",
      "General merchandise",
      "Wholesale distributors and dealers",
    ];

    for (const subsector of subsectors) {
      const activity = getBusinessActivities("trade", subsector)[0];
      const documentIds = getApplicableDocuments(
        businessAnswers([
          {
            sector: "trade",
            subsector,
            activities: [activity],
          },
        ]),
      ).map((document) => document.id);

      expect(documentIds, subsector).toContain("lm_trader");
    }
  });

  it("limits professional council registrations to regulated professional subsectors", () => {
    const documentIdsFor = (subsector: string) =>
      getApplicableDocuments(
        businessAnswers([
          {
            sector: "professional",
            subsector,
            activities: [
              {
                id: "professional-services",
                label: "Providing professional services",
                category: "services",
              },
            ],
          },
        ]),
      ).map((document) => document.id);

    expect(documentIdsFor("Chartered accountants and accounting")).toEqual(
      expect.arrayContaining(["prof_council", "firm_council"]),
    );
    expect(documentIdsFor("Advertising and marketing agencies")).not.toContain("prof_council");
    expect(documentIdsFor("Advertising and marketing agencies")).not.toContain("firm_council");
    expect(documentIdsFor("Design and creative consultancy")).not.toContain("prof_council");
    expect(documentIdsFor("Scientific research and testing")).not.toContain("prof_council");
  });

  it("does not apply road transport papers to rail, air or shipping", () => {
    const documentIdsFor = (subsector: string) =>
      getApplicableDocuments(
        businessAnswers([
          {
            sector: "transport",
            subsector,
            activities: [
              {
                id: "freight",
                label: "Transporting freight",
                category: "services",
              },
            ],
          },
        ]),
      ).map((document) => document.id);

    for (const subsector of [
      "Rail transportation",
      "Air transportation",
      "Shipping and inland waterways",
    ]) {
      expect(documentIdsFor(subsector), subsector).not.toContain("veh_reg");
      expect(documentIdsFor(subsector), subsector).not.toContain("goods_permit");
      expect(documentIdsFor(subsector), subsector).not.toContain("comm_dl");
    }

    expect(documentIdsFor("Road freight and passenger transport")).toEqual(
      expect.arrayContaining(["veh_reg", "goods_permit", "comm_dl"]),
    );
  });

  it("matches construction paperwork to the selected construction work", () => {
    const residentialIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "construction",
          subsector: "Residential construction",
          activities: [
            {
              id: "residential-construction",
              label: "Building houses or residential buildings",
              category: "make",
            },
          ],
        },
      ]),
    ).map((document) => document.id);
    const electricalIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "construction",
          subsector: "Electrical and plumbing contractors",
          activities: [
            {
              id: "electrical-contracting",
              label: "Carrying out electrical contracting",
              category: "services",
            },
          ],
        },
      ]),
    ).map((document) => document.id);

    expect(residentialIds).toEqual(
      expect.arrayContaining(["contractor_reg", "bocw", "building_plan"]),
    );
    expect(electricalIds).toContain("elec_safety");
    expect(electricalIds).not.toContain("building_plan");
  });

  it("uses selected activities instead of showing the sector's generic documents", () => {
    const foodServiceIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "hospitality",
          subsector: "Restaurants and cafes",
          activities: [
            { id: "food-service", label: "Serving food or beverages", category: "services" },
          ],
        },
      ]),
    ).map((document) => document.id);
    const accommodationIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "hospitality",
          subsector: "Hotels and accommodation",
          activities: [
            { id: "accommodation", label: "Providing accommodation", category: "services" },
          ],
        },
      ]),
    ).map((document) => document.id);
    const tourismIds = getApplicableDocuments(
      businessAnswers([
        {
          sector: "tourism",
          subsector: "Tour operators",
          activities: [
            {
              id: "tour-operation",
              label: "Operating tours or travel packages",
              category: "services",
            },
          ],
        },
      ]),
    ).map((document) => document.id);

    expect(foodServiceIds).toContain("fssai");
    expect(foodServiceIds).toContain("eating_house");
    expect(accommodationIds).not.toContain("fssai");
    expect(tourismIds).not.toContain("fssai");
    expect(tourismIds).not.toContain("pollution");
  });

  it("covers ownership, workforce, sales, interstate and export answers", () => {
    const selection = [
      {
        sector: "trade",
        subsector: "Electronics and appliances",
        activities: [
          { id: "electronics-retail", label: "Retailing electronic devices", category: "trade" },
        ],
      },
    ];
    const partnershipIds = getApplicableDocuments(
      businessAnswers(selection, {
        ownership: "partner",
        workers: "50+",
        sales: "gt500",
        interstate: true,
        export: true,
      }),
    ).map((document) => document.id);
    const ownedIds = getApplicableDocuments(
      businessAnswers(selection, {
        ownership: "partner",
        workers: "50+",
        sales: "gt500",
        interstate: true,
        export: true,
        has: ["gst", "iec", "esi", "epf", "trade"],
      }),
    ).map((document) => document.id);

    expect(partnershipIds).toEqual(
      expect.arrayContaining([
        "deed",
        "tan_tds",
        "esi",
        "epf",
        "welfare_50",
        "gst",
        "eway",
        "marketplace",
        "einvoice",
        "tax_audit",
        "iec",
      ]),
    );
    expect(ownedIds).not.toContain("gst");
    expect(ownedIds).not.toContain("iec");
    expect(ownedIds).not.toContain("esi");
    expect(ownedIds).not.toContain("epf");
  });

  it("does not borrow documents from unrelated legacy sectors", () => {
    const financialServices = getApplicableDocuments(
      businessAnswers(
        [
          {
            sector: "bfsi",
            subsector: "Banking, Financial Services and Insurance (BFSI)",
            activities: [
              { id: "banking", label: "Providing banking services", category: "services" },
            ],
          },
        ],
        { ownership: "company" },
      ),
    );

    expect(financialServices.filter((document) => !document.sectors.includes("all"))).toEqual([]);
  });

  it("does not apply the West Bengal catalog to businesses in other states", () => {
    expect(
      getApplicableDocuments(
        businessAnswers(
          [
            {
              sector: "manufacturing",
              subsector: "Textiles, apparel and garments",
              activities: [
                { id: "textile-spinning", label: "Spinning fibres into yarn", category: "make" },
              ],
            },
          ],
          { state: "Maharashtra" },
        ),
      ),
    ).toEqual([]);
  });

  it("shows IEC paperwork for exporters and importers with an application link", () => {
    const notExporting = getChecklistItems(DEFAULT_PROFILE).some((item) => item.id === "iec");
    const exporting = getChecklistItems({ ...DEFAULT_PROFILE, exports: true }).some(
      (item) => item.id === "iec",
    );
    const importing = getChecklistItems({ ...DEFAULT_PROFILE, imports: true }).find(
      (item) => item.id === "iec",
    );

    expect(notExporting).toBe(false);
    expect(exporting).toBe(true);
    expect(importing?.websites).toContainEqual({
      label: "Apply for IEC on DGFT",
      url: "https://www.dgft.gov.in/CP/",
    });
  });

  it("shows ESI and EPF cards at their employee bands", () => {
    const tenEmployees = getChecklistItems({ ...DEFAULT_PROFILE, workerCount: 10 }).map(
      (item) => item.id,
    );
    const twentyEmployees = getChecklistItems({ ...DEFAULT_PROFILE, workerCount: 20 }).map(
      (item) => item.id,
    );

    expect(tenEmployees).toContain("esi");
    expect(tenEmployees).not.toContain("epf");
    expect(twentyEmployees).toContain("epf");
    expect(
      getChecklistItems({ ...DEFAULT_PROFILE, workerCount: 10 }).find((item) => item.id === "esi")
        ?.title,
    ).toContain("Employees' State Insurance (ESI)");
  });

  it("only shows GST paperwork when the sales range or channel calls for a check", () => {
    const underThreshold = getChecklistItems(DEFAULT_PROFILE).some(
      (item) => item.id === "gst-review",
    );
    const higherSales = getChecklistItems({
      ...DEFAULT_PROFILE,
      activity: "Services",
      turnover: "20-40l",
    }).some((item) => item.id === "gst-review");
    const interStateSales = getChecklistItems({
      ...DEFAULT_PROFILE,
      activity: "Sell",
      interstateSales: true,
    }).some((item) => item.id === "gst-review");

    expect(underThreshold).toBe(false);
    expect(higherSales).toBe(true);
    expect(interStateSales).toBe(true);
  });

  it("hides registrations already reported by the business", () => {
    const items = getChecklistItems({
      ...DEFAULT_PROFILE,
      exports: true,
      has: ["gst", "iec"],
    }).map((item) => item.id);

    expect(items).not.toContain("gst-review");
    expect(items).not.toContain("iec");
  });

  it("provides all West Bengal district portals and tailors local paperwork to the selected district", () => {
    const localItem = getChecklistItems({
      ...DEFAULT_PROFILE,
      state: "West Bengal",
      district: "Howrah",
    }).find((item) => item.id === "local-permissions");

    expect(WEST_BENGAL_DISTRICTS).toHaveLength(23);
    expect(localItem?.detail).toContain("Howrah");
    expect(localItem?.websites).toContainEqual({
      label: "Howrah official website",
      url: "https://howrah.gov.in/",
    });
  });
});
