import type { BusinessProfile } from "@/lib/compliance-catalog";

export interface BusinessBenefit {
  id: string;
  title: string;
  description: string;
  website: string;
  websiteLabel: string;
}

export function getBusinessBenefits(profile: BusinessProfile): BusinessBenefit[] {
  const activity = profile.activity.toLocaleLowerCase();
  const isManufacturer = /manufactur|\bmake\b/.test(activity);
  const sellerType = isManufacturer
    ? "manufacturer"
    : /service/.test(activity)
      ? "service provider"
      : /sell|trad/.test(activity)
        ? "trader"
        : "business";

  const benefits: BusinessBenefit[] = [
    {
      id: "udyam",
      title: "Udyam Registration",
      description:
        "Free MSME registration may help eligible businesses access support; registration itself is not a grant.",
      website: "https://udyamregistration.gov.in/",
      websiteLabel: "Official Udyam portal",
    },
    {
      id: "cgtmse",
      title: "Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE)",
      description:
        "Eligible businesses can ask participating lenders about government-backed credit guarantees; lending decisions remain with the lender.",
      website: "https://www.cgtmse.in/Home/VS/3",
      websiteLabel: "Official CGTMSE information",
    },
    {
      id: "gem",
      title: "Government e-Marketplace (GeM)",
      description: `As a ${sellerType}, list eligible goods or services for government buyers; orders are not guaranteed.`,
      website: "https://gem.gov.in/",
      websiteLabel: "Official GeM portal",
    },
    {
      id: "samadhaan",
      title: "Delayed-payment support",
      description:
        "Eligible micro and small businesses can seek help resolving delayed payments; Udyam and other rules apply.",
      website: "https://samadhaan.msme.gov.in/",
      websiteLabel: "Official MSME Samadhaan portal",
    },
  ];

  if (isManufacturer) {
    benefits.push({
      id: "zed",
      title: "Zero Defect Zero Effect (ZED) Certification",
      description:
        "Manufacturers can explore MSME quality and environmental certification support, subject to eligibility.",
      website: "https://zed.msme.gov.in/",
      websiteLabel: "Official ZED programme",
    });
  }

  benefits.push({
    id: "msme-schemes",
    title: "More government schemes",
    description: `Browse current Ministry of MSME programmes for your ${profile.sector || "business"} activities in ${profile.state || "your state"}.`,
    website: "https://msme.gov.in/",
    websiteLabel: "Ministry of MSME",
  });

  if (profile.state.trim().toLocaleLowerCase() === "west bengal") {
    benefits.push({
      id: "west-bengal-services",
      title: "West Bengal single-window business services",
      description:
        "Check state business approvals; local trade licences may still go through your local authority.",
      website: "https://silpasathi.wb.gov.in/",
      websiteLabel: "Official Silpasathi portal",
    });
  }

  return benefits;
}
