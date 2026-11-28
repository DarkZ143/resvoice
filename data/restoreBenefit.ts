import type { InvoiceData, RestoreBenefitData, RestoreBenefitMember } from "@/types";

function emptyMember(): RestoreBenefitMember {
  return {
    name: "",
    dateOfBirth: "",
    gender: "",
    relationship: "SELF",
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

function adultMemberCount(invoiceData: InvoiceData) {
  return invoiceData.family.trim().startsWith("2 Adults") ? 2 : 1;
}

function phoneDigits(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length > 10 && digits.startsWith("91") ? digits.slice(2, 12) : digits.slice(-10);
}

export function createInitialRestoreBenefitData(invoiceData: InvoiceData): RestoreBenefitData {
  const members = Array.from({ length: adultMemberCount(invoiceData) }, emptyMember);
  const primaryMember = members[0];
  primaryMember.name = invoiceData.customerName.trim();
  primaryMember.phone = phoneDigits(invoiceData.phoneNumber);
  primaryMember.email = invoiceData.email.trim();

  return {
    members,
    invoiceNumber: invoiceData.invoiceNumber.trim(),
    purchaseDate: invoiceData.issueDate,
    place: invoiceData.city.trim() || "Noida",
    totalPaid: invoiceData.totalAmount > 0 ? String(invoiceData.totalAmount) : "",
    credits: ["", ""],
  };
}

export function syncRestoreBenefitDataFromInvoice(
  invoiceData: InvoiceData,
  current?: RestoreBenefitData,
): RestoreBenefitData {
  const defaults = createInitialRestoreBenefitData(invoiceData);
  if (!current || !Array.isArray(current.members) || current.members.length === 0) {
    return defaults;
  }

  const members = current.members.map((member, index) => ({
    ...emptyMember(),
    ...member,
    riders: { ...emptyMember().riders, ...member.riders },
    ...(index === 0
      ? {
          name: invoiceData.customerName.trim() || member.name,
          phone: invoiceData.phoneNumber.trim() ? phoneDigits(invoiceData.phoneNumber) : member.phone,
          email: invoiceData.email.trim() || member.email,
        }
      : {}),
  }));

  while (members.length < adultMemberCount(invoiceData)) {
    members.push(emptyMember());
  }

  return {
    ...defaults,
    ...current,
    members,
    invoiceNumber: invoiceData.invoiceNumber.trim() || current.invoiceNumber,
    purchaseDate: invoiceData.issueDate || current.purchaseDate,
    place: invoiceData.city.trim() || current.place || "Noida",
    totalPaid: invoiceData.totalAmount > 0
      ? String(invoiceData.totalAmount)
      : current.totalPaid ?? (current as RestoreBenefitData & { netPayable?: string }).netPayable ?? "",
    credits: current.credits ?? ["", ""],
  };
}
