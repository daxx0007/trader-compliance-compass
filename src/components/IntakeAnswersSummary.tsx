import { COMPLIANCE_SECTORS } from "@/lib/compliance-catalog";
import type { Profile } from "@/components/ui/IntakeForm";

const ownershipLabels: Record<string, string> = {
  prop: "Sole proprietor",
  partner: "Partnership",
  llp: "LLP",
  company: "Company",
};

const workerLabels: Record<string, string> = {
  "0": "No employees",
  "1-9": "1 to 9 employees",
  "10-19": "10 to 19 employees",
  "20-49": "20 to 49 employees",
  "50+": "50 or more employees",
};

const salesLabels: Record<string, string> = {
  lt20: "Below ₹20 lakh",
  "20-40": "₹20 to 40 lakh",
  "40-100": "₹40 lakh to 1 crore",
  "100-150": "₹1 crore to 1.5 crore",
  "150-500": "₹1.5 to 5 crore",
  gt500: "Above ₹5 crore",
};

export default function IntakeAnswersSummary({ profile }: { profile: Profile }) {
  const sectorSelections = profile.sectorSelections.map((selection) => {
    const sector =
      COMPLIANCE_SECTORS.find((item) => item.id === selection.sector)?.label ?? selection.sector;
    return { sector, subsector: selection.subsector };
  });

  return (
    <section className="selected-answers" aria-labelledby="selected-answers-title">
      <h2 id="selected-answers-title">Your selected answers</h2>
      <dl className="selected-answer-grid">
        <div className="selected-answer">
          <dt>Business location</dt>
          <dd>
            {profile.state}
            {profile.district ? ` · ${profile.district}` : " · District omitted"}
          </dd>
        </div>
        <div className="selected-answer">
          <dt>Business ownership</dt>
          <dd>{ownershipLabels[profile.ownership] ?? profile.ownership}</dd>
        </div>
        <div className="selected-answer selected-answer-sector">
          <dt>Sector & subsector</dt>
          <dd>
            {sectorSelections.length
              ? sectorSelections.map((selection, index) => (
                  <span key={`${selection.sector}-${selection.subsector}`}>
                    {index > 0 && <span className="selected-answer-divider"> · </span>}
                    <strong>{selection.sector}</strong>
                    <span> — {selection.subsector}</span>
                  </span>
                ))
              : "No answer provided"}
          </dd>
        </div>
        <div className="selected-answer">
          <dt>Employees</dt>
          <dd>{workerLabels[profile.workers] ?? profile.workers}</dd>
        </div>
        <div className="selected-answer">
          <dt>Electric machines</dt>
          <dd>
            {profile.machines === null
              ? "Skipped for this selection"
              : profile.machines
                ? "Yes"
                : "No"}
          </dd>
        </div>
        <div className="selected-answer">
          <dt>Approximate annual sales</dt>
          <dd>{salesLabels[profile.sales] ?? profile.sales}</dd>
        </div>
        <div className="selected-answer">
          <dt>Interstate or online marketplace sales</dt>
          <dd>{profile.interstate ? "Yes" : "No"}</dd>
        </div>
        <div className="selected-answer">
          <dt>Selling abroad or planning to</dt>
          <dd>{profile.export ? "Yes" : "No"}</dd>
        </div>
      </dl>
    </section>
  );
}
