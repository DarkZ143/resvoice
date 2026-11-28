import Image from "next/image";
import type { ReactNode } from "react";
import type { RestoreBenefitData } from "@/types";
import { SocialLinks } from "@/components/CompanySocialLinks";

function dateLabel(value: string) {
  if (!value) return "";
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(parsed)
    .replace(/(\d{1,2}) (.+) (\d{4})/, "$1 $2, $3");
}

function expiryDate(purchaseDate: string) {
  if (!purchaseDate) return "";
  const date = new Date(`${purchaseDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  date.setUTCDate(date.getUTCDate() + 365);
  return date.toISOString();
}

function money(value: number) {
  return value.toFixed(2);
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <tr>
      <th>{label}</th>
      <td>{children}</td>
    </tr>
  );
}

export function RestoreBenefitDocument({ data }: { data: RestoreBenefitData }) {
  const { members, invoiceNumber, purchaseDate, place, totalPaid, credits } = data;
  const date = dateLabel(purchaseDate);
  const expiry = dateLabel(expiryDate(purchaseDate));
  const total = Number(totalPaid) || 0;
  const paidBy = [members[0]?.name, members[0]?.phone ? `+91${members[0].phone}` : ""]
    .filter(Boolean)
    .join(", ");

  return (
    <section id="restore-benefit-page" className="coi-page coi-page-one" aria-label="Restore Health Services Benefit page">
      <header className="coi-header">
        <div className="coi-brand-row">
          <div className="coi-brand">
            <Image
              className="coi-logo"
              src="/restore-health-services-logo-transparent.png"
              alt="Restore Health Services"
              width={470}
              height={530}
              priority
              unoptimized
            />
            <div>
              <div className="coi-company">RESTORE HEALTH SERVICES</div>
              <div className="coi-tagline">Your Partner in Better Health</div>
            </div>
          </div>
          <div className="coi-document-label">
            <span>MEMBER BENEFITS SUMMARY</span>
            <strong>Benefits Page</strong>
            <small>PLAN 1</small>
          </div>
        </div>
        <div className="coi-policy-meta">
          <div><span>Invoice number</span><strong>{invoiceNumber}</strong></div>
          <div><span>Date of purchase</span><strong>{date}</strong></div>
          <div><span>Place</span><strong>{place}</strong></div>
        </div>
        <p className="coi-benefit-summary">
          Benefit summary for <strong>{members[0]?.name}</strong>. Total payable: <strong>Rs. {money(total)}</strong> for RESTORE HEALTH SERVICES PLAN 1. The benefits listed below are valid from <strong>{date}</strong> to <strong>{expiry}</strong>.
        </p>
      </header>

      <table className="coi-table coi-policy-details">
        <colgroup><col style={{ width: "29.5%" }} /><col style={{ width: "70.5%" }} /></colgroup>
        <tbody>
          <DetailRow label="Service Office">
            Office No. S-204, Second Floor, A-1, Sector 59, Noida, Gautam Buddha Nagar, Uttar Pradesh, 201301
          </DetailRow>
          <DetailRow label="Invoice No.">{invoiceNumber}</DetailRow>
          <DetailRow label="Plan">RESTORE HEALTH SERVICES PLAN 1</DetailRow>
          <DetailRow label="Purchased by">{paidBy}</DetailRow>
          <DetailRow label="Date of Purchase">{date}</DetailRow>
          <DetailRow label="Benefits Valid Till">{expiry}</DetailRow>
        </tbody>
      </table>

      <section className="coi-content-section">
        <h2 className="coi-section-title"><span>01</span> Member Details</h2>
        <table className="coi-table coi-member-table">
          <colgroup>
            <col style={{ width: "15%" }} /><col style={{ width: "15%" }} /><col style={{ width: "9%" }} />
            <col style={{ width: "14%" }} /><col style={{ width: "18%" }} /><col style={{ width: "29%" }} />
          </colgroup>
          <thead>
            <tr><th>Member Name</th><th>Date of Birth</th><th>Gender</th><th>Relationship</th><th>Phone Number</th><th>Email Address</th></tr>
          </thead>
          <tbody>
            {members.map((member, index) => (
              <tr key={`restore-benefit-document-member-${index}`}>
                <td>{member.name}</td><td>{dateLabel(member.dateOfBirth)}</td><td>{member.gender}</td>
                <td>{member.relationship}</td><td>{member.phone ? `+91${member.phone}` : ""}</td><td>{member.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="coi-content-section">
        <h2 className="coi-section-title"><span>02</span> Rider Details <small>Cover selected for each member</small></h2>
        <table className="coi-table coi-rider-table">
          <colgroup>
            <col style={{ width: "18%" }} /><col style={{ width: "16.4%" }} /><col style={{ width: "16.4%" }} />
            <col style={{ width: "16.4%" }} /><col style={{ width: "16.4%" }} /><col style={{ width: "16.4%" }} />
          </colgroup>
          <thead>
            <tr><th>Member</th><th>Personal Accident<br />Cover</th><th>Daily<br />Hospicash</th><th>Critical Illness<br />Benefit</th><th>Vector Borne<br />Disease</th><th>Convalescence<br />Benefit</th></tr>
          </thead>
          <tbody>
            {members.map((member, index) => (
              <tr key={`restore-benefit-rider-member-${index}`}>
                <td>{member.name}</td>
                <td className={member.riders.personalAccidentCover === "Yes" ? "coi-cover-yes" : "coi-cover-no"}>{member.riders.personalAccidentCover}</td>
                <td className={member.riders.dailyHospicash === "Yes" ? "coi-cover-yes" : "coi-cover-no"}>{member.riders.dailyHospicash}</td>
                <td className={member.riders.criticalIllnessBenefit === "Yes" ? "coi-cover-yes" : "coi-cover-no"}>{member.riders.criticalIllnessBenefit}</td>
                <td className={member.riders.vectorBorneDisease === "Yes" ? "coi-cover-yes" : "coi-cover-no"}>{member.riders.vectorBorneDisease}</td>
                <td className={member.riders.convalescenceBenefit === "Yes" ? "coi-cover-yes" : "coi-cover-no"}>{member.riders.convalescenceBenefit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="coi-content-section">
        <h2 className="coi-section-title"><span>03</span> Benefits Details</h2>
        <table className="coi-table coi-benefit-table">
          <colgroup><col style={{ width: "66%" }} /><col style={{ width: "34%" }} /></colgroup>
          <thead><tr><th>Benefit Name</th><th>Quantity</th></tr></thead>
          <tbody>
            <tr><td>Blood Test</td><td className="coi-quantity">{credits[0]} Credits</td></tr>
            <tr><td>Teleconsultant Online</td><td className="coi-quantity">{credits[1]} Credits</td></tr>
          </tbody>
        </table>
      </section>

      <div className="coi-social-row">
        <div className="coi-social-copy">
          <strong>Follow us</strong>
          <a
            href="https://restorehealthservices.in"
            target="_blank"
            rel="noopener noreferrer"
            data-pdf-link="https://restorehealthservices.in"
          >
            restorehealthservices.in
          </a>
        </div>
        <SocialLinks size={18} showLabels labelClassName="text-[6.5pt]" className="justify-end gap-3" />
      </div>

      <footer className="coi-footer">
        <div>
          <strong>In case of a grievance, You can contact Us with the details through</strong>
          <p>+91 9027111805<br />Support@restorehealthservices.in</p>
        </div>
        <div><strong>GST Registration No.: 09AAQCR1885F1ZU</strong></div>
        <div>
          <strong>Registered Office:</strong>
          <p>Office No. S-204, Second Floor, A-1, Sector 59, Noida, Gautam Buddha Nagar, Uttar Pradesh, 201301</p>
        </div>
      </footer>
    </section>
  );
}
