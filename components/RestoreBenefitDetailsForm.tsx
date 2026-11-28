"use client";

import type { InvoiceData, RestoreBenefitData, RestoreBenefitMember } from "@/types";

const MAX_MEMBERS = 5;

const RIDER_OPTIONS = [
  ["personalAccidentCover", "Personal Accident Cover"],
  ["dailyHospicash", "Daily Hospicash"],
  ["criticalIllnessBenefit", "Critical Illness Benefit"],
  ["vectorBorneDisease", "Vector Borne Disease"],
  ["convalescenceBenefit", "Convalescence Benefit"],
] as const;

function latestEligibleDateOfBirth() {
  const today = new Date();
  const year = today.getFullYear() - 18;
  const month = today.getMonth();
  const day = Math.min(today.getDate(), new Date(year, month + 1, 0).getDate());
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function createMember(): RestoreBenefitMember {
  return {
    name: "",
    dateOfBirth: "",
    gender: "",
    relationship: "",
    phone: "",
    email: "",
    riders: {
      personalAccidentCover: "",
      dailyHospicash: "",
      criticalIllnessBenefit: "",
      vectorBorneDisease: "",
      convalescenceBenefit: "",
    },
  };
}

interface RestoreBenefitDetailsFormProps {
  invoiceData: InvoiceData;
  data: RestoreBenefitData;
  onChange: (updated: RestoreBenefitData) => void;
  onBack: () => void;
  onGenerate: () => void;
}

export function RestoreBenefitDetailsForm({
  invoiceData,
  data,
  onChange,
  onBack,
  onGenerate,
}: RestoreBenefitDetailsFormProps) {
  const updateMember = <K extends keyof RestoreBenefitMember>(
    index: number,
    field: K,
    value: RestoreBenefitMember[K],
  ) => {
    onChange({
      ...data,
      members: data.members.map((member, item) =>
        item === index ? { ...member, [field]: value } : member,
      ),
    });
  };

  const updateRider = (
    index: number,
    field: keyof RestoreBenefitMember["riders"],
    value: string,
  ) => {
    onChange({
      ...data,
      members: data.members.map((member, item) =>
        item === index
          ? { ...member, riders: { ...member.riders, [field]: value } }
          : member,
      ),
    });
  };

  const membersReady = data.members.length > 0 && data.members.every(
    (member) => member.name.trim() && member.dateOfBirth && member.gender,
  );
  const ridersReady = data.members.every((member) =>
    RIDER_OPTIONS.every(([key]) => member.riders[key]),
  );
  const amount = data.totalPaid.trim() ? Number(data.totalPaid) : Number.NaN;
  const creditsReady = data.credits.every(
    (credit) => credit !== "" && Number.isInteger(Number(credit)) && Number(credit) >= 0,
  );
  const ready = Boolean(
    membersReady && ridersReady && /^RHS\d{5}$/.test(data.invoiceNumber) &&
    data.purchaseDate && data.place.trim() && Number.isFinite(amount) &&
    amount >= 0 && creditsReady,
  );

  const updateData = <K extends keyof RestoreBenefitData>(
    field: K,
    value: RestoreBenefitData[K],
  ) => onChange({ ...data, [field]: value });

  const primaryName = invoiceData.customerName.trim();
  const planDetails = [invoiceData.planName, invoiceData.family]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="min-h-screen bg-[#f3f6f1] pb-12 text-[#18352f]">
      <header className="border-b border-[#d9e4dc] bg-white px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#56806a]">
              Restore Health Services
            </p>
            <h1 className="mt-1 text-xl font-extrabold">Restore Health Services Benefit details</h1>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="rounded-full border border-[#ccd9d2] bg-white px-4 py-2 text-xs font-bold text-[#14583f] transition hover:bg-[#eef7f0]"
          >
            Back to Restore invoice
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1120px] gap-5 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_300px] sm:px-8">
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (ready) onGenerate();
          }}
        >
          <section className="rounded-2xl border border-[#d8e4dc] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-extrabold">Member details</h2>
              <p className="mt-1 text-sm leading-relaxed text-[#66786f]">
                Name, phone and email are copied from the Restore invoice. Fill in the missing member information and rider selections. The member page accepts adults aged 18 or older.
              </p>
            </div>

            <div className="space-y-6">
              {data.members.map((member, index) => (
                <section
                  className="border-t border-[#e3ebe6] pt-5 first:border-0 first:pt-0"
                  key={`restore-benefit-member-${index}`}
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-extrabold">
                      {index === 0 ? "Primary member" : `Member ${index + 1}`}
                    </h3>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => updateData("members", data.members.filter((_, item) => item !== index))}
                        className="text-xs font-bold text-[#a04c39] hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-1.5 text-xs font-bold sm:col-span-2">
                      Member name
                      <input
                        value={member.name}
                        onChange={(event) => updateMember(index, "name", event.target.value)}
                        autoComplete={index === 0 ? "name" : "off"}
                        required
                        className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15"
                      />
                    </label>
                    <label className="grid gap-1.5 text-xs font-bold">
                      Date of birth
                      <input
                        type="date"
                        value={member.dateOfBirth}
                        max={latestEligibleDateOfBirth()}
                        onChange={(event) => updateMember(index, "dateOfBirth", event.target.value)}
                        required
                        className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15"
                      />
                      <span className="font-normal text-[#78877f]">Members must be 18 or older.</span>
                    </label>
                    <label className="grid gap-1.5 text-xs font-bold">
                      Gender
                      <select
                        value={member.gender}
                        onChange={(event) => updateMember(index, "gender", event.target.value)}
                        required
                        className="h-10 rounded-lg border border-[#d7e1d5] bg-white px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Others">Others</option>
                      </select>
                    </label>
                    <label className="grid gap-1.5 text-xs font-bold">
                      Relationship
                      <input
                        value={member.relationship}
                        onChange={(event) => updateMember(index, "relationship", event.target.value)}
                        placeholder={index === 0 ? "SELF" : "Spouse, child, etc."}
                        className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15"
                      />
                    </label>
                    <label className="grid gap-1.5 text-xs font-bold">
                      Phone number
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={member.phone}
                        onChange={(event) => updateMember(index, "phone", event.target.value.replace(/\D/g, "").slice(-10))}
                        placeholder="10 digit number"
                        className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15"
                      />
                    </label>
                    <label className="grid gap-1.5 text-xs font-bold sm:col-span-2">
                      Email
                      <input
                        type="email"
                        value={member.email}
                        onChange={(event) => updateMember(index, "email", event.target.value)}
                        className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15"
                      />
                    </label>
                  </div>

                  <div className="mt-5 rounded-xl border border-[#e7ecdf] bg-[#fbfcf8] p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-xs font-extrabold">Rider cover</h4>
                      <span className="text-[11px] text-[#78877f]">Choose Yes or No for each</span>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {RIDER_OPTIONS.map(([key, label]) => (
                        <label className="grid gap-1.5 text-xs font-semibold" key={key}>
                          {label}
                          <select
                            value={member.riders[key]}
                            onChange={(event) => updateRider(index, key, event.target.value)}
                            required
                            className="h-9 rounded-lg border border-[#d7e1d5] bg-white px-3 text-xs font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15"
                          >
                            <option value="">Select</option>
                            <option>Yes</option>
                            <option>No</option>
                          </select>
                        </label>
                      ))}
                    </div>
                  </div>
                </section>
              ))}
            </div>

            <button
              type="button"
              onClick={() => updateData("members", [...data.members, createMember()])}
              disabled={data.members.length >= MAX_MEMBERS}
              className="mt-5 rounded-lg border border-[#d7e5d2] bg-[#eaf2e8] px-4 py-2.5 text-xs font-bold text-[#164425] transition hover:bg-[#e1ecdd] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {data.members.length >= MAX_MEMBERS ? "Maximum 5 members" : "Add member"}
            </button>
          </section>

          <section className="rounded-2xl border border-[#d8e4dc] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-extrabold">Restore Health Services Benefit invoice and benefits</h2>
            <p className="mt-1 text-sm text-[#66786f]">Available invoice information is prefilled. Review it and enter the missing benefit quantities.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs font-bold">
                Invoice number
                <input value={data.invoiceNumber} onChange={(event) => updateData("invoiceNumber", event.target.value.toUpperCase())} pattern="RHS[0-9]{5}" required className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15" />
              </label>
              <label className="grid gap-1.5 text-xs font-bold">
                Date of purchase
                <input type="date" value={data.purchaseDate} onChange={(event) => updateData("purchaseDate", event.target.value)} required className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15" />
              </label>
              <label className="grid gap-1.5 text-xs font-bold">
                Place
                <input value={data.place} onChange={(event) => updateData("place", event.target.value)} required className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15" />
              </label>
              <label className="grid gap-1.5 text-xs font-bold">
                Total payable (INR)
                <input type="number" min="0" step="0.01" value={data.totalPaid} onChange={(event) => updateData("totalPaid", event.target.value)} required className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15" />
                <span className="font-normal text-[#78877f]">Copied from the Restore invoice Total Payable. No extra GST is added.</span>
              </label>
              {["Blood Test", "Teleconsultant Online"].map((label, index) => (
                <label className="grid gap-1.5 text-xs font-bold" key={label}>
                  {label} credits
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={data.credits[index]}
                    onChange={(event) => updateData("credits", data.credits.map((credit, item) => item === index ? event.target.value : credit) as [string, string])}
                    required
                    className="h-10 rounded-lg border border-[#d7e1d5] px-3 text-sm font-normal outline-none focus:border-[#205b31] focus:ring-2 focus:ring-[#205b31]/15"
                  />
                </label>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3 border-t border-[#e3ebe6] pt-5">
              <button type="button" onClick={onBack} className="rounded-full border border-[#ccd9d2] bg-white px-5 py-2.5 text-xs font-bold text-[#14583f] transition hover:bg-[#eef7f0]">
                Back to Restore invoice
              </button>
              <button type="submit" disabled={!ready} className="rounded-full bg-[#075e3d] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#064f34] disabled:cursor-not-allowed disabled:opacity-50">
                {ready ? "Preview both documents" : "Complete required Restore Health Services Benefit details"}
              </button>
            </div>
          </section>
        </form>

        <aside className="h-fit rounded-2xl border border-[#d8e4dc] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-extrabold">Copied from Restore invoice</h2>
          <dl className="mt-4 space-y-3 text-xs">
            <div><dt className="text-[#78877f]">Primary member</dt><dd className="mt-0.5 font-bold">{primaryName || "Not entered"}</dd></div>
            <div><dt className="text-[#78877f]">Plan</dt><dd className="mt-0.5 font-bold">{planDetails || "Not selected"}</dd></div>
            <div><dt className="text-[#78877f]">Total payable</dt><dd className="mt-0.5 font-bold">{data.totalPaid ? `₹${Number(data.totalPaid).toLocaleString("en-IN")}` : "Enter amount"}</dd></div>
          </dl>
          <p className="mt-4 border-t border-[#e3ebe6] pt-4 text-xs leading-relaxed text-[#66786f]">
            DOB, gender, rider cover and benefit credits are not present in the Restore invoice, so they are collected here.
          </p>
        </aside>
      </main>
    </div>
  );
}
