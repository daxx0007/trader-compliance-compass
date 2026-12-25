import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  ChevronDown,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useState } from "react";

import {
  COMPLIANCE_SECTORS,
  COMPLIANCE_SUBSECTORS,
  WEST_BENGAL_DISTRICTS,
} from "@/lib/compliance-catalog";

// ---------- Types ----------
export type Profile = {
  state: string;
  district: string;
  ownership: string;
  sector: string;
  sectors: string[];
  sectorSelections: {
    sector: string;
    subsector: string;
    activities: { id: string; label: string; category: "make" | "trade" | "both" | "services" }[];
  }[];
  subsector: string;
  activity: "make" | "trade" | "both" | "services";
  activityId: string;
  activityIds: string[];
  activityDetail: string;
  activityDetails: string[];
  workers: string;
  machines: boolean | null;
  sales: string;
  interstate: boolean;
  has: string[];
  export: boolean;
};

type Opt = { id: string; label: string; hint?: string; disabled?: boolean };
type FormActivity = "" | Profile["activity"];
const EMPTY_PROFILE: Omit<Profile, "activity"> & { activity: FormActivity } = {
  state: "West Bengal",
  district: "",
  ownership: "",
  sector: "",
  sectors: [],
  sectorSelections: [],
  subsector: "",
  activity: "",
  activityId: "",
  activityIds: [],
  activityDetail: "",
  activityDetails: [],
  workers: "",
  machines: null,
  sales: "",
  interstate: false,
  has: [],
  export: false,
};

// ---------- Options ----------
const STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

const OWNERSHIP: Opt[] = [
  { id: "prop", label: "Sole proprietor", hint: "Owned & run by one person" },
  { id: "partner", label: "Partnership", hint: "Two or more partners" },
  { id: "llp", label: "LLP", hint: "Limited liability partnership" },
  { id: "company", label: "Company", hint: "Private or public limited" },
];

const SECTORS: Opt[] = COMPLIANCE_SECTORS;
const SECTOR_IDS = new Set(SECTORS.map((sector) => sector.id));

const WORKERS: Opt[] = [
  { id: "0", label: "Just me", hint: "0 employees" },
  { id: "1-9", label: "1 – 9", hint: "Small team" },
  { id: "10-19", label: "10 – 19", hint: "ESI range" },
  { id: "20-49", label: "20 – 49", hint: "EPF range" },
  { id: "50+", label: "50+", hint: "Larger unit" },
];

const SALES: Opt[] = [
  { id: "lt20", label: "Below ₹20 lakh" },
  { id: "20-40", label: "₹20 to 40 lakh" },
  { id: "40-100", label: "₹40 lakh to 1 crore" },
  { id: "100-150", label: "₹1 crore to 1.5 crore" },
  { id: "150-500", label: "₹1.5 to 5 crore" },
  { id: "gt500", label: "Above ₹5 crore" },
];

const STEPS = [
  { id: 0, label: "Location", desc: "State & district", icon: MapPin },
  { id: 1, label: "Business", desc: "Ownership & sector", icon: Briefcase },
  { id: 2, label: "Scale & Sales", desc: "Team, revenue & reach", icon: Users },
];

// ---------- Plain-word GST hint (limits: verify on gst.gov.in) ----------
function gstHint(sales: string, interstate: boolean | null, activity: string): string {
  if (!sales) return "";
  if (interstate === true)
    return "Inter-state goods sales can affect GST registration. Services, exceptions and sales channels have different rules; check your case on the GST portal.";
  if (interstate === null)
    return "Thresholds vary by goods or services, state, inter-state sales and sales channel. Answer the next question to narrow this note.";
  if (activity === "services")
    return sales === "lt20"
      ? "Often below the usual service threshold, but exceptions and state rules may require registration earlier. Verify current rules."
      : "GST registration generally applies above the usual service threshold. State, service type and exceptions can change the answer.";
  if (sales === "lt20")
    return "Often below the usual GST threshold. Exceptions, state rules and sales channels can require registration earlier.";
  if (sales === "20-40")
    return "Some goods businesses may qualify for a threshold up to ₹40 lakh, while services commonly use a ₹20 lakh threshold. State, business type and exceptions matter.";
  if (sales === "40-100")
    return "GST registration generally applies above the usual goods threshold. Some businesses may qualify for the composition scheme; verify current limits.";
  if (sales === "100-150")
    return "GST registration generally applies. Eligible businesses may use the composition scheme up to ₹1.5 crore (lower in some states); service suppliers have a separate limit.";
  if (sales === "150-500")
    return "Regular GST compliance commonly applies. Keep sales, purchase and tax records reconciled.";
  return "Plan for regular GST compliance. Tax audit has separate statutory conditions; sales above ₹5 crore alone do not decide it.";
}

// ---------- Small UI pieces ----------
function Q({
  n,
  title,
  children,
  hint,
  subtitle,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
  hint?: string | undefined;
  subtitle?: string;
}) {
  return (
    <section className="kj-question">
      <div className="kj-question-heading">
        <span className="kj-question-number">{n}</span>
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      <div className="kj-question-content">{children}</div>
      {hint && <p className="kj-hint">{hint}</p>}
    </section>
  );
}

function Tiles({
  options,
  value,
  onPick,
  multi = false,
  compact = false,
  showRadio = false,
}: {
  options: Opt[];
  value: string | string[];
  onPick: (id: string) => void;
  multi?: boolean;
  compact?: boolean;
  showRadio?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const on = (id: string) => (multi ? (value as string[]).includes(id) : value === id);
  return (
    <div
      className={`kj-option-grid ${compact ? "kj-option-grid-compact" : ""} ${showRadio ? "kj-option-grid-radio" : ""}`}
    >
      {options.map((o) => (
        <motion.button
          key={o.id}
          type="button"
          disabled={o.disabled}
          onClick={() => onPick(o.id)}
          aria-label={o.label}
          aria-pressed={on(o.id)}
          className={`kj-option ${o.disabled ? "is-disabled" : ""} ${on(o.id) ? "is-selected" : ""}`}
          whileHover={reduceMotion ? undefined : { y: -2 }}
          whileTap={reduceMotion ? undefined : { scale: 0.985 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          <span className="kj-option-copy">
            <span className="kj-option-label">{o.label}</span>
            {o.hint && <span className="kj-option-hint">{o.hint}</span>}
          </span>
          {showRadio && (
            <span className="kj-option-radio" aria-hidden="true">
              {on(o.id) && <Check />}
            </span>
          )}
        </motion.button>
      ))}
    </div>
  );
}

function Dropdown({
  id,
  label,
  value,
  placeholder,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="kj-select-wrap">
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className="kj-control kj-select-trigger"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" />
    </div>
  );
}

function YesNo({ value, onPick }: { value: boolean | null; onPick: (v: boolean) => void }) {
  return (
    <div className="kj-option-grid kj-option-grid-two kj-option-grid-compact">
      {[
        { v: true, l: "Yes" },
        { v: false, l: "No" },
      ].map((o) => (
        <button
          key={o.l}
          type="button"
          onClick={() => onPick(o.v)}
          aria-pressed={value === o.v}
          className={`kj-option ${value === o.v ? "is-selected" : ""}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

// ---------- Main form ----------
export default function IntakeForm({
  onSubmit,
  initialProfile,
}: {
  onSubmit: (p: Profile) => void;
  initialProfile?: Profile | null;
}) {
  const [district, setDistrict] = useState(initialProfile?.district ?? EMPTY_PROFILE.district);
  const [state, setState] = useState(initialProfile?.state ?? EMPTY_PROFILE.state);
  const [ownership, setOwnership] = useState(initialProfile?.ownership ?? EMPTY_PROFILE.ownership);
  const [sectors, setSectors] = useState(
    (
      initialProfile?.sectors ??
      initialProfile?.sectorSelections?.map((selection) => selection.sector) ??
      (initialProfile?.sector ? [initialProfile.sector] : [])
    ).filter((sector) => SECTOR_IDS.has(sector)),
  );
  const [subsectors, setSubsectors] = useState<Record<string, string>>(
    Object.fromEntries(
      initialProfile?.sectorSelections?.map((selection) => [
        selection.sector,
        selection.subsector,
      ]) ??
        (initialProfile?.sector ? [[initialProfile.sector, initialProfile.subsector ?? ""]] : []),
    ),
  );
  const [workers, setWorkers] = useState(initialProfile?.workers ?? EMPTY_PROFILE.workers);
  const [machines, setMachines] = useState<boolean | null>(
    initialProfile?.machines ?? EMPTY_PROFILE.machines,
  );
  const [sales, setSales] = useState(initialProfile?.sales ?? EMPTY_PROFILE.sales);
  const [interstate, setInterstate] = useState<boolean | null>(
    initialProfile ? initialProfile.interstate : null,
  );
  const [exp, setExp] = useState<boolean | null>(initialProfile ? initialProfile.export : null);
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [started, setStarted] = useState(false);
  const reduceMotion = useReducedMotion();

  const sectorSelections = sectors.map((sectorId) => ({
    sector: sectorId,
    subsector: subsectors[sectorId] ?? "",
    activities: [],
  }));
  const activityCategories = sectors.map((sectorId) => {
    if (sectorId === "trade") return "trade" as const;
    if (sectorId === "construction") return "both" as const;
    if (
      (sectorId === "agriculture" || sectorId === "mining") &&
      /support services/i.test(subsectors[sectorId] ?? "")
    ) {
      return "services" as const;
    }
    return "make" as const;
  });
  const activity: FormActivity =
    activityCategories.length === 0
      ? ""
      : activityCategories.every((category) => category === activityCategories[0])
        ? activityCategories[0]
        : "both";
  const askMachines =
    sectors.includes("manufacturing") &&
    (workers === "10-19" || workers === "20-49" || workers === "50+");
  const missingAnswers = [
    ...(!state ? ["Choose a state or union territory."] : []),
    ...(!ownership ? ["Choose how your business is owned."] : []),
    ...(!sectors.length ? ["Choose at least one sector."] : []),
    ...sectorSelections.flatMap((selection) => [
      ...(!selection.subsector
        ? [
            `Choose a subsector for ${COMPLIANCE_SECTORS.find((item) => item.id === selection.sector)?.label ?? selection.sector}.`,
          ]
        : []),
    ]),
    ...(!workers ? ["Choose how many people work for you."] : []),
    ...(askMachines && machines === null ? ["Answer whether you use electric machines."] : []),
    ...(!sales ? ["Choose your approximate annual sales."] : []),
    ...(interstate === null ? ["Answer whether you sell interstate or online."] : []),
    ...(exp === null ? ["Answer whether you sell abroad or plan to."] : []),
  ];

  const ready = missingAnswers.length === 0;
  const [showMissing, setShowMissing] = useState(false);
  const answeredQuestions = [
    !!state,
    !!ownership,
    sectors.length > 0,
    sectors.length > 0 && sectorSelections.every((selection) => !!selection.subsector),
    !!workers,
    askMachines ? machines !== null : true,
    !!sales,
    interstate !== null,
    exp !== null,
  ].filter(Boolean).length;
  const progress = Math.round((answeredQuestions / 9) * 100);
  const pageMissingAnswers = [
    [...(!state ? ["Choose a state or union territory."] : [])],
    [
      ...(!ownership ? ["Choose how your business is owned."] : []),
      ...(!sectors.length ? ["Choose at least one sector."] : []),
      ...sectorSelections.flatMap((selection) =>
        !selection.subsector
          ? [
              `Choose a subsector for ${COMPLIANCE_SECTORS.find((item) => item.id === selection.sector)?.label ?? selection.sector}.`,
            ]
          : [],
      ),
    ],
    [
      ...(!workers ? ["Choose how many people work for you."] : []),
      ...(askMachines && machines === null ? ["Answer whether you use electric machines."] : []),
      ...(!sales ? ["Choose your approximate annual sales."] : []),
      ...(interstate === null ? ["Answer whether you sell interstate or online."] : []),
      ...(exp === null ? ["Answer whether you sell abroad or plan to."] : []),
    ],
  ];

  const goNext = () => {
    if (pageMissingAnswers[page].length) {
      setShowMissing(true);
      return;
    }
    setShowMissing(false);
    setDirection(1);
    const nextPage = Math.min(page + 1, 2);
    setPage(nextPage);
  };

  const goBack = () => {
    setShowMissing(false);
    setDirection(-1);
    const previousPage = Math.max(page - 1, 0);
    setPage(previousPage);
  };

  if (!started) {
    return (
      <main className="kj-welcome">
        <motion.div
          className="kj-welcome-copy"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <p>
            You’re not bad
            <br />
            with paperwork.
          </p>
          <p>
            You just haven’t
            <br />
            found a tool that
            <br />
            makes it clear.
          </p>
          <strong>Until now.</strong>
          <div className="kj-welcome-icon">Kagjaat</div>
        </motion.div>
        <div className="kj-welcome-actions">
          <motion.button
            type="button"
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            onClick={() => setStarted(true)}
            className="kj-welcome-start"
          >
            Get Started!
          </motion.button>
          <p>No Aadhaar, PAN, or business name required.</p>
        </div>
      </main>
    );
  }

  const submit = () => {
    if (!ready) {
      setShowMissing(true);
      return;
    }
    const selectedSubsectors = sectorSelections.map((selection) => selection.subsector);
    onSubmit({
      state,
      district,
      ownership,
      sector: sectors[0] ?? "",
      sectors,
      sectorSelections,
      subsector: subsectors[sectors[0]] ?? "",
      activity: activity || "both",
      activityId: "",
      activityIds: [],
      activityDetail: selectedSubsectors.join(", "),
      activityDetails: selectedSubsectors,
      workers,
      machines: askMachines ? machines : null,
      sales,
      interstate: !!interstate,
      has: [],
      export: !!exp,
    });
  };

  return (
    <main className="kj-intake">
      <header className="kj-intro">
        <h1>Business Details</h1>
      </header>
      <section className="kj-progress-card">
        <div className="kj-progress-header">
          <span>
            Step {page + 1} of 3 — {STEPS[page].label}
          </span>
          <span className="kj-progress-percent">{progress}% complete</span>
        </div>
        <div
          className="kj-step-progress"
          role="progressbar"
          aria-label="Business details progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <motion.span
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
          />
        </div>
        <div className="kj-step-grid">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const done = step.id < page;
            const active = step.id === page;
            return (
              <div
                key={step.id}
                className={`kj-step ${active ? "is-active" : ""} ${done ? "is-done" : ""}`}
              >
                <span>{done ? <Check aria-hidden="true" /> : <Icon aria-hidden="true" />}</span>
                <div>
                  <strong>{step.label}</strong>
                  <small>{step.desc}</small>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="kj-form-card">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0, x: direction * -28 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
          >
            {page === 0 && (
              <>
                <Q
                  n={1}
                  title="Where is your business located?"
                  subtitle="Local shop licences and municipal permissions depend on your state and district."
                >
                  <label className="kj-label" htmlFor="business-state">
                    State or union territory
                  </label>
                  <Dropdown
                    id="business-state"
                    label="State or union territory"
                    value={state}
                    placeholder="Choose your state or UT"
                    options={STATES}
                    onChange={(value) => {
                      setState(value);
                      setDistrict("");
                    }}
                  />
                  <label className="kj-label kj-label-spaced" htmlFor="business-district">
                    District or city (optional)
                  </label>
                  {state === "West Bengal" ? (
                    <Dropdown
                      id="business-district"
                      label="District or city (optional)"
                      value={district}
                      placeholder="Choose a West Bengal district"
                      options={WEST_BENGAL_DISTRICTS.map((item) => item.name)}
                      onChange={setDistrict}
                    />
                  ) : (
                    <input
                      id="business-district"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Pune"
                      className="kj-control"
                    />
                  )}
                  <p className="kj-help">
                    Local shop or trade licence rules depend on the town and local authority.
                  </p>
                </Q>
              </>
            )}

            {page === 1 && (
              <>
                <Q
                  n={2}
                  title="How is your business owned?"
                  subtitle="Pick the legal structure you operate under or plan to register."
                >
                  <Tiles
                    options={OWNERSHIP}
                    value={ownership}
                    onPick={setOwnership}
                    compact
                    showRadio
                  />
                </Q>

                <Q
                  n={3}
                  title="What sectors do you deal in?"
                  subtitle="Select one or more sectors that match your business."
                >
                  <Tiles
                    options={SECTORS}
                    value={sectors}
                    multi
                    onPick={(id) => {
                      const nextSectors = sectors.includes(id)
                        ? sectors.filter((sectorId) => sectorId !== id)
                        : [...sectors, id];
                      setSectors(nextSectors);
                    }}
                  />
                  <p className="kj-help">
                    This stage covers agriculture, mining, manufacturing, wholesale and retail
                    trade, and construction. Choose every sector and its matching subsector.
                  </p>
                </Q>

                <Q
                  n={4}
                  title="Choose a subsector for each selection"
                  subtitle="Helps us narrow down industry-specific licences and safety approvals."
                >
                  <p className="kj-source-links">
                    Choose the closest match. Sector and subsector labels are organized with
                    reference to the{" "}
                    <a
                      href="https://www.mospi.gov.in/classification/national-industrial-classification"
                      target="_blank"
                      rel="noreferrer"
                    >
                      National Industrial Classification
                    </a>{" "}
                    and the{" "}
                    <a
                      href="https://unstats.un.org/unsd/classifications/Econ/Download/In%20Text/ISIC_Rev_4_publication_English.pdf"
                      target="_blank"
                      rel="noreferrer"
                    >
                      United Nations ISIC classification
                    </a>
                    . These classifications do not determine legal approvals.
                  </p>
                  {sectors.length ? (
                    sectors.map((sectorId) => {
                      const sectorLabel =
                        COMPLIANCE_SECTORS.find((item) => item.id === sectorId)?.label ?? sectorId;
                      const subsectorOptions =
                        COMPLIANCE_SUBSECTORS[sectorId as keyof typeof COMPLIANCE_SUBSECTORS] ?? [];
                      return (
                        <div className="kj-sector-activities" key={sectorId}>
                          <label className="kj-label" htmlFor={`business-subsector-${sectorId}`}>
                            {sectorLabel}: choose a subsector
                          </label>
                          <Dropdown
                            id={`business-subsector-${sectorId}`}
                            label={`${sectorLabel}: choose a subsector`}
                            value={subsectors[sectorId] ?? ""}
                            placeholder="Choose a subsector"
                            options={subsectorOptions}
                            onChange={(value) => {
                              setSubsectors((current) => ({
                                ...current,
                                [sectorId]: value,
                              }));
                            }}
                          />
                        </div>
                      );
                    })
                  ) : (
                    <p className="kj-help">
                      Choose one or more sectors above to select their subsectors.
                    </p>
                  )}
                </Q>
              </>
            )}

            {page === 2 && (
              <>
                <Q
                  n={5}
                  title="How many people work for you?"
                  hint={
                    workers === "0" || workers === "1-9"
                      ? "These bands are below common central Employees' State Insurance (ESI) and Employees' Provident Fund (EPF) triggers, but state-specific rules can still apply."
                      : workers === "10-19"
                        ? "Employees' State Insurance (ESI) may apply from 10 employees in covered establishments; some centrally controlled establishments use a 20-employee threshold. Check wage and area coverage."
                        : workers
                          ? "Employees' Provident Fund (EPF) generally applies to covered establishments at 20+ employees. Employees' State Insurance (ESI) may apply; factory safety rules depend on manufacturing, power use and current law."
                          : undefined
                  }
                >
                  <Tiles options={WORKERS} value={workers} onPick={setWorkers} compact />
                  <p className="kj-source-links">
                    Sources:{" "}
                    <a href="https://esic.gov.in/coverage" target="_blank" rel="noreferrer">
                      Employees' State Insurance Corporation (ESIC) coverage
                    </a>{" "}
                    ·{" "}
                    <a href="https://www.epfindia.gov.in/" target="_blank" rel="noreferrer">
                      Employees' Provident Fund Organisation (EPFO)
                    </a>
                  </p>
                </Q>

                {askMachines && (
                  <Q
                    n={6}
                    title="Do you use electric machines for manufacturing?"
                    hint="Factory and occupational safety rules depend on headcount, manufacturing process and power use. Check current applicable law."
                  >
                    <YesNo value={machines} onPick={setMachines} />
                  </Q>
                )}

                <Q
                  n={7}
                  title="Roughly how much do you sell in a year?"
                  hint={gstHint(sales, interstate, activity)}
                >
                  <Tiles options={SALES} value={sales} onPick={setSales} compact />
                  {sales && (
                    <p className="kj-source-links">
                      Check the{" "}
                      <a
                        href="https://www.gst.gov.in/help/registration"
                        target="_blank"
                        rel="noreferrer"
                      >
                        official GST registration guide
                      </a>{" "}
                      for current rules.
                    </p>
                  )}
                </Q>

                <Q n={8} title="Do you sell to other states, or on an online marketplace?">
                  <YesNo value={interstate} onPick={setInterstate} />
                </Q>

                <Q n={9} title="Do you sell abroad, or plan to?">
                  <YesNo value={exp} onPick={setExp} />
                </Q>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      <p className="kj-privacy-note">
        <ShieldCheck aria-hidden="true" />
        No Aadhaar, PAN, or business name required. Answers stay in your session.
      </p>
      <div className="kj-sticky">
        <div className="kj-sticky-inner">
          {page > 0 && (
            <button type="button" onClick={goBack} className="kj-step-back">
              <ArrowLeft aria-hidden="true" />
              Back
            </button>
          )}
          {page < 2 ? (
            <button
              type="button"
              onClick={goNext}
              className="kj-submit"
              disabled={pageMissingAnswers[page].length > 0}
            >
              <span>Continue</span>
              <ArrowRight aria-hidden="true" />
            </button>
          ) : (
            <button type="button" onClick={submit} className="kj-submit" disabled={!ready}>
              <span>Show required docs</span>
              <ArrowRight aria-hidden="true" />
            </button>
          )}
        </div>
        {showMissing && pageMissingAnswers[page].length > 0 && (
          <div className="kj-validation" role="alert" aria-live="polite">
            <strong>Complete these details to see your document list:</strong>
            <ul>
              {pageMissingAnswers[page].map((answer) => (
                <li key={answer}>{answer}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
