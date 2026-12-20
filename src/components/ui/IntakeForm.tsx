import { useMemo, useState } from "react";

import { WEST_BENGAL_DISTRICTS } from "@/lib/compliance-catalog";

// ---------- Types ----------
export type Profile = {
  state: string;
  district: string;
  ownership: string;
  sector: string;
  activity: "make" | "trade" | "both" | "services";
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
  activity: "",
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
  { id: "prop", label: "Only me" },
  { id: "partner", label: "With a partner" },
  { id: "llp", label: "LLP" },
  { id: "company", label: "Company" },
];

const SECTORS: Opt[] = [
  { id: "manufacturing", label: "Manufacturing" },
  { id: "retail", label: "Retail & wholesale" },
  { id: "food", label: "Food & beverages" },
  { id: "agriculture", label: "Agriculture" },
  { id: "apparel", label: "Textiles & apparel" },
  { id: "construction", label: "Construction" },
  { id: "transport", label: "Transport & logistics" },
  { id: "it", label: "IT & software" },
  { id: "healthcare", label: "Healthcare" },
  { id: "professional", label: "Professional services" },
].map((sector) => ({ ...sector, disabled: sector.id !== "apparel" }));

const ACTIVITY: Opt[] = [
  { id: "make", label: "I manufacture or make products" },
  { id: "trade", label: "I only buy and sell" },
  { id: "both", label: "I make and sell" },
  { id: "services", label: "I provide services" },
];

const WORKERS: Opt[] = [
  { id: "0", label: "No employees" },
  { id: "1-9", label: "1 to 9 employees" },
  { id: "10-19", label: "10 to 19 employees" },
  { id: "20-49", label: "20 to 49 employees" },
  { id: "50+", label: "50 or more employees" },
];

const SALES: Opt[] = [
  { id: "lt20", label: "Below ₹20 lakh" },
  { id: "20-40", label: "₹20 to 40 lakh" },
  { id: "40-150", label: "₹40 lakh to 1.5 crore" },
  { id: "150-500", label: "₹1.5 to 5 crore" },
  { id: "gt500", label: "Above ₹5 crore" },
];

const HAVE: Opt[] = [
  { id: "udyam", label: "Udyam card" },
  { id: "gst", label: "GST number" },
  { id: "trade", label: "Trade licence" },
  { id: "shop", label: "Shop registration" },
  { id: "iec", label: "Import Export Code (IEC)" },
  { id: "esi", label: "Employees' State Insurance (ESI) registration" },
  { id: "epf", label: "Employees' Provident Fund (EPF) registration" },
];

// ---------- Plain-word GST hint (limits: verify on gst.gov.in) ----------
function gstHint(sales: string, interstate: boolean | null, activity: string): string {
  if (!sales) return "";
  if (interstate === true)
    return "Inter-state and online sales can affect GST registration, but exceptions apply. Check your exact business and sales channel on the GST portal.";
  if (interstate === null)
    return "Thresholds vary by goods or services, state, inter-state sales and sales channel. Answer the next question to narrow this note.";
  if (activity === "services")
    return sales === "lt20"
      ? "Often below the usual service threshold, but exceptions and state rules may require registration earlier. Verify current rules."
      : "GST registration generally applies above the usual service threshold. State, service type and exceptions can change the answer.";
  if (sales === "lt20")
    return "Often below the usual GST threshold. Exceptions, state rules and sales channels can require registration earlier.";
  if (sales === "20-40")
    return "Some states allow a threshold up to ₹40 lakh for exclusive goods suppliers; services generally have a ₹20 lakh threshold. State and activity matter.";
  if (sales === "40-150")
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
}: {
  n: number;
  title: string;
  children: React.ReactNode;
  hint?: string | undefined;
}) {
  return (
    <section className="kj-question">
      <h2>
        <span>{n}.</span>
        {title}
      </h2>
      {children}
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
}: {
  options: Opt[];
  value: string | string[];
  onPick: (id: string) => void;
  multi?: boolean;
  compact?: boolean;
}) {
  const on = (id: string) => (multi ? (value as string[]).includes(id) : value === id);
  return (
    <div className={`kj-option-grid ${compact ? "kj-option-grid-compact" : ""}`}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          disabled={o.disabled}
          onClick={() => onPick(o.id)}
          aria-pressed={on(o.id)}
          className={`kj-option ${o.disabled ? "is-disabled" : ""} ${on(o.id) ? "is-selected" : ""}`}
        >
          {multi && <span className="kj-option-check">{on(o.id) ? "✓" : "+"}</span>}
          {o.label}
          {o.hint && <span className="ml-2 text-sm">({o.hint})</span>}
        </button>
      ))}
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
  const [sector, setSector] = useState(initialProfile?.sector ?? EMPTY_PROFILE.sector);
  const [activity, setActivity] = useState<FormActivity>(
    initialProfile?.activity ?? EMPTY_PROFILE.activity,
  );
  const [workers, setWorkers] = useState(initialProfile?.workers ?? EMPTY_PROFILE.workers);
  const [machines, setMachines] = useState<boolean | null>(
    initialProfile?.machines ?? EMPTY_PROFILE.machines,
  );
  const [sales, setSales] = useState(initialProfile?.sales ?? EMPTY_PROFILE.sales);
  const [interstate, setInterstate] = useState<boolean | null>(
    initialProfile ? initialProfile.interstate : null,
  );
  const [has, setHas] = useState<string[]>(initialProfile?.has ?? EMPTY_PROFILE.has);
  const [exp, setExp] = useState<boolean | null>(initialProfile ? initialProfile.export : null);

  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  // Electric-machine question only when it can change the answer
  const askMachines =
    (workers === "10-19" || workers === "20-49" || workers === "50+") &&
    (activity === "make" || activity === "both");

  const checks = useMemo(
    () => [
      !!state,
      !!ownership,
      !!activity,
      !!workers,
      ...(askMachines ? [machines !== null] : []),
      !!sales,
      interstate !== null,
      exp !== null,
    ],
    [state, ownership, activity, workers, askMachines, machines, sales, interstate, exp],
  );
  const ready = checks.every(Boolean);

  const submit = () => {
    if (!ready) return;
    onSubmit({
      state,
      district,
      ownership,
      sector,
      activity: activity as Profile["activity"],
      workers,
      machines: askMachines ? machines : null,
      sales,
      interstate: !!interstate,
      has,
      export: !!exp,
    });
  };

  return (
    <main className="kj-intake">
      <header className="kj-intro">
        <h1>Business details</h1>
      </header>
      <section className="kj-form-card">
        <Q n={1} title="Where is your business located?">
          <label className="kj-label" htmlFor="business-state">
            State or union territory
          </label>
          <select
            id="business-state"
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              setDistrict("");
            }}
            className="kj-control"
          >
            <option value="">Choose your state or UT</option>
            {STATES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <label className="kj-label kj-label-spaced" htmlFor="business-district">
            District or city (optional)
          </label>
          {state === "West Bengal" ? (
            <select
              id="business-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="kj-control"
            >
              <option value="">Choose a West Bengal district</option>
              {WEST_BENGAL_DISTRICTS.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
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

        <Q n={2} title="How is your business owned?">
          <Tiles options={OWNERSHIP} value={ownership} onPick={setOwnership} compact />
        </Q>

        <Q n={3} title="What do you deal in?">
          <Tiles options={SECTORS} value={sector} onPick={setSector} />
          <p className="kj-help">
            Only Textiles &amp; apparel is currently available. You can continue without choosing a
            sector.
          </p>
        </Q>

        <Q n={4} title="What do you make or sell?">
          <Tiles
            options={ACTIVITY}
            value={activity}
            compact
            onPick={(id) => {
              if (id === "make" || id === "trade" || id === "both" || id === "services") {
                setActivity(id);
              }
            }}
          />
        </Q>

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
              <a href="https://www.gst.gov.in/help/registration" target="_blank" rel="noreferrer">
                official GST registration guide
              </a>{" "}
              for current rules.
            </p>
          )}
        </Q>

        <Q n={8} title="Do you sell to other states, or on an online marketplace?">
          <YesNo value={interstate} onPick={setInterstate} />
        </Q>

        <Q n={9} title="What do you already have?">
          <p className="kj-help">Select any registrations you already have. (Optional)</p>
          <Tiles
            options={HAVE}
            value={has}
            onPick={(id) => setHas(toggle(has, id))}
            multi
            compact
          />
        </Q>

        <Q n={10} title="Do you sell abroad, or plan to?">
          <YesNo value={exp} onPick={setExp} />
        </Q>
      </section>

      <p className="kj-privacy-note">
        We never ask for Aadhaar, Permanent Account Number (PAN), or your business name. Your
        answers stay in this session and clear when you refresh.
      </p>
      <div className="kj-sticky">
        <div className="kj-sticky-inner">
          <button type="button" onClick={submit} disabled={!ready} className="kj-submit">
            Docs required
          </button>
        </div>
      </div>
    </main>
  );
}
