export type TradeAgreementStatus = "active" | "signed" | "check" | "no-fta";
export type TradeFlow = "export" | "import";

export interface CountrySpecificDocument {
  id: string;
  name: string;
  cost: string;
  linkLabel: string;
  linkUrl: string;
}

export interface TradeMarketGuide {
  id: string;
  name: string;
  flag: string;
  status: TradeAgreementStatus;
  statusLabel: string;
  statusNote: string;
  textileSummary: string;
  generalSummary: string;
  textileDocument?: CountrySpecificDocument;
  websites: { label: string; url: string }[];
}

export const TRADE_MARKET_GUIDES: TradeMarketGuide[] = [
  {
    id: "uk",
    name: "United Kingdom",
    flag: "🇬🇧",
    status: "active",
    statusLabel: "Active",
    statusNote: "India–UK agreement in force since 15 July 2026.",
    textileSummary: "Eligible apparel may get lower customs duties under the agreement.",
    generalSummary: "Eligible goods may get lower customs duties under the agreement.",
    textileDocument: {
      id: "textile-label",
      name: "Textile fibre-content label",
      cost: "Label and testing costs vary",
      linkLabel: "Label rules",
      linkUrl: "https://www.gov.uk/guidance/textile-labelling",
    },
    websites: [
      {
        label: "UK–India trade agreement",
        url: "https://www.gov.uk/government/collections/uk-india-trade-deal",
      },
      { label: "UK Trade Tariff", url: "https://www.gov.uk/trade-tariff" },
    ],
  },
  {
    id: "switzerland",
    name: "Switzerland",
    flag: "🇨🇭",
    status: "active",
    statusLabel: "Active",
    statusNote: "India–EFTA agreement in force since 1 October 2025.",
    textileSummary: "Eligible apparel may get preferential duties under the India–EFTA agreement.",
    generalSummary: "Eligible goods may get preferential duties under the India–EFTA agreement.",
    websites: [
      {
        label: "India–EFTA agreement",
        url: "https://www.efta.int/trade-relations/free-trade-network/india",
      },
      {
        label: "Swiss customs tariff",
        url: "https://www.bazg.admin.ch/bazg/en/home/information-individuals/travel-and-purchases--allowances-and-duty-free-limits/importation-into-switzerland/customs-tariff---tares.html",
      },
    ],
  },
  {
    id: "norway",
    name: "Norway",
    flag: "🇳🇴",
    status: "active",
    statusLabel: "Active",
    statusNote: "India–EFTA agreement in force since 1 October 2025.",
    textileSummary: "Eligible apparel may get preferential duties under the India–EFTA agreement.",
    generalSummary: "Eligible goods may get preferential duties under the India–EFTA agreement.",
    websites: [
      {
        label: "India–EFTA agreement",
        url: "https://www.efta.int/trade-relations/free-trade-network/india",
      },
      {
        label: "Norwegian Customs tariff",
        url: "https://www.toll.no/en/corporate/import/customs-tariff/",
      },
    ],
  },
  {
    id: "uae",
    name: "United Arab Emirates",
    flag: "🇦🇪",
    status: "active",
    statusLabel: "Active",
    statusNote: "India–UAE CEPA in force since 1 May 2022.",
    textileSummary: "Eligible apparel may get lower UAE customs duties under CEPA.",
    generalSummary: "Eligible goods may get lower UAE customs duties under CEPA.",
    websites: [
      {
        label: "India–UAE information (MEA)",
        url: "https://www.mea.gov.in/Portal/ForeignRelation/India-UAE_Bilateral_Brief.pdf",
      },
      { label: "UAE CEPA information", url: "https://www.moet.gov.ae/en/cepa" },
    ],
  },
  {
    id: "new-zealand",
    name: "New Zealand",
    flag: "🇳🇿",
    status: "active",
    statusLabel: "Active",
    statusNote: "New Zealand–India FTA in force since 20 October 2026.",
    textileSummary: "Eligible apparel may get preferential duties under the FTA.",
    generalSummary: "Eligible goods may get preferential duties under the FTA.",
    websites: [
      {
        label: "New Zealand–India FTA",
        url: "https://www.mfat.govt.nz/en/trade/free-trade-agreements/free-trade-agreements-in-force/new-zealand-india-free-trade-agreement",
      },
      {
        label: "New Zealand Customs tariff",
        url: "https://www.customs.govt.nz/business/tariffs/tariff-finder/",
      },
    ],
  },
  {
    id: "oman",
    name: "Oman",
    flag: "🇴🇲",
    status: "check",
    statusLabel: "Check latest status",
    statusNote: "Confirm the current agreement status before claiming any tariff preference.",
    textileSummary: "Check the latest official trade notice before pricing apparel.",
    generalSummary: "Check the latest official trade notice before pricing goods.",
    websites: [
      { label: "Embassy of India in Oman", url: "https://www.indemb-oman.gov.in/" },
      { label: "Oman Customs", url: "https://www.customs.gov.om/" },
    ],
  },
  {
    id: "eu",
    name: "European Union",
    flag: "🇪🇺",
    status: "signed",
    statusLabel: "Signed · not in force",
    statusNote: "The EU–India FTA was signed on 16 December 2026; it is not yet in force.",
    textileSummary: "EU fibre-content labels are required; the signed FTA is not yet in force.",
    generalSummary: "Do not claim an EU–India FTA tariff preference until it enters into force.",
    textileDocument: {
      id: "textile-label",
      name: "EU textile fibre-content label",
      cost: "Label and translation costs vary",
      linkLabel: "Label rules",
      linkUrl:
        "https://europa.eu/youreurope/business/product-rules-compliance/textiles-and-footwear/textile-label/index_en.htm",
    },
    websites: [
      {
        label: "EU–India agreement status",
        url: "https://policy.trade.ec.europa.eu/eu-trade-relationships-country-and-region/countries-and-regions/india/eu-india-agreements_en",
      },
      { label: "EU Access2Markets", url: "https://trade.ec.europa.eu/access-to-markets/en/home" },
    ],
  },
  {
    id: "usa",
    name: "United States",
    flag: "🇺🇸",
    status: "no-fta",
    statusLabel: "No FTA in force confirmed",
    statusNote: "No India–US FTA in force is listed by USTR; this does not rule out discussions.",
    textileSummary: "US textile labels are required; no India–US FTA preference is confirmed.",
    generalSummary: "No India–US FTA preference is confirmed.",
    textileDocument: {
      id: "textile-label",
      name: "US textile fibre-content and origin label",
      cost: "Label and testing costs vary",
      linkLabel: "Label rules",
      linkUrl:
        "https://www.ftc.gov/business-guidance/resources/threading-your-way-through-labeling-requirements-under-textile-wool-acts",
    },
    websites: [
      {
        label: "USTR free trade agreements",
        url: "https://ustr.gov/trade-agreements/free-trade-agreements",
      },
      { label: "US tariff lookup", url: "https://hts.usitc.gov/" },
    ],
  },
  {
    id: "canada",
    name: "Canada",
    flag: "🇨🇦",
    status: "no-fta",
    statusLabel: "No FTA in force confirmed",
    statusNote: "No India FTA in force is listed by Canada; this does not rule out discussions.",
    textileSummary:
      "Canadian textile labels are required; no India–Canada FTA preference is confirmed.",
    generalSummary: "No India–Canada FTA preference is confirmed.",
    textileDocument: {
      id: "textile-label",
      name: "Canadian textile fibre-content label",
      cost: "Label costs vary",
      linkLabel: "Label rules",
      linkUrl: "https://laws-lois.justice.gc.ca/eng/regulations/C.R.C.,_c._1551/",
    },
    websites: [
      {
        label: "Canada trade agreements",
        url: "https://www.international.gc.ca/trade-commerce/trade-agreements-accords-commerciaux/agr-acc/index.aspx?lang=eng",
      },
      {
        label: "Canada Customs Tariff",
        url: "https://www.cbsa-asfc.gc.ca/trade-commerce/tariff-tarif/menu-eng.html",
      },
    ],
  },
];

export function getMarketSummary(market: TradeMarketGuide, sector: string): string {
  return /textile|apparel/i.test(sector) ? market.textileSummary : market.generalSummary;
}

export function getMarketDocuments(
  market: TradeMarketGuide,
  flow: TradeFlow,
  sector: string,
): CountrySpecificDocument[] {
  if (flow !== "export" || !/textile|apparel/i.test(sector) || !market.textileDocument) return [];
  return [market.textileDocument];
}
