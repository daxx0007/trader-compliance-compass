import { useEffect, useMemo, useRef, useState, useId, type ReactNode } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  Clock3,
  Factory,
  FileSpreadsheet,
  FileText,
  Landmark,
  MapPin,
  MessageCircle,
  Share2,
  Sparkles,
  Store,
  type LucideIcon,
} from "lucide-react";

import {
  COMPLIANCE_METADATA,
  COMPLIANCE_SECTORS,
  DEFAULT_PROFILE,
  getApplicableDocuments,
  getApplicableSectorApprovals,
  getChecklistItems,
  TRADE_PAPERWORK,
  type BusinessProfile,
  type ChecklistItem,
  type SectorApproval,
  type TradePaperwork,
} from "@/lib/compliance-catalog";
import {
  getMarketDocuments,
  getMarketSummary,
  TRADE_MARKET_GUIDES,
  type TradeFlow,
  type TradeMarketGuide,
} from "@/lib/trade-market-guides";
import IntakeForm, { type Profile as IntakeProfile } from "@/components/ui/IntakeForm";
import IntakeAnswersSummary from "@/components/IntakeAnswersSummary";
import { getBusinessBenefits } from "@/lib/business-benefits";

const businessBenefitIcons: Record<string, LucideIcon> = {
  udyam: BadgeCheck,
  cgtmse: Landmark,
  gem: Store,
  samadhaan: Clock3,
  zed: Factory,
  "msme-schemes": BriefcaseBusiness,
  "west-bengal-services": MapPin,
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kagjaat | Your business paperwork" },
      {
        name: "description",
        content: "A simple, private starter checklist for your business paperwork.",
      },
      { property: "og:title", content: "Kagjaat" },
      {
        property: "og:description",
        content: "Get a clearer first step for your business paperwork.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ownershipLabels: Record<string, string> = {
  prop: "Sole proprietor",

  partner: "Partnership",
  llp: "LLP",
  company: "Company",
};
const sectorLabels: Record<string, string> = {
  manufacturing: "Manufacturing",
  retail: "Retail & wholesale",
  food: "Food & beverages",
  agri: "Agriculture",
  apparel: "Textiles & apparel",
  construction: "Construction",
  transport: "Transport & logistics",
  it: "IT & software",
  healthcare: "Healthcare",
  professional: "Professional services",
  other: "Other or not listed",
};
const workerCounts: Record<string, number> = {
  "0": 0,
  "1-9": 1,
  "10-19": 10,
  "20-49": 20,
  "50+": 50,
};
const turnoverBands: Record<string, string> = {
  lt20: "under-20l",
  "20-40": "20-40l",
  "40-100": "40l-1cr",
  "100-150": "1-1.5cr",
  "150-500": "1.5-5cr",
  gt500: "above-5cr",
};
const PAPERWORK_HISTORY_KEY = "__kagjaatView";
const CHECKLIST_COVERED_DOCUMENTS: Record<string, string[]> = {
  "gst-review": ["gst", "gst_optional"],
  "local-permissions": ["trade_licence"],
  esi: ["esi"],
  epf: ["epf"],
  iec: ["iec"],
  "factory-check": ["factory_licence"],
};
type PaperworkHistoryState = {
  __kagjaatView?: { session: string; view: "form" | "documents" };
};

function getDocumentLinks(
  document: ReturnType<typeof getApplicableDocuments>[number],
): { label: string; url: string }[] {
  return [
    ...(document.link
      ? [{ label: document.authority ?? "Official application portal", url: document.link }]
      : []),
    ...(document.links ?? []),
  ];
}

function buildWhatsAppMessage(
  items: ChecklistItem[],
  documents: ReturnType<typeof getApplicableDocuments>,
  approvals: SectorApproval[],
  tradeDocuments: TradePaperwork | null,
): string {
  const earlyItems = items.filter((item) => item.id !== "factory-check");
  const delayedItems = items.filter((item) => item.id === "factory-check");
  const sections = earlyItems.map(
    (item) => `${item.title}\n${item.documents.map((document) => `• ${document}`).join("\n")}`,
  );
  if (documents.length) {
    sections.push(
      `Other documents and checks\n${documents
        .map((document) => {
          const links = getDocumentLinks(document)
            .map((link) => `${link.label}: ${link.url}`)
            .join("; ");
          return `• ${document.name}: ${document.plain}${links ? `\n  ${links}` : ""}`;
        })
        .join("\n")}`,
    );
  }
  if (delayedItems.length) {
    sections.push(
      delayedItems
        .map(
          (item) =>
            `${item.title}\n${item.documents.map((document) => `• ${document}`).join("\n")}`,
        )
        .join("\n\n"),
    );
  }
  if (approvals.length) {
    sections.push(
      `Sector approvals and official links\n${approvals
        .map(
          (approval) =>
            `• ${approval.name}: ${approval.links.map((link) => `${link.label} ${link.url}`).join("; ")}`,
        )
        .join("\n")}`,
    );
  }
  if (tradeDocuments) {
    sections.push(
      `${tradeDocuments.title}\n${tradeDocuments.documents.map((document) => `• ${document}`).join("\n")}`,
    );
  }
  return ["Paperwork documents to prepare:", ...sections].join("\n\n");
}

function downloadSpreadsheet(
  items: ChecklistItem[],
  documents: ReturnType<typeof getApplicableDocuments>,
  approvals: SectorApproval[],
  tradeDocuments: TradePaperwork | null,
  tradeFlow: TradeFlow | "",
  sector: string,
): void {
  const earlyItems = items.filter((item) => item.id !== "factory-check");
  const delayedItems = items.filter((item) => item.id === "factory-check");
  const rows = [
    ["Paperwork", "Documents / checks", "Estimated cost", "Approximate time", "Official websites"],
    ...earlyItems.map((item) => [
      item.title,
      item.documents.join("; "),
      "See official portal for current fees",
      item.estimatedDays,
      item.websites.map((website) => `${website.label}: ${website.url}`).join("; "),
    ]),
    ...documents.map((document) => [
      document.name,
      document.plain,
      document.cost ?? "See official portal for current fees",
      document.days ? `${document.days} days` : "Confirm with authority",
      getDocumentLinks(document)
        .map((link) => `${link.label}: ${link.url}`)
        .join("; ") || "Confirm official source",
    ]),
    ...delayedItems.map((item) => [
      item.title,
      item.documents.join("; "),
      "See official portal for current fees",
      item.estimatedDays,
      item.websites.map((website) => `${website.label}: ${website.url}`).join("; "),
    ]),
    ...approvals.map((approval) => [
      approval.name,
      `${approval.when}. ${approval.trigger}`,
      "See official portal for current fees",
      "Confirm with the relevant authority",
      approval.links.map((link) => `${link.label}: ${link.url}`).join("; "),
    ]),
    ...(tradeDocuments
      ? [
          [
            tradeDocuments.title,
            tradeDocuments.documents.join("; "),
            "Fees and customs charges vary",
            tradeDocuments.estimatedDays,
            tradeDocuments.websites.map((website) => `${website.label}: ${website.url}`).join("; "),
          ],
        ]
      : []),
    ...(tradeDocuments && tradeFlow
      ? TRADE_MARKET_GUIDES.flatMap((market) =>
          getMarketDocuments(market, tradeFlow, sector).map((document) => [
            `${tradeFlow === "export" ? "Selling to" : "Buying from"} ${market.name}`,
            document.name,
            document.cost,
            "—",
            `${document.linkLabel}: ${document.linkUrl}`,
          ]),
        )
      : []),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "kagjaat-paperwork.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Index() {
  const router = useRouter();
  const [profile, setProfile] = useState<BusinessProfile>(DEFAULT_PROFILE);
  const [intakeProfile, setIntakeProfile] = useState<IntakeProfile | null>(null);
  const [isDashboard, setIsDashboard] = useState(false);
  const [intakeKey, setIntakeKey] = useState(0);
  const [tradeFlow, setTradeFlow] = useState<"" | "export" | "import">("");
  const historySession = useRef<string | null>(null);

  useEffect(() => {
    const session = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    historySession.current = session;
    const restoreView = (event: PopStateEvent) => {
      const state = event.state as PaperworkHistoryState | null;
      const marker = state?.[PAPERWORK_HISTORY_KEY];
      setIsDashboard(marker?.session === session && marker.view === "documents");
    };
    window.addEventListener("popstate", restoreView);
    return () => window.removeEventListener("popstate", restoreView);
  }, []);

  function recordHistoryView(view: "form" | "documents", replace = false) {
    const session = historySession.current;
    if (!session) return;
    const state = {
      ...router.history.location.state,
      [PAPERWORK_HISTORY_KEY]: { session, view },
    };
    if (replace) {
      router.history.replace(router.history.location.href, state);
    } else {
      router.history.push(router.history.location.href, state);
    }
  }

  const items = useMemo(() => getChecklistItems(profile), [profile]);
  const essentialDocuments = items.find((item) => item.id === "business-proof");
  const checklistItems = items.filter((item) => item.id !== "business-proof");
  const earlyChecklistItems = checklistItems.filter((item) => item.id !== "factory-check");
  const delayedChecklistItems = checklistItems.filter((item) => item.id === "factory-check");
  const applicableDocuments = useMemo(
    () => (intakeProfile ? getApplicableDocuments(intakeProfile) : []),
    [intakeProfile],
  );
  const documents = applicableDocuments.filter(
    (document) =>
      !items.some((item) => CHECKLIST_COVERED_DOCUMENTS[item.id]?.includes(document.id)),
  );
  const approvals = useMemo(
    () =>
      intakeProfile
        ? getApplicableSectorApprovals(
            intakeProfile.sectors,
            intakeProfile.state,
            {
              sectorSelections: intakeProfile.sectorSelections,
              workers: intakeProfile.workers,
              machines: intakeProfile.machines,
              sales: intakeProfile.sales,
              interstate: intakeProfile.interstate,
              exporting: intakeProfile.export,
              has: intakeProfile.has,
            },
            items,
            documents,
          )
        : [],
    [intakeProfile, items, documents],
  );
  const selectedSectorLabel = intakeProfile
    ? intakeProfile.sectors
        .map((sector) => COMPLIANCE_SECTORS.find((item) => item.id === sector)?.label ?? sector)
        .join(", ")
    : profile.sector;
  const activeTradeFlow: TradeFlow | null = tradeFlow || null;
  const tradeDocuments = activeTradeFlow ? TRADE_PAPERWORK[activeTradeFlow] : null;
  const catalogListCount =
    earlyChecklistItems.length +
    (essentialDocuments ? 1 : 0) +
    documents.length +
    delayedChecklistItems.length +
    approvals.length;
  const totalListCount = checklistItems.length + catalogListCount + (tradeDocuments ? 1 : 0);
  const shareMessage = buildWhatsAppMessage(items, documents, approvals, tradeDocuments);
  function finishSetup(intake: IntakeProfile) {
    setIntakeProfile({
      ...intake,
      has: [...intake.has],
    });
    setProfile({
      entityType: ownershipLabels[intake.ownership] ?? intake.ownership,
      sector: intake.sectorSelections
        .map((selection) =>
          [
            COMPLIANCE_SECTORS.find((item) => item.id === selection.sector)?.label ??
              sectorLabels[selection.sector] ??
              selection.sector,
            selection.subsector,
          ]
            .filter(Boolean)
            .join(" — "),
        )
        .join("; "),
      activity:
        {
          make: "Manufacture",
          trade: "Sell",
          both: "Manufacture and sell",
          services: "Services",
        }[intake.activity] ?? intake.activity,
      activityDetail: intake.activityDetail,
      workerCount: workerCounts[intake.workers] ?? 0,
      turnover: turnoverBands[intake.sales] ?? "",
      interstateSales: intake.interstate,
      machines: intake.machines,
      has: intake.has,
      businessStage: "Planning",
      state: intake.state,
      district: intake.district,
      exports: intake.export,
      imports: false,
      destinations: "",
    });
    setTradeFlow(intake.export ? "export" : "");
    recordHistoryView("documents");
    setIsDashboard(true);
  }

  function startEditing() {
    recordHistoryView("form", true);
    setIntakeKey((current) => current + 1);
    setIsDashboard(false);
  }

  return (
    <div className="portal-shell">
      {isDashboard && (
        <header className="portal-topbar">
          <Link className="portal-wordmark" to="/" aria-label="Kagjaat home">
            <span className="wordmark-text">Kagjaat</span>
            <span className="brand-tagline">Sahi कागज़. Sahi Shuruaat.</span>
          </Link>
        </header>
      )}

      {!isDashboard ? (
        <IntakeForm key={intakeKey} initialProfile={intakeProfile} onSubmit={finishSetup} />
      ) : (
        <main className="paperwork-layout">
          <div className="paperwork-heading">
            <div>
              <span className="eyebrow">YOUR PAPERWORK LIST</span>
              <h1>Documents to get ready ({totalListCount} checklists)</h1>
              <p>
                These are the major documents commonly needed for your answers, based on official
                government sources. This is not official documentation; confirm current requirements
                with the relevant authority. Follow the numbered lists in order.
              </p>
            </div>
            <div className="paperwork-actions">
              <details className="share-menu">
                <summary className="button button-outline">
                  <Share2 size={16} aria-hidden="true" /> Share / download
                </summary>
                <div className="share-actions">
                  <a
                    className="share-action"
                    href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={16} aria-hidden="true" /> Share list on WhatsApp
                  </a>
                  <button className="share-action" type="button" onClick={() => window.print()}>
                    <FileText size={16} aria-hidden="true" /> Save as PDF
                  </button>
                  <button
                    className="share-action"
                    type="button"
                    onClick={() =>
                      downloadSpreadsheet(
                        items,
                        documents,
                        approvals,
                        tradeDocuments,
                        tradeFlow,
                        profile.sector,
                      )
                    }
                  >
                    <FileSpreadsheet size={16} aria-hidden="true" /> Download Excel spreadsheet
                    (CSV)
                  </button>
                </div>
              </details>
              <button className="button button-outline" type="button" onClick={startEditing}>
                Edit answers
              </button>
            </div>
          </div>

          {intakeProfile && <IntakeAnswersSummary profile={intakeProfile} />}

          <section className="catalog-section" aria-labelledby="catalog-documents-title">
            <div className="catalog-heading">
              <h2 id="catalog-documents-title">Documents and registrations ({catalogListCount})</h2>
            </div>
            <div className="paperwork-list">
              {earlyChecklistItems.map((item, index) => (
                <RequirementCard key={item.id} item={item} number={index + 1} />
              ))}
              {essentialDocuments && (
                <RequirementCard
                  item={essentialDocuments}
                  number={earlyChecklistItems.length + 1}
                />
              )}
              {documents.map((document, index) => (
                <ComplianceDocumentCard
                  key={document.id}
                  document={document}
                  number={earlyChecklistItems.length + (essentialDocuments ? 1 : 0) + index + 1}
                />
              ))}
              {documents.length === 0 && (
                <p className="catalog-note">
                  No sector-specific document checks are listed for this selection yet. The catalog
                  is currently limited to {COMPLIANCE_METADATA.state}.
                </p>
              )}
            </div>
            {delayedChecklistItems.map((item, index) => (
              <RequirementCard
                key={item.id}
                item={item}
                number={
                  earlyChecklistItems.length +
                  (essentialDocuments ? 1 : 0) +
                  documents.length +
                  index +
                  1
                }
              />
            ))}
            {approvals.length > 0 && (
              <>
                <h3 className="catalog-subheading">Additional approvals ({approvals.length})</h3>
                <div className="paperwork-list">
                  {approvals.map((approval, index) => (
                    <SectorApprovalCard
                      key={approval.id}
                      approval={approval}
                      number={
                        earlyChecklistItems.length +
                        (essentialDocuments ? 1 : 0) +
                        documents.length +
                        delayedChecklistItems.length +
                        index +
                        1
                      }
                    />
                  ))}
                </div>
              </>
            )}
          </section>

          {intakeProfile?.export && (
            <section
              className={`trade-paperwork-picker ${tradeDocuments ? "has-trade-docs" : ""}`}
              aria-labelledby="trade-paperwork-title"
            >
              <h2 id="trade-paperwork-title">Export or import paperwork</h2>
              <label htmlFor="trade-flow">Choose a list</label>
              <select
                id="trade-flow"
                className="text-input"
                value={tradeFlow}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  const nextFlow = value === "export" || value === "import" ? value : "";
                  setTradeFlow(nextFlow);
                  setProfile((current) => ({ ...current, imports: nextFlow === "import" }));
                }}
              >
                <option value="">Select export or import</option>
                <option value="export">Export paperwork</option>
                <option value="import">Import paperwork</option>
              </select>
              {activeTradeFlow && tradeDocuments && (
                <>
                  <TradePaperworkCard
                    paperwork={tradeDocuments}
                    number={checklistItems.length + catalogListCount + 1}
                  />
                  <section className="trade-markets" aria-labelledby="trade-markets-title">
                    <div className="trade-markets-heading">
                      <h3 id="trade-markets-title">Trade agreements and country-specific checks</h3>
                      <p>
                        Status checked against official sources on 20 December 2026. Only additional
                        country-specific documents are listed below.
                      </p>
                    </div>
                    <TradeMarketSelector flow={activeTradeFlow} sector={profile.sector} />
                  </section>
                </>
              )}
            </section>
          )}

          <section className="benefits-explorer" aria-labelledby="benefits-title">
            <div className="benefits-explorer-heading">
              <h2 id="benefits-title">Benefits worth having</h2>
              <p>
                Discover official governmental programs and services that may help your business
                grow.
              </p>
            </div>
            <div className="benefits-grid">
              {getBusinessBenefits(profile).map((benefit) => {
                const Icon = businessBenefitIcons[benefit.id] ?? Sparkles;
                return (
                  <article className="benefit-card" key={benefit.id}>
                    <div className="benefit-card-top">
                      <span className="benefit-icon" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.8} />
                      </span>
                      <span className="benefit-category">Official programme</span>
                    </div>
                    <h3>{benefit.title}</h3>
                    <p>{benefit.description}</p>
                    <a href={benefit.website} target="_blank" rel="noreferrer">
                      {benefit.websiteLabel}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  </article>
                );
              })}
            </div>
          </section>

          <p className="paperwork-disclaimer">
            These are planning estimates, not guaranteed processing times. Authorities may ask for
            more documents or take longer to review an application.
          </p>
        </main>
      )}
      {isDashboard && (
        <footer className="portal-footer">
          <span>Kagjaat</span>
          <span>Sahi कागज़. Sahi Shuruaat.</span>
        </footer>
      )}
    </div>
  );
}

function SectorApprovalCard({ approval, number }: { approval: SectorApproval; number: number }) {
  return (
    <PaperworkDialogCard title={approval.name} summary={approval.when} number={number}>
      <div className="paperwork-card-content">
        <p className="paperwork-detail">{approval.trigger}</p>
        <div className="paperwork-meta">
          <div>
            <strong>Official application and checklist links</strong>
            {approval.links.map((link) => (
              <a
                key={`${approval.id}-${link.label}`}
                href={link.url}
                target="_blank"
                rel="noreferrer"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </PaperworkDialogCard>
  );
}

function ComplianceDocumentCard({
  document,
  number,
}: {
  document: ReturnType<typeof getApplicableDocuments>[number];
  number: number;
}) {
  const officialLinks = getDocumentLinks(document);
  const levelLabel =
    document.level === "must"
      ? COMPLIANCE_METADATA.levels.must
      : document.level === "optional"
        ? COMPLIANCE_METADATA.levels.optional
        : COMPLIANCE_METADATA.levels.check;

  return (
    <PaperworkDialogCard
      title={document.name}
      summary={document.plain}
      number={number}
      level={levelLabel}
    >
      <div className="paperwork-card-content">
        {document.note && <p className="paperwork-detail">{document.note}</p>}
        <div className="paperwork-meta">
          <p>
            <strong>Authority</strong>
            <span>{document.authority ?? "Not listed in the draft data"}</span>
          </p>
          {officialLinks.length > 0 && (
            <div>
              <strong>Official application or information</strong>
              {officialLinks.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </PaperworkDialogCard>
  );
}

function RequirementCard({ item, number }: { item: ChecklistItem; number: number }) {
  return (
    <PaperworkDialogCard title={item.title} summary={item.summary} number={number}>
      <div className="paperwork-card-content">
        <h3 className="paperwork-section-title">Things required</h3>
        <ol className="paperwork-documents">
          {item.documents.map((document) => (
            <li key={document}>{document}</li>
          ))}
        </ol>
        <p className="paperwork-detail">{item.detail}</p>
        {item.id === "iec" && item.websites[0] && (
          <a
            className="paperwork-apply-link"
            href={item.websites[0].url}
            target="_blank"
            rel="noreferrer"
          >
            Apply for IEC on the official DGFT portal
          </a>
        )}
        <div className="paperwork-meta">
          <p>
            <strong>Approximate time</strong>
            <span>{item.estimatedDays}</span>
          </p>
          <div>
            <strong>Official website</strong>
            {item.websites.map((website) => (
              <a key={website.url} href={website.url} target="_blank" rel="noreferrer">
                {website.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </PaperworkDialogCard>
  );
}

function TradePaperworkCard({ paperwork, number }: { paperwork: TradePaperwork; number: number }) {
  return (
    <PaperworkDialogCard title={paperwork.title} summary={paperwork.note} number={number}>
      <div className="paperwork-card-content">
        <h3 className="paperwork-section-title">Things required</h3>
        <ol className="paperwork-documents">
          {paperwork.documents.map((document) => (
            <li key={document}>{document}</li>
          ))}
        </ol>
        <div className="paperwork-meta">
          <p>
            <strong>Approximate time</strong>
            <span>{paperwork.estimatedDays}</span>
          </p>
          <div>
            <strong>Official websites</strong>
            {paperwork.websites.map((website) => (
              <a key={website.url} href={website.url} target="_blank" rel="noreferrer">
                {website.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </PaperworkDialogCard>
  );
}

function PaperworkDialogCard({
  title,
  summary,
  number,
  level,
  children,
}: {
  title: string;
  summary: string;
  number: number;
  level?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const closeDialog = () => {
    setOpen(false);
    window.setTimeout(() => openerRef.current?.focus(), 0);
  };

  return (
    <>
      <article className="paperwork-card">
        <button
          ref={openerRef}
          type="button"
          className="paperwork-card-summary"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
        >
          <span className="paperwork-number" aria-hidden="true">
            {number}
          </span>
          <span className="paperwork-card-heading">
            <span>
              <span className="paperwork-card-title">{title}</span>
              <span className="paperwork-card-summary-text">{summary}</span>
            </span>
            {level && <span className="catalog-level">{level}</span>}
          </span>
        </button>
      </article>
      {open && (
        <div
          className="paperwork-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <section
            className="paperwork-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            <div className="paperwork-dialog-header">
              <h2 id={titleId}>{title}</h2>
              <button
                ref={closeRef}
                type="button"
                className="paperwork-dialog-close"
                onClick={closeDialog}
              >
                Back
              </button>
            </div>
            {children}
          </section>
        </div>
      )}
    </>
  );
}

function TradeMarketSelector({ flow, sector }: { flow: TradeFlow; sector: string }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedMarket = TRADE_MARKET_GUIDES.find((market) => market.id === selectedId);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!selectedMarket) return;
    closeButtonRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(null);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [selectedMarket]);

  const closeDialog = () => {
    setSelectedId(null);
    window.setTimeout(() => openerRef.current?.focus(), 0);
  };

  return (
    <div className="trade-market-selector">
      <div className="trade-market-country-list" aria-label="Choose a country">
        {TRADE_MARKET_GUIDES.map((market) => (
          <button
            type="button"
            key={market.id}
            className={`trade-market-country ${selectedId === market.id ? "is-selected" : ""}`}
            aria-pressed={selectedId === market.id}
            onClick={(event) => {
              openerRef.current = event.currentTarget;
              setSelectedId(market.id);
            }}
          >
            <span className="trade-market-flag" aria-hidden="true">
              {market.flag}
            </span>
            <span className="trade-market-name">{market.name}</span>
          </button>
        ))}
      </div>
      {selectedMarket && (
        <div
          className="trade-market-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <section
            className="trade-market-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="trade-market-dialog-title"
          >
            <div className="trade-market-dialog-header">
              <div>
                <span className="trade-market-dialog-flag" aria-hidden="true">
                  {selectedMarket.flag}
                </span>
                <h4 id="trade-market-dialog-title">{selectedMarket.name}</h4>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                className="trade-market-dialog-close"
                onClick={closeDialog}
              >
                Back
              </button>
            </div>
            <TradeMarketDetails market={selectedMarket} flow={flow} sector={sector} />
          </section>
        </div>
      )}
    </div>
  );
}

function TradeMarketDetails({
  market,
  flow,
  sector,
}: {
  market: TradeMarketGuide;
  flow: TradeFlow;
  sector: string;
}) {
  const action = flow === "export" ? "Selling to" : "Buying from";
  const documents = getMarketDocuments(market, flow, sector);
  return (
    <div className="trade-market-content">
      <p className="trade-market-status-note">{market.statusNote}</p>
      <p className="trade-market-benefit">{getMarketSummary(market, sector)}</p>
      <h4>
        {action} {market.name}
      </h4>
      {documents.length > 0 && (
        <>
          <h5>Additional documents</h5>
          <ol className="trade-market-documents">
            {documents.map((document) => (
              <li className="trade-market-document" key={document.id}>
                <span>{document.name}</span>
                <span className="trade-market-document-cost">{document.cost}</span>
                <a href={document.linkUrl} target="_blank" rel="noreferrer">
                  {document.linkLabel}
                </a>
              </li>
            ))}
          </ol>
        </>
      )}
      <div className="trade-market-sources">
        <strong>Agreement status sources</strong>
        {market.websites.map((website) => (
          <a key={website.url} href={website.url} target="_blank" rel="noreferrer">
            {website.label}
          </a>
        ))}
      </div>
    </div>
  );
}
