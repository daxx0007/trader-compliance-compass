import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ChevronDown, FileSpreadsheet, FileText, MessageCircle, Share2 } from "lucide-react";

import {
  COMPLIANCE_METADATA,
  DEFAULT_PROFILE,
  getApplicableDocuments,
  getChecklistItems,
  TRADE_PAPERWORK,
  type BusinessProfile,
  type ChecklistItem,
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
  "40-150": "40l-1.5cr",
  "150-500": "1.5-5cr",
  gt500: "above-5cr",
};
const PAPERWORK_HISTORY_KEY = "__kagjaatView";
type PaperworkHistoryState = {
  __kagjaatView?: { session: string; view: "form" | "documents" };
};

function buildWhatsAppMessage(
  items: ChecklistItem[],
  documents: ReturnType<typeof getApplicableDocuments>,
  tradeDocuments: TradePaperwork | null,
): string {
  const sections = items.map(
    (item) => `${item.title}\n${item.documents.map((document) => `• ${document}`).join("\n")}`,
  );
  if (documents.length) {
    sections.push(
      `Other documents and checks\n${documents
        .map((document) => `• ${document.name}: ${document.plain}`)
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
  tradeDocuments: TradePaperwork | null,
  tradeFlow: TradeFlow | "",
  sector: string,
): void {
  const rows = [
    ["Paperwork", "Documents / checks", "Estimated cost", "Approximate time", "Official websites"],
    ...items.map((item) => [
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
      [document.authority, document.link].filter(Boolean).join(": ") || "Confirm official source",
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
  const documents = useMemo(
    () => (intakeProfile ? getApplicableDocuments(intakeProfile) : []),
    [intakeProfile],
  );
  const activeTradeFlow: TradeFlow | null = tradeFlow || null;
  const tradeDocuments = activeTradeFlow ? TRADE_PAPERWORK[activeTradeFlow] : null;
  const shareMessage = buildWhatsAppMessage(items, documents, tradeDocuments);
  function finishSetup(intake: IntakeProfile) {
    setIntakeProfile({
      ...intake,
      has: [...intake.has],
    });
    setProfile({
      entityType: ownershipLabels[intake.ownership] ?? intake.ownership,
      sector: sectorLabels[intake.sector] ?? intake.sector,
      activity: {
        make: "Manufacture only",
        trade: "Sell only",
        both: "Manufacture and sell",
        services: "Services",
      }[intake.activity],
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
      <header className="portal-topbar">
        <Link className="portal-wordmark" to="/" aria-label="Kagjaat home">
          <span className="wordmark-text">Kagjaat</span>
          <span className="brand-tagline">“A clear start for your business.”</span>
        </Link>
      </header>

      {!isDashboard ? (
        <IntakeForm key={intakeKey} initialProfile={intakeProfile} onSubmit={finishSetup} />
      ) : (
        <main className="paperwork-layout">
          <div className="paperwork-heading">
            <div>
              <span className="eyebrow">YOUR PAPERWORK LIST</span>
              <h1>Documents to get ready</h1>
              <p>
                These are the major documents commonly needed for your answers, based on official
                government sources. This is not official documentation; confirm current requirements
                with the relevant authority.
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

          <section className="paperwork-list" aria-label="Documents to prepare">
            {items.length ? (
              items.map((item) => <RequirementCard key={item.id} item={item} />)
            ) : (
              <p className="empty-paperwork">
                No registration documents match these answers right now.
              </p>
            )}
          </section>

          <section className="catalog-section" aria-labelledby="catalog-documents-title">
            <div className="catalog-heading">
              <h2 id="catalog-documents-title">Common and sector-specific documents</h2>
              <p className="catalog-note">
                {COMPLIANCE_METADATA.data_status} This catalog is for {COMPLIANCE_METADATA.state}.
                Confirm applicability and current requirements with the authority before acting.
                Links may be homepages rather than application pages.
              </p>
            </div>
            {documents.length ? (
              <div className="paperwork-list">
                {documents.map((document) => (
                  <ComplianceDocumentCard key={document.id} document={document} />
                ))}
              </div>
            ) : (
              <p className="catalog-note">
                The uploaded catalog is available for West Bengal businesses only.
              </p>
            )}
          </section>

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
                <TradePaperworkCard paperwork={tradeDocuments} />
                <section className="trade-markets" aria-labelledby="trade-markets-title">
                  <div className="trade-markets-heading">
                    <h3 id="trade-markets-title">Trade agreements and country-specific checks</h3>
                    <p>
                      Status checked against official sources on 20 December 2026. Only additional
                      country-specific documents are listed below.
                    </p>
                  </div>
                  <div className="trade-market-list">
                    {TRADE_MARKET_GUIDES.map((market) => (
                      <TradeMarketCard
                        key={market.id}
                        market={market}
                        flow={activeTradeFlow}
                        sector={profile.sector}
                      />
                    ))}
                  </div>
                </section>
              </>
            )}
          </section>

          <p className="paperwork-disclaimer">
            These are planning estimates, not guaranteed processing times. Authorities may ask for
            more documents or take longer to review an application.
          </p>
        </main>
      )}
      <footer className="portal-footer">
        <span>Kagjaat</span>
        <span>A clear start for your business.</span>
      </footer>
    </div>
  );
}

function ComplianceDocumentCard({
  document,
}: {
  document: ReturnType<typeof getApplicableDocuments>[number];
}) {
  const levelLabel =
    document.level === "must"
      ? COMPLIANCE_METADATA.levels.must
      : document.level === "optional"
        ? COMPLIANCE_METADATA.levels.optional
        : COMPLIANCE_METADATA.levels.check;

  return (
    <details className="paperwork-card">
      <summary className="paperwork-card-summary">
        <div className="paperwork-card-heading">
          <div>
            <h3>{document.name}</h3>
            <p>{document.plain}</p>
          </div>
          <span className="catalog-level">{levelLabel}</span>
        </div>
        <ChevronDown className="paperwork-chevron" size={20} aria-hidden="true" />
      </summary>
      <div className="paperwork-card-content">
        {document.note && <p className="paperwork-detail">{document.note}</p>}
        <div className="paperwork-meta">
          <p>
            <strong>Authority</strong>
            <span>{document.authority ?? "Not listed in the draft data"}</span>
          </p>
          {document.link && (
            <div>
              <strong>Official link</strong>
              <a href={document.link} target="_blank" rel="noreferrer">
                {document.authority ?? "Open official site"}
              </a>
            </div>
          )}
        </div>
      </div>
    </details>
  );
}

function RequirementCard({ item }: { item: ChecklistItem }) {
  return (
    <details className="paperwork-card">
      <summary className="paperwork-card-summary">
        <div className="paperwork-card-heading">
          <div>
            <h2>{item.title}</h2>
            <p>{item.summary}</p>
          </div>
        </div>
        <ChevronDown className="paperwork-chevron" size={20} aria-hidden="true" />
      </summary>
      <div className="paperwork-card-content">
        <h3 className="paperwork-section-title">Things required</h3>
        <ul className="paperwork-documents">
          {item.documents.map((document) => (
            <li key={document}>{document}</li>
          ))}
        </ul>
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
    </details>
  );
}

function TradePaperworkCard({ paperwork }: { paperwork: TradePaperwork }) {
  return (
    <details className="paperwork-card trade-paperwork-card">
      <summary className="paperwork-card-summary">
        <div className="paperwork-card-heading">
          <div>
            <h3>{paperwork.title}</h3>
            <p>{paperwork.note}</p>
          </div>
        </div>
        <ChevronDown className="paperwork-chevron" size={20} aria-hidden="true" />
      </summary>
      <div className="paperwork-card-content">
        <h3 className="paperwork-section-title">Things required</h3>
        <ul className="paperwork-documents">
          {paperwork.documents.map((document) => (
            <li key={document}>{document}</li>
          ))}
        </ul>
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
    </details>
  );
}

function TradeMarketCard({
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
    <details className="trade-market-card">
      <summary className="trade-market-summary">
        <span className="trade-market-flag" aria-hidden="true">
          {market.flag}
        </span>
        <span className="trade-market-name">{market.name}</span>
        <span className={`trade-status trade-status-${market.status}`}>{market.statusLabel}</span>
        <ChevronDown className="paperwork-chevron" size={18} aria-hidden="true" />
      </summary>
      <div className="trade-market-content">
        <p className="trade-market-status-note">{market.statusNote}</p>
        <p className="trade-market-benefit">{getMarketSummary(market, sector)}</p>
        <h4>
          {action} {market.name}
        </h4>
        {documents.length > 0 && (
          <>
            <h5>Additional documents</h5>
            <ul className="trade-market-documents">
              {documents.map((document) => (
                <li className="trade-market-document" key={document.id}>
                  <span>{document.name}</span>
                  <span className="trade-market-document-cost">{document.cost}</span>
                  <a href={document.linkUrl} target="_blank" rel="noreferrer">
                    {document.linkLabel}
                  </a>
                </li>
              ))}
            </ul>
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
    </details>
  );
}
