import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  FileCheck2,
  FileText,
  MapPin,
  Printer,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  DEFAULT_PROFILE,
  getChecklistItems,
  type BusinessProfile,
  type ChecklistGroup,
  type ChecklistItem,
} from "@/lib/compliance-catalog";
import { readSavedPortal, savePortal } from "@/lib/portal-storage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Trader Paperwork Portal | Your business checklist" },
      {
        name: "description",
        content: "A simple, private starter checklist for your business paperwork.",
      },
      { property: "og:title", content: "Trader Paperwork Portal" },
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

const steps = [
  { title: "Business basics", note: "Tell us what your business is called." },
  { title: "What you do", note: "We’ll shape the starter list around your work." },
  { title: "Your scale", note: "A few details help us surface useful checks." },
  { title: "Where you trade", note: "Set your location and export plans." },
];

const entityTypes = ["Proprietorship", "Partnership", "LLP", "Company"];
const sectors = ["Apparel", "Food processing", "Handicrafts", "Other"];
const businessStages = ["Planning", "Recently started", "Growing"];
const groupTabs: { id: "all" | ChecklistGroup; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "must-do", label: "Must do" },
  { id: "do-later", label: "Do later" },
  { id: "benefits", label: "Benefits" },
];

function Index() {
  const [profile, setProfile] = useState<BusinessProfile>(DEFAULT_PROFILE);
  const [isDashboard, setIsDashboard] = useState(false);
  const [step, setStep] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>(["business-proof"]);
  const [activeGroup, setActiveGroup] = useState<"all" | ChecklistGroup>("all");

  useEffect(() => {
    const saved = readSavedPortal();
    if (saved) {
      setProfile(saved.profile);
      setCompletedIds(saved.completedIds);
      setIsDashboard(true);
    }
  }, []);

  const items = useMemo(() => getChecklistItems(profile), [profile]);
  const visibleItems = activeGroup === "all" ? items : items.filter((item) => item.group === activeGroup);
  const completedCount = items.filter((item) => completedIds.includes(item.id)).length;
  const progress = items.length === 0 ? 0 : Math.round((completedCount / items.length) * 100);
  const stepInfo = steps[step] ?? steps[0]!;

  function updateProfile<K extends keyof BusinessProfile>(key: K, value: BusinessProfile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  function finishSetup() {
    savePortal(profile, completedIds);
    setIsDashboard(true);
  }

  function toggleComplete(itemId: string) {
    const next = completedIds.includes(itemId)
      ? completedIds.filter((id) => id !== itemId)
      : [...completedIds, itemId];
    setCompletedIds(next);
    savePortal(profile, next);
  }

  function toggleExpanded(itemId: string) {
    setExpandedIds((current) =>
      current.includes(itemId) ? current.filter((id) => id !== itemId) : [...current, itemId],
    );
  }

  function startEditing() {
    setStep(0);
    setIsDashboard(false);
  }

  return (
    <div className="portal-shell">
      <header className="portal-topbar">
        <a className="portal-wordmark" href="/" aria-label="Trader Paperwork Portal home">
          <span className="wordmark-text">trader<span>paperwork</span></span>
          <span className="wordmark-caption">PORTAL</span>
        </a>
        <div className="topbar-right">
          <span className="privacy-pill"><ShieldCheck size={15} aria-hidden="true" /> Saved on this device</span>
          {isDashboard && (
            <button className="button button-outline print-button" type="button" onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" /> Print checklist
            </button>
          )}
        </div>
      </header>

      {!isDashboard ? (
        <main className="wizard-layout">
          <section className="wizard-card" aria-labelledby="setup-title">
            <div className="wizard-intro">
              <span className="eyebrow"><Sparkles size={14} aria-hidden="true" /> YOUR FIRST STEP</span>
              <h1 id="setup-title">Let’s set up your business profile</h1>
              <p>Answer a few quick questions. We’ll turn them into a simple paperwork checklist.</p>
            </div>

            <div className="step-progress-wrap">
              <div className="step-progress-copy"><span>STEP {step + 1} OF {steps.length}</span><span>{stepInfo.title}</span></div>
              <div className="step-progress-track" role="progressbar" aria-label="Profile setup progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((step + 1) / steps.length) * 100)}>
                <span style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
              </div>
            </div>

            <div className="question-area">
              <div className="question-heading">
                <span className="question-number">0{step + 1}</span>
                <div><h2>{stepInfo.title}</h2><p>{stepInfo.note}</p></div>
              </div>

              {step === 0 && (
                <div className="question-fields">
                  <label className="field-label" htmlFor="business-name">Business name <span>Optional for now</span></label>
                  <input id="business-name" className="text-input" value={profile.businessName} placeholder="e.g. North Star Garments" onChange={(event) => updateProfile("businessName", event.target.value)} />
                  <fieldset className="choice-fieldset">
                    <legend>Business type</legend>
                    <div className="choice-grid choice-grid-four">
                      {entityTypes.map((option) => <ChoiceButton key={option} selected={profile.entityType === option} onClick={() => updateProfile("entityType", option)}>{option}</ChoiceButton>)}
                    </div>
                  </fieldset>
                </div>
              )}

              {step === 1 && (
                <div className="question-fields">
                  <fieldset className="choice-fieldset">
                    <legend>Sector</legend>
                    <div className="choice-grid choice-grid-two">
                      {sectors.map((option) => <ChoiceButton key={option} selected={profile.sector === option} onClick={() => updateProfile("sector", option)}>{option}</ChoiceButton>)}
                    </div>
                  </fieldset>
                  <label className="field-label" htmlFor="business-activity">Main activity</label>
                  <input id="business-activity" className="text-input" value={profile.activity} placeholder="e.g. Garment manufacturing" onChange={(event) => updateProfile("activity", event.target.value)} />
                  <p className="field-hint">The starter catalogue is focused on West Bengal apparel. Other choices still get the general checklist.</p>
                </div>
              )}

              {step === 2 && (
                <div className="question-fields">
                  <div className="field-row">
                    <label className="field-label" htmlFor="worker-count">Number of workers <span>Approximate</span></label>
                    <input id="worker-count" className="text-input" type="number" min="0" value={profile.workerCount} onChange={(event) => updateProfile("workerCount", Math.max(0, Number(event.target.value) || 0))} />
                  </div>
                  <div className="field-row">
                    <label className="field-label" htmlFor="turnover">Annual turnover <span>Approximate, ₹</span></label>
                    <input id="turnover" className="text-input" inputMode="decimal" value={profile.turnover} placeholder="e.g. 25 lakh" onChange={(event) => updateProfile("turnover", event.target.value)} />
                  </div>
                  <fieldset className="choice-fieldset">
                    <legend>Business stage</legend>
                    <div className="choice-grid choice-grid-three">
                      {businessStages.map((option) => <ChoiceButton key={option} selected={profile.businessStage === option} onClick={() => updateProfile("businessStage", option)}>{option}</ChoiceButton>)}
                    </div>
                  </fieldset>
                </div>
              )}

              {step === 3 && (
                <div className="question-fields">
                  <div className="field-row">
                    <label className="field-label" htmlFor="state">State</label>
                    <input id="state" className="text-input" value={profile.state} onChange={(event) => updateProfile("state", event.target.value)} />
                  </div>
                  <div className="field-row">
                    <label className="field-label" htmlFor="district">City or district <span>Optional</span></label>
                    <input id="district" className="text-input" value={profile.district} placeholder="e.g. Howrah" onChange={(event) => updateProfile("district", event.target.value)} />
                  </div>
                  <fieldset className="choice-fieldset">
                    <legend>Do you plan to export?</legend>
                    <div className="choice-grid choice-grid-two">
                      <ChoiceButton selected={profile.exports} onClick={() => updateProfile("exports", true)}>Yes, or already do</ChoiceButton>
                      <ChoiceButton selected={!profile.exports} onClick={() => updateProfile("exports", false)}>Not yet</ChoiceButton>
                    </div>
                  </fieldset>
                  {profile.exports && (
                    <div className="field-row">
                      <label className="field-label" htmlFor="destinations">Export destinations <span>Optional</span></label>
                      <input id="destinations" className="text-input" value={profile.destinations} placeholder="e.g. Bangladesh, UAE" onChange={(event) => updateProfile("destinations", event.target.value)} />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="wizard-footer">
              {step > 0 ? <button className="button button-quiet" type="button" onClick={() => setStep((current) => Math.max(0, current - 1))}><ArrowLeft size={16} aria-hidden="true" /> Back</button> : <span className="footer-note">No account needed</span>}
              {step < steps.length - 1 ? (
                <button className="button button-primary" type="button" onClick={() => setStep((current) => Math.min(steps.length - 1, current + 1))}>Continue <ArrowRight size={16} aria-hidden="true" /></button>
              ) : (
                <button className="button button-primary" type="button" onClick={finishSetup}>Build my checklist <ArrowRight size={16} aria-hidden="true" /></button>
              )}
            </div>
          </section>

          <aside className="wizard-aside">
            <div className="aside-icon"><FileCheck2 size={22} aria-hidden="true" /></div>
            <p className="eyebrow">A CALMER WAY TO START</p>
            <h2>One clear next step at a time.</h2>
            <p className="aside-copy">Your answers help us sort the paperwork that may matter to your business—without making you dig through a long list first.</p>
            <div className="aside-points">
              <div><span className="point-icon"><Check size={14} aria-hidden="true" /></span><span>Relevant starter documents</span></div>
              <div><span className="point-icon"><Check size={14} aria-hidden="true" /></span><span>Progress saved on this device</span></div>
              <div><span className="point-icon"><Check size={14} aria-hidden="true" /></span><span>Items needing confirmation are marked</span></div>
            </div>
            <div className="starter-scope"><MapPin size={16} aria-hidden="true" /><span>Starter setup: <strong>West Bengal · Apparel</strong></span></div>
          </aside>
        </main>
      ) : (
        <main className="dashboard-layout">
          <div className="dashboard-heading">
            <div>
              <span className="eyebrow">YOUR BUSINESS PAPERWORK</span>
              <h1>{profile.businessName.trim() ? `A clearer start for ${profile.businessName.trim()}` : "Your business essentials"}</h1>
              <p>A practical starter checklist shaped by your answers. Confirm official requirements before applying.</p>
            </div>
            <button className="button button-outline edit-button" type="button" onClick={startEditing}>Edit answers</button>
          </div>

          <div className="dashboard-grid">
            <section className="checklist-column" aria-label="Your paperwork checklist">
              <div className="progress-card">
                <div className="progress-topline">
                  <div className="progress-icon"><ClipboardCheck size={19} aria-hidden="true" /></div>
                  <div className="progress-copy"><span className="eyebrow">YOUR PROGRESS</span><strong>{completedCount} of {items.length} items checked off</strong></div>
                  <span className="progress-percent">{progress}%</span>
                </div>
                <div className="checklist-progress-track" role="progressbar" aria-label="Checklist completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div>
                <p className="progress-footnote">Start with the business proof pack, then review what applies to your plans.</p>
              </div>

              <div className="checklist-tools">
                <div><h2>Your checklist</h2><p>{items.length} starter items based on your profile</p></div>
                <div className="filter-tabs" role="tablist" aria-label="Filter checklist items">
                  {groupTabs.map((tab) => <button key={tab.id} className={`filter-tab ${activeGroup === tab.id ? "is-active" : ""}`} type="button" role="tab" aria-selected={activeGroup === tab.id} onClick={() => setActiveGroup(tab.id)}>{tab.label}{tab.id !== "all" && <span>{items.filter((item) => item.group === tab.id).length}</span>}</button>)}
                </div>
              </div>

              {groupTabs.slice(1).map((tab) => {
                const groupItems = visibleItems.filter((item) => item.group === tab.id);
                if (groupItems.length === 0) return null;
                return (
                  <section className="checklist-section" key={tab.id} aria-label={tab.label}>
                    <div className="section-heading"><h3>{tab.label}</h3><span>{groupItems.length} {groupItems.length === 1 ? "item" : "items"}</span></div>
                    <div className="item-stack">{groupItems.map((item) => <ChecklistCard key={item.id} item={item} completed={completedIds.includes(item.id)} expanded={expandedIds.includes(item.id)} onToggleComplete={() => toggleComplete(item.id)} onToggleExpanded={() => toggleExpanded(item.id)} />)}</div>
                  </section>
                );
              })}

              <div className="verify-note"><ShieldCheck size={17} aria-hidden="true" /><p><strong>Good to know</strong> — this is a starter guide, not legal advice. Fees, thresholds and exact document lists can change; check with the relevant official authority before filing.</p></div>
            </section>

            <aside className="dashboard-aside" aria-label="Business profile summary">
              <section className="profile-card">
                <div className="side-card-heading"><div className="profile-avatar">{(profile.businessName.trim()[0] ?? profile.entityType[0] ?? "B").toUpperCase()}</div><div><span className="eyebrow">YOUR PROFILE</span><h2>{profile.businessName.trim() || "Your business"}</h2></div></div>
                <div className="profile-details">
                  <ProfileRow icon={<FileText size={15} aria-hidden="true" />} label="Business type" value={profile.entityType} />
                  <ProfileRow icon={<Sparkles size={15} aria-hidden="true" />} label="Sector" value={profile.sector} />
                  <ProfileRow icon={<MapPin size={15} aria-hidden="true" />} label="Location" value={[profile.district, profile.state].filter(Boolean).join(", ")} />
                  <ProfileRow icon={<ClipboardCheck size={15} aria-hidden="true" />} label="Workers" value={String(profile.workerCount)} />
                </div>
                <button className="profile-edit-link" type="button" onClick={startEditing}>Update business details <ArrowRight size={15} aria-hidden="true" /></button>
              </section>

              <section className="next-step-card">
                <div className="next-step-icon"><FileText size={18} aria-hidden="true" /></div>
                <span className="eyebrow">A GOOD PLACE TO BEGIN</span>
                <h2>Gather your business proof pack</h2>
                <p>Having your identity, business and address papers together makes later applications easier.</p>
                <button className="next-step-link" type="button" onClick={() => {
                  setActiveGroup("must-do");
                  setExpandedIds((current) => current.includes("business-proof") ? current : [...current, "business-proof"]);
                }}>See the document list <ArrowRight size={15} aria-hidden="true" /></button>
              </section>

              <p className="local-save-note"><ShieldCheck size={15} aria-hidden="true" /> Your profile and checklist are stored only in this browser.</p>
            </aside>
          </div>
        </main>
      )}
      <footer className="portal-footer"><span>Trader Paperwork Portal</span><span>Built for a clearer first step.</span></footer>
    </div>
  );
}

function ChoiceButton({ children, selected, onClick }: { children: string; selected: boolean; onClick: () => void }) {
  return <button className={`choice-button ${selected ? "is-selected" : ""}`} type="button" aria-pressed={selected} onClick={onClick}>{children}{selected && <Check size={15} aria-hidden="true" />}</button>;
}

function ChecklistCard({ item, completed, expanded, onToggleComplete, onToggleExpanded }: {
  item: ChecklistItem;
  completed: boolean;
  expanded: boolean;
  onToggleComplete: () => void;
  onToggleExpanded: () => void;
}) {
  return (
    <article className={`checklist-item ${completed ? "is-complete" : ""}`}>
      <div className="item-main-row">
        <button className="completion-toggle" type="button" aria-label={completed ? `Mark ${item.title} incomplete` : `Mark ${item.title} complete`} aria-pressed={completed} onClick={onToggleComplete}>{completed && <Check size={14} aria-hidden="true" />}</button>
        <div className="item-copy"><div className="item-title-line"><h4>{item.title}</h4><span className={`item-badge ${item.badgeTone}`}>{item.badge}</span></div><p>{item.summary}</p></div>
        <button className="expand-toggle" type="button" aria-label={`${expanded ? "Hide" : "Show"} details for ${item.title}`} aria-expanded={expanded} onClick={onToggleExpanded}>{expanded ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}</button>
      </div>
      {expanded && (
        <div className="item-details">
          <p className="detail-description">{item.detail}</p>
          <div className="document-list-heading">Documents to gather</div>
          <ul>{item.documents.map((document) => <li key={document}><span className="document-bullet"><Check size={11} aria-hidden="true" /></span>{document}</li>)}</ul>
          <p className="next-action"><strong>Next step:</strong> {item.nextStep}</p>
        </div>
      )}
    </article>
  );
}

function ProfileRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="profile-row"><span className="profile-row-icon">{icon}</span><span className="profile-row-label">{label}</span><strong>{value || "Not added"}</strong></div>;
}
