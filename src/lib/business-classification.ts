import { COMPLIANCE_SUBSECTORS } from "@/lib/compliance-catalog";

export type ActivityCategory = "make" | "trade" | "both" | "services";

export interface BusinessActivity {
  id: string;
  label: string;
  category: ActivityCategory;
}

type ActivityInput = [id: string, label: string, category: ActivityCategory];

export const ACTIVE_BUSINESS_SECTOR_IDS = [
  "agriculture",
  "mining",
  "manufacturing",
  "trade",
  "construction",
] as const;

const activeSectorIds = new Set<string>(ACTIVE_BUSINESS_SECTOR_IDS);

const activitiesBySector: Record<string, ActivityInput[]> = {
  agriculture: [
    ["cultivation", "Cultivation and harvesting", "make"],
    ["breeding", "Breeding and animal husbandry", "make"],
    ["fishing", "Fishing and aquaculture", "make"],
    ["processing", "Processing agricultural produce", "make"],
    ["agri-trading", "Trading agricultural products and inputs", "trade"],
    ["agri-services", "Providing agricultural support services", "services"],
  ],
  mining: [
    ["extraction", "Extraction and mining", "make"],
    ["quarrying", "Quarrying stone, sand or aggregates", "make"],
    ["mineral-processing", "Processing or refining minerals", "make"],
    ["mineral-trading", "Trading minerals and mined products", "trade"],
    ["mining-services", "Providing mining support services", "services"],
  ],
  trade: [
    ["wholesale", "Wholesale selling", "trade"],
    ["retail", "Retail selling", "trade"],
    ["distribution", "Distributing goods to businesses or retailers", "trade"],
    ["import-export", "Importing or exporting goods", "trade"],
    ["e-commerce", "Selling through an online store or marketplace", "trade"],
  ],
  construction: [
    ["construction", "Building or construction work", "make"],
    ["contracting", "Working as a construction contractor", "services"],
    ["renovation", "Renovation and refurbishment", "services"],
    ["installation", "Installing electrical, plumbing or other systems", "services"],
    ["infrastructure", "Developing roads or other infrastructure", "make"],
  ],
  "real-estate": [
    ["development", "Developing property", "make"],
    ["buy-sell", "Buying and selling property", "trade"],
    ["rent-lease", "Renting or leasing property", "trade"],
    ["brokerage", "Providing property brokerage", "services"],
    ["management", "Managing or maintaining property", "services"],
    ["real-estate-consulting", "Providing property consultancy", "services"],
  ],
  transport: [
    ["passenger-transport", "Transporting passengers", "services"],
    ["freight", "Transporting freight or cargo", "services"],
    ["delivery", "Courier or parcel delivery", "services"],
    ["storage", "Warehousing or cold storage", "services"],
    ["logistics", "Managing freight or logistics", "services"],
  ],
  hospitality: [
    ["food-preparation", "Preparing food or beverages", "make"],
    ["food-service", "Serving food or beverages", "services"],
    ["catering", "Providing catering services", "services"],
    ["accommodation", "Providing accommodation", "services"],
    ["hospitality-management", "Managing hospitality operations", "services"],
  ],
  healthcare: [
    ["treatment", "Providing medical treatment or care", "services"],
    ["diagnostics", "Providing diagnostic or laboratory services", "services"],
    ["dispensing", "Dispensing medicines or medical products", "trade"],
    ["rehabilitation", "Providing rehabilitation services", "services"],
    ["caregiving", "Providing home, elderly or social care", "services"],
  ],
  it: [
    ["software-development", "Developing software or digital products", "make"],
    ["hosting", "Hosting software, data or cloud services", "services"],
    ["it-support", "Providing IT support or cybersecurity", "services"],
    ["it-consulting", "Providing IT consulting", "services"],
    ["platform-operation", "Operating a digital platform", "services"],
  ],
  telecom: [
    ["network-operation", "Operating a telecom network", "services"],
    ["internet-provision", "Providing internet or broadband", "services"],
    ["installation", "Installing telecom or network equipment", "services"],
    ["maintenance", "Maintaining telecom infrastructure", "services"],
    ["equipment-trading", "Trading telecom equipment", "trade"],
  ],
  bfsi: [
    ["banking", "Providing banking services", "services"],
    ["lending", "Providing loans or other lending services", "services"],
    ["insurance", "Providing insurance or reinsurance", "services"],
    ["broking", "Providing investment or broking services", "services"],
    ["financial-advisory", "Providing financial advisory", "services"],
    ["payments", "Providing payment or financial technology services", "services"],
  ],
  education: [
    ["teaching", "Teaching in a school, college or institute", "services"],
    ["training", "Providing vocational or professional training", "services"],
    ["tutoring", "Providing coaching or tuition", "services"],
    ["examination", "Providing examination or assessment services", "services"],
    ["education-content", "Creating or delivering educational content", "make"],
  ],
  professional: [
    ["consulting", "Providing professional consulting", "services"],
    ["auditing", "Providing audit or accounting services", "services"],
    ["advisory", "Providing legal, tax or management advice", "services"],
    ["design", "Providing architecture or engineering design", "services"],
    ["professional-services", "Providing other professional services", "services"],
  ],
  media: [
    ["production", "Producing film, music or other media", "make"],
    ["broadcasting", "Broadcasting or distributing media", "services"],
    ["publishing", "Publishing or printing content", "make"],
    ["advertising", "Providing advertising services", "services"],
    ["content-creation", "Creating digital or creative content", "make"],
  ],
  energy: [
    ["generation", "Generating electricity or energy", "make"],
    ["transmission", "Transmitting or distributing energy", "services"],
    ["installation", "Installing renewable energy or utility systems", "services"],
    ["maintenance", "Maintaining energy or utility systems", "services"],
    ["equipment-manufacturing", "Manufacturing energy equipment", "make"],
  ],
  waste: [
    ["collection", "Collecting waste or recyclables", "services"],
    ["treatment", "Treating waste or wastewater", "services"],
    ["recycling", "Recycling or recovering materials", "make"],
    ["disposal", "Disposing of waste", "services"],
    ["environmental-assessment", "Providing environmental assessment", "services"],
  ],
  tourism: [
    ["tour-operation", "Operating tours or travel packages", "services"],
    ["ticketing", "Providing ticketing services", "services"],
    ["travel-planning", "Planning or arranging travel", "services"],
    ["event-organisation", "Organising events or exhibitions", "services"],
    ["guiding", "Providing tourist guiding services", "services"],
  ],
  administrative: [
    ["recruitment", "Recruiting or supplying staff", "services"],
    ["outsourcing", "Providing outsourced business support", "services"],
    ["security", "Providing security services", "services"],
    ["cleaning", "Providing cleaning or housekeeping", "services"],
    ["facility-maintenance", "Managing or maintaining facilities", "services"],
    ["administrative-support", "Providing administrative support", "services"],
  ],
  personal: [
    ["repair", "Repairing or maintaining vehicles, electronics or appliances", "services"],
    ["grooming", "Providing salon, beauty or grooming services", "services"],
    ["laundry", "Providing laundry or dry-cleaning services", "services"],
    ["personal-care", "Providing personal or domestic care", "services"],
    ["fitness", "Providing fitness or wellness services", "services"],
    ["other-services", "Providing another personal or repair service", "services"],
  ],
  other: [["other-services", "Providing another product or service", "services"]],
};

const realEstateActivitiesBySubsector: Record<string, ActivityInput[]> = {
  "Property development": [
    ["development", "Developing residential, commercial or industrial property", "make"],
    ["redevelopment", "Redeveloping or renovating property", "make"],
    ["buy-sell", "Buying and selling developed property", "trade"],
    ["development-management", "Managing property development projects", "services"],
  ],
  "Residential property": [
    ["residential-development", "Developing residential property", "make"],
    ["residential-buy-sell", "Buying or selling residential property", "trade"],
    ["residential-rent", "Renting or leasing residential property", "trade"],
    ["residential-brokerage", "Brokerage for residential property", "services"],
    ["residential-management", "Managing residential property", "services"],
  ],
  "Commercial property": [
    ["commercial-development", "Developing commercial property", "make"],
    ["commercial-buy-sell", "Buying or selling commercial property", "trade"],
    ["commercial-rent", "Renting or leasing commercial property", "trade"],
    ["commercial-brokerage", "Brokerage for commercial property", "services"],
    ["commercial-management", "Managing commercial property", "services"],
  ],
  "Industrial property": [
    ["industrial-development", "Developing industrial property", "make"],
    ["industrial-buy-sell", "Buying or selling industrial property", "trade"],
    ["industrial-rent", "Renting or leasing industrial property", "trade"],
    ["industrial-brokerage", "Brokerage for industrial property", "services"],
    ["industrial-management", "Managing industrial property", "services"],
  ],
  "Property brokerage and consultancy": [
    ["brokerage", "Brokerage for property transactions", "services"],
    ["property-valuation", "Providing property valuation or appraisal", "services"],
    ["real-estate-consulting", "Providing property consultancy", "services"],
    ["buy-sell", "Buying or selling property on your own account", "trade"],
  ],
  "Property management and leasing": [
    ["rent-lease", "Renting or leasing property", "trade"],
    ["management", "Managing property for owners", "services"],
    ["property-maintenance", "Maintaining managed properties", "services"],
    ["leasing-agency", "Arranging leases for property owners or tenants", "services"],
  ],
};

const manufacturingActivitiesBySubsector: Record<string, ActivityInput[]> = {
  "Food processing and beverages": [
    ["food-grain-milling", "Milling grains or making flour and starch", "make"],
    ["food-fruit-vegetable-processing", "Processing or preserving fruit and vegetables", "make"],
    ["food-dairy-processing", "Processing milk or making dairy products", "make"],
    ["food-meat-fish-processing", "Processing meat, poultry or fish", "make"],
    ["food-bakery-confectionery", "Making bakery, confectionery or snack products", "make"],
    ["food-beverage-production", "Making non-alcoholic or alcoholic beverages", "make"],
    ["food-packaging", "Packing or repacking food products", "make"],
  ],
  "Textiles, apparel and garments": [
    ["textile-spinning", "Spinning fibres into yarn", "make"],
    ["textile-weaving-knitting", "Weaving or knitting fabric", "make"],
    ["textile-dyeing-printing", "Dyeing, printing or finishing fabric", "make"],
    ["textile-garment-making", "Cutting and stitching garments", "make"],
    ["textile-made-ups", "Making home textiles or other made-up textile goods", "make"],
  ],
  "Leather and footwear": [
    ["leather-tanning", "Tanning or treating hides and skins", "make"],
    ["leather-goods", "Making bags, belts or other leather goods", "make"],
    ["leather-footwear", "Making footwear from leather or other materials", "make"],
    ["leather-finishing", "Dyeing, coating or finishing leather goods", "make"],
  ],
  "Chemicals, pharmaceuticals and fertilisers": [
    ["chemical-manufacture", "Making industrial or specialty chemicals", "make"],
    ["pharma-api", "Making active pharmaceutical ingredients", "make"],
    ["pharma-formulation", "Formulating or packaging medicines", "make"],
    ["fertilizer-manufacture", "Manufacturing chemical or organic fertilisers", "make"],
    ["fertilizer-blending", "Blending or granulating fertilisers", "make"],
  ],
  "Plastic and rubber products": [
    ["plastic-moulding", "Moulding plastic parts or products", "make"],
    ["plastic-extrusion", "Extruding plastic pipes, profiles or sheets", "make"],
    ["plastic-packaging", "Making plastic films, bags or packaging", "make"],
    ["rubber-products", "Making rubber products or tyres", "make"],
    ["plastic-recycling", "Recycling plastic or rubber into raw material", "make"],
  ],
  "Metals and metal fabrication": [
    ["metal-smelting-casting", "Smelting, foundry work or metal casting", "make"],
    ["metal-rolling-forging", "Rolling, forging or forming metal", "make"],
    ["metal-fabrication", "Fabricating metal structures or components", "make"],
    ["metal-machining", "Machining or cutting metal parts", "make"],
    ["metal-surface-treatment", "Plating, coating or heat-treating metal", "make"],
  ],
  "Machinery and industrial equipment": [
    ["industrial-machinery", "Making industrial machinery or equipment", "make"],
    [
      "industrial-electrical-equipment",
      "Making motors, switchgear or electrical equipment",
      "make",
    ],
    ["machinery-assembly", "Assembling machinery or equipment", "make"],
    ["machinery-machining", "Machining components for machinery", "make"],
    ["machinery-reconditioning", "Reconditioning industrial machinery or equipment", "make"],
  ],
  "Automobiles and auto components": [
    ["auto-components", "Making vehicle parts or components", "make"],
    ["vehicle-assembly", "Assembling motor vehicles or two-wheelers", "make"],
    ["vehicle-body-building", "Building vehicle bodies, trailers or coachwork", "make"],
    ["auto-parts-machining", "Machining or forming automotive parts", "make"],
    ["auto-painting-coating", "Painting or coating vehicles or automotive parts", "make"],
  ],
  "Electronics and electrical equipment": [
    ["electronic-components", "Making electronic components or circuit boards", "make"],
    ["electronic-assembly", "Assembling electronic devices", "make"],
    ["consumer-electronics", "Making consumer electronics or appliances", "make"],
    ["electrical-equipment", "Making electrical equipment or components", "make"],
    ["battery-manufacture", "Making batteries or battery packs", "make"],
  ],
  "Cement, glass and ceramics": [
    ["cement-concrete", "Making cement, concrete or cement products", "make"],
    ["glass-manufacture", "Melting, forming or processing glass", "make"],
    ["ceramics-tiles", "Making ceramics, tiles or sanitaryware", "make"],
    ["ceramics-finishing", "Glazing, firing or finishing ceramic products", "make"],
  ],
  "Wood, furniture and paper products": [
    ["wood-sawmilling", "Sawmilling or preparing wood", "make"],
    ["wood-products", "Making wood products or plywood", "make"],
    ["furniture-manufacture", "Making or upholstering furniture", "make"],
    ["pulp-paper-making", "Making pulp or paper", "make"],
    ["paper-products", "Converting paper or board into products", "make"],
  ],
  "Printing and packaging": [
    ["commercial-printing", "Printing books, brochures or commercial material", "make"],
    ["label-printing", "Printing product labels or packaging artwork", "make"],
    ["carton-manufacture", "Making cartons, boxes or paperboard packaging", "make"],
    ["flexible-packaging", "Making or printing flexible packaging", "make"],
    ["contract-packaging", "Packing or repacking products for other businesses", "make"],
  ],
  "Gems, jewellery, toys and sports goods": [
    ["gem-cutting-polishing", "Cutting or polishing gems and precious stones", "make"],
    ["jewellery-making", "Making jewellery or precious-metal articles", "make"],
    ["toy-manufacture", "Making toys or games", "make"],
    ["sports-goods", "Making sporting or athletic goods", "make"],
    ["jewellery-finishing", "Plating or finishing jewellery and metal articles", "make"],
  ],
  "Medical devices and equipment": [
    ["medical-device-manufacture", "Making medical instruments or devices", "make"],
    ["diagnostic-equipment", "Making diagnostic or laboratory equipment", "make"],
    ["medical-device-assembly", "Assembling medical devices or equipment", "make"],
    ["medical-device-sterilisation", "Sterilising or packaging medical devices", "make"],
  ],
};

const agricultureActivitiesBySubsector: Record<string, ActivityInput[]> = {
  "Crop farming and horticulture": [
    ["cultivation", "Growing field crops and harvesting produce", "make"],
    ["horticulture", "Growing fruit, vegetables, flowers or nursery plants", "make"],
    ["crop-post-harvest", "Sorting, grading or storing harvested crops", "services"],
    ["crop-seed-saving", "Producing or conditioning farm seeds", "make"],
  ],
  "Animal husbandry and dairy farming": [
    ["breeding", "Breeding or raising dairy animals", "make"],
    ["dairy-farming", "Milking animals and selling raw milk", "make"],
    ["dairy-feed", "Producing fodder or animal feed on the farm", "make"],
    ["dairy-post-harvest", "Collecting, chilling or storing raw milk", "services"],
  ],
  "Poultry and livestock": [
    ["breeding", "Breeding poultry or livestock", "make"],
    ["poultry-rearing", "Rearing poultry or livestock for sale", "make"],
    ["egg-production", "Producing and sorting eggs", "make"],
    ["livestock-products", "Producing wool, hides or other animal products", "make"],
  ],
  "Fisheries and aquaculture": [
    ["fishing", "Catching fish or other aquatic animals", "make"],
    ["aquaculture", "Raising fish or other aquatic species in farms", "make"],
    ["fish-hatchery", "Operating a fish or shrimp hatchery", "make"],
    ["processing", "Cleaning, chilling or processing fish and seafood", "make"],
  ],
  "Forestry and plantations": [
    ["forestry-plantations", "Growing trees or plantation crops", "make"],
    ["timber-harvesting", "Harvesting timber or other forest products", "make"],
    ["forest-nursery", "Growing seedlings for forestry or plantations", "make"],
    ["forest-support", "Providing forestry management or conservation services", "services"],
  ],
  "Agricultural support services": [
    ["agri-services", "Providing ploughing, harvesting or farm machinery services", "services"],
    ["irrigation-services", "Providing irrigation or water-management services", "services"],
    ["soil-testing", "Testing soil or advising on crop inputs", "services"],
    ["post-harvest-services", "Providing crop grading, drying or storage services", "services"],
  ],
  "Seeds, fertilisers and agricultural inputs": [
    ["seed-production", "Producing, processing or packing seeds", "make"],
    ["fertilizer-production", "Manufacturing or blending fertilisers", "make"],
    ["agri-trading", "Selling seeds, fertilisers or crop-protection inputs", "trade"],
    ["agri-input-distribution", "Distributing agricultural inputs to retailers", "trade"],
  ],
};

const miningActivitiesBySubsector: Record<string, ActivityInput[]> = {
  "Coal and mineral mining": [
    ["extraction", "Extracting coal or other non-metallic minerals", "make"],
    ["coal-washing", "Washing, grading or sizing coal", "make"],
    ["mine-beneficiation", "Beneficiating mined minerals", "make"],
    ["mine-site-services", "Providing on-site mining support services", "services"],
  ],
  "Metal ore mining": [
    ["extraction", "Mining iron, manganese or other metal ores", "make"],
    ["mineral-processing", "Crushing, screening or beneficiating metal ore", "make"],
    ["ore-refining", "Refining or concentrating metal-bearing ore", "make"],
    ["mineral-trading", "Trading mined ore or concentrates", "trade"],
  ],
  "Stone, sand and aggregates": [
    ["quarrying", "Quarrying stone, sand or gravel", "make"],
    ["aggregate-crushing", "Crushing and screening construction aggregates", "make"],
    ["stone-cutting", "Cutting or dressing quarried stone", "make"],
    ["aggregate-trading", "Selling sand, stone or aggregates", "trade"],
  ],
  "Petroleum and natural gas extraction": [
    ["extraction", "Extracting crude petroleum or natural gas", "make"],
    ["oilfield-drilling", "Drilling or servicing oil and gas wells", "services"],
    ["gas-processing", "Processing or conditioning natural gas", "make"],
    ["pipeline-services", "Providing field or pipeline support services", "services"],
  ],
  "Mining support services": [
    ["mining-exploration", "Surveying or exploring mineral deposits", "services"],
    ["mining-drilling", "Providing drilling, blasting or boring services", "services"],
    ["mining-equipment", "Repairing or maintaining mining equipment", "services"],
    ["mine-site-services", "Providing mine-site operations support", "services"],
  ],
};

const tradeActivitiesBySubsector: Record<string, ActivityInput[]> = {
  "Grocery, FMCG and supermarkets": [
    ["food-retail", "Retailing food, groceries or beverages", "trade"],
    ["fmcg-retail", "Retailing household or personal-care goods", "trade"],
    ["food-wholesale", "Wholesaling packaged food or beverages", "trade"],
    ["food-distribution", "Distributing food or grocery products", "trade"],
  ],
  "Clothing and footwear": [
    ["clothing-retail", "Retailing clothing, garments or footwear", "trade"],
    ["clothing-wholesale", "Wholesaling garments or footwear", "trade"],
    ["clothing-distribution", "Distributing apparel to shops or resellers", "trade"],
    ["clothing-online", "Selling apparel through an online channel", "trade"],
  ],
  "Jewellery and accessories": [
    ["jewellery-retail", "Retailing jewellery, watches or accessories", "trade"],
    ["jewellery-wholesale", "Wholesaling jewellery or accessories", "trade"],
    ["jewellery-distribution", "Distributing jewellery to retailers", "trade"],
    ["jewellery-online", "Selling jewellery through an online channel", "trade"],
  ],
  "Electronics and appliances": [
    ["electronics-retail", "Retailing electronic devices or appliances", "trade"],
    ["electronics-wholesale", "Wholesaling electronics or appliances", "trade"],
    ["electronics-distribution", "Distributing electronics to retailers", "trade"],
    ["electronics-online", "Selling electronics through an online channel", "trade"],
  ],
  "Pharmaceutical and medical retail": [
    ["dispensing", "Dispensing prescription or over-the-counter medicines", "trade"],
    ["medical-device-retail", "Retailing medical devices or health products", "trade"],
    ["pharma-wholesale", "Wholesaling medicines to authorised buyers", "trade"],
    ["pharma-distribution", "Distributing medicines to pharmacies or hospitals", "trade"],
  ],
  "Hardware and construction materials": [
    ["hardware-retail", "Retailing tools, hardware or building materials", "trade"],
    ["hardware-wholesale", "Wholesaling construction materials", "trade"],
    ["hardware-distribution", "Distributing building supplies to retailers", "trade"],
    ["hardware-online", "Selling hardware through an online channel", "trade"],
  ],
  "Automotive sales and spare parts": [
    ["vehicle-retail", "Retailing new or used motor vehicles", "trade"],
    ["vehicle-wholesale", "Wholesaling vehicles or automotive parts", "trade"],
    ["spare-parts", "Retailing vehicle parts or accessories", "trade"],
    ["vehicle-distribution", "Distributing vehicles or parts to dealers", "trade"],
  ],
  "Agricultural commodities": [
    ["agri-commodity-retail", "Retailing agricultural produce or commodities", "trade"],
    ["agri-commodity-wholesale", "Wholesaling crops, grains or other produce", "trade"],
    ["agri-commodity-commission", "Trading produce as an agent or commission merchant", "trade"],
    ["agri-commodity-storage", "Storing or grading agricultural commodities", "services"],
  ],
  "Furniture and stationery": [
    ["furniture-retail", "Retailing furniture or furnishings", "trade"],
    ["stationery-retail", "Retailing stationery, books or office supplies", "trade"],
    ["furniture-wholesale", "Wholesaling furniture or office supplies", "trade"],
    ["furniture-distribution", "Distributing furnishings to retailers", "trade"],
  ],
  "General merchandise": [
    ["general-retail", "Retailing mixed household or general goods", "trade"],
    ["general-wholesale", "Wholesaling mixed consumer goods", "trade"],
    ["general-distribution", "Distributing mixed goods to retailers", "trade"],
    ["general-online", "Selling general merchandise through an online channel", "trade"],
  ],
  "Wholesale distributors and dealers": [
    ["wholesale", "Selling goods wholesale to businesses", "trade"],
    ["distribution", "Distributing goods to retailers or dealers", "trade"],
    ["import-export", "Importing or exporting goods", "trade"],
    ["e-commerce", "Selling goods through an online channel", "trade"],
  ],
};

const constructionActivitiesBySubsector: Record<string, ActivityInput[]> = {
  "Residential construction": [
    ["construction", "Building houses or residential buildings", "make"],
    ["residential-contracting", "Taking residential construction contracts", "services"],
    ["residential-renovation", "Renovating or extending homes", "services"],
    ["residential-installation", "Installing building systems in homes", "services"],
  ],
  "Commercial and industrial construction": [
    ["construction", "Building commercial or industrial premises", "make"],
    [
      "industrial-contracting",
      "Taking commercial or industrial construction contracts",
      "services",
    ],
    ["industrial-installation", "Installing building services or equipment", "services"],
    ["industrial-renovation", "Renovating commercial or industrial premises", "services"],
  ],
  "Roads, bridges and highways": [
    ["infrastructure", "Building roads or highways", "make"],
    ["bridge-construction", "Building or repairing bridges and flyovers", "make"],
    ["roadworks", "Resurfacing or widening roads", "make"],
    ["road-maintenance", "Maintaining roads or highway infrastructure", "services"],
  ],
  "Railways and infrastructure projects": [
    ["railway-construction", "Building railway tracks or stations", "make"],
    ["railway-bridges", "Building railway bridges or tunnels", "make"],
    ["railway-systems", "Installing railway signalling or power systems", "services"],
    ["infrastructure-contracting", "Taking railway or infrastructure contracts", "services"],
  ],
  "Electrical and plumbing contractors": [
    ["electrical-contracting", "Carrying out electrical contracting", "services"],
    ["plumbing-contracting", "Carrying out plumbing contracting", "services"],
    ["installation", "Installing or upgrading building systems", "services"],
    ["maintenance", "Maintaining electrical or plumbing systems", "services"],
  ],
  "Painting and interior finishing": [
    ["painting", "Painting buildings or interiors", "services"],
    ["interior-finishing", "Providing interior finishing", "services"],
    ["renovation", "Renovating or refurbishing interiors", "services"],
    ["contracting", "Taking on finishing or renovation contracts", "services"],
  ],
  "Civil engineering and specialised contractors": [
    ["civil-engineering", "Carrying out civil engineering works", "make"],
    ["contracting", "Taking on specialised construction contracts", "services"],
    ["earthworks", "Carrying out excavation or earthworks", "make"],
    ["installation", "Installing specialist building or utility systems", "services"],
  ],
  "Demolition and site preparation": [
    ["demolition", "Demolishing buildings or structures", "make"],
    ["site-preparation", "Preparing or clearing construction sites", "services"],
    ["earthworks", "Carrying out excavation or earthworks", "make"],
    ["waste-removal", "Removing demolition or site waste", "services"],
  ],
};

const activityOverrides: Record<string, Record<string, ActivityInput[]>> = {
  agriculture: agricultureActivitiesBySubsector,
  mining: miningActivitiesBySubsector,
  manufacturing: manufacturingActivitiesBySubsector,
  "real-estate": realEstateActivitiesBySubsector,
  construction: constructionActivitiesBySubsector,
  trade: tradeActivitiesBySubsector,
  transport: {
    "Warehousing and cold storage": [
      ["storage", "Storing goods in a warehouse or cold store", "services"],
      ["handling", "Handling or packing stored goods", "services"],
      ["freight", "Transporting goods to or from storage", "services"],
      ["logistics", "Managing warehouse or distribution logistics", "services"],
    ],
    "Courier and parcel delivery": [
      ["delivery", "Delivering parcels or documents", "services"],
      ["collection", "Collecting parcels for delivery", "services"],
      ["distribution", "Sorting and distributing shipments", "services"],
      ["logistics", "Managing courier or delivery networks", "services"],
    ],
  },
  healthcare: {
    "Diagnostic laboratories": [
      ["diagnostics", "Conducting diagnostic tests", "services"],
      ["sample-collection", "Collecting or processing medical samples", "services"],
      ["laboratory-research", "Providing laboratory research services", "services"],
      ["diagnostic-products", "Selling diagnostic products or kits", "trade"],
    ],
  },
  personal: {
    "Vehicle repair and servicing": [
      ["vehicle-repair", "Repairing or servicing vehicles", "services"],
      ["vehicle-maintenance", "Providing routine vehicle maintenance", "services"],
      ["spare-parts", "Selling vehicle parts or accessories", "trade"],
      ["vehicle-diagnostics", "Providing vehicle inspection or diagnostics", "services"],
    ],
  },
};

function toBusinessActivities(entries: ActivityInput[]): BusinessActivity[] {
  return entries.map(([id, label, category]) => ({ id, label, category }));
}

export function getBusinessActivities(sector: string, subsector: string): BusinessActivity[] {
  const validSubsectors = COMPLIANCE_SUBSECTORS[sector as keyof typeof COMPLIANCE_SUBSECTORS] ?? [];
  if (!validSubsectors.includes(subsector)) return [];

  const sectorActivities = activitiesBySector[sector] ?? activitiesBySector.other;
  const subsectorActivities = activityOverrides[sector]?.[subsector];
  if (activeSectorIds.has(sector) && !subsectorActivities) return [];
  return toBusinessActivities(subsectorActivities ?? sectorActivities);
}
