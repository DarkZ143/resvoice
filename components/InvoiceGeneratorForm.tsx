/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Image from "next/image";
import { motion } from "motion/react";
import {
  User,
  Phone,
  MapPin,
  ShieldCheck,
  Hospital,
  ChevronRight,
  RotateCcw,
  FileText,
  CalendarDays,
  CreditCard,
  BadgeIndianRupee,
  MapPinned,
  Package,
  Hash,
  Clock3,
  Sparkles,
  CircleCheck,
} from "lucide-react";
import { useEffect, useState } from "react";

import type { InvoiceData } from "@/types";

/* =========================================================
   COMPANY DETAILS
========================================================= */

const GST_RATE = 5;

const COMPANY_GSTIN = "09AAQCR1885F1ZU";

const COMPANY_CIN = "U86909UW2026OPC257013";

const COMPANY_NAME = "Restore Health Services";

const COMPANY_ADDRESS =
  "Office No. S-204, Second Floor, A-1, Sector 59, Noida, Gautam Buddha Nagar, Uttar Pradesh, 201301";

/* =========================================================
   INDIAN STATES + UNION TERRITORIES
========================================================= */

const INDIAN_STATES = [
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

/* =========================================================
   FAMILY OPTIONS
========================================================= */

const FAMILY_OPTIONS = [
  {
    value: "1 Adult",
    description: "Annual health plan membership for individual coverage.",
  },
  {
    value: "2 Adults",
    description: "Annual family health plan membership for 2 Adults.",
  },
  {
    value: "2 Adults + 2 Child",
    description:
      "Annual family health plan membership for 2 Adults and 2 Children.",
  },
] as const;

/* =========================================================
   PREDEFINED PLANS
========================================================= */

const PLAN_OPTIONS = [
  {
    id: "individual-10000",
    name: "Individual",
    coverage: "Family Coverage: 1 Adult",
    price: 10000,
    planName: "Individual",
    family: "1 Adult",
  },
  {
    id: "floater-20000",
    name: "Floater",
    coverage: "Family Coverage: 2 Adults",
    price: 20000,
    planName: "Floater",
    family: "2 Adults",
  },
  {
    id: "floater-30000",
    name: "Floater",
    coverage: "Family Coverage: 2 Adults",
    price: 30000,
    planName: "Floater",
    family: "2 Adults",
  },
  {
    id: "floater-50000",
    name: "Floater",
    coverage: "Family Coverage: 2 Adults + 2 Children",
    price: 50000,
    planName: "Floater",
    family: "2 Adults + 2 Child",
  },
  {
    id: "exec-100000",
    name: "Exec Floater",
    coverage: "Family Coverage: 2 Adults + 2 Children",
    price: 100000,
    planName: "Exec Floater",
    family: "2 Adults + 2 Child",
    featured: true,
  },
];

/* =========================================================
   PAYMENT STATUS
========================================================= */

const PAYMENT_STATUS_OPTIONS = [
  "PAID IN FULL",
  "PENDING",
  "PARTIALLY PAID",
  "OVERDUE",
  "CUSTOM",
];

/* =========================================================
   HELPERS
========================================================= */

const formatINR = (value: number) =>
  value.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);

const formatDisplayDate = (value: string) => {
  if (!value) return "Date pending";

  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
};

const getFamilyDescription = (family: string) => {
  return (
    FAMILY_OPTIONS.find((item) => item.value === family)?.description || ""
  );
};

/* =========================================================
   PROPS
========================================================= */

interface InvoiceGeneratorFormProps {
  invoiceData: InvoiceData;
  onChange: (updated: InvoiceData) => void;
  onGenerate: () => void;
  onReset: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export function InvoiceGeneratorForm({
  invoiceData,
  onChange,
  onGenerate,
  onReset,
}: InvoiceGeneratorFormProps) {
  /* =======================================================
     BASE PRICE INPUT
  ======================================================== */

  const [basePriceInput, setBasePriceInput] = useState(
    invoiceData.basePrice > 0 ? String(invoiceData.basePrice) : "",
  );

  /* =======================================================
     GST INPUT
  ======================================================== */

  const [gstAmountInput, setGstAmountInput] = useState(
    invoiceData.gstAmount > 0 ? String(invoiceData.gstAmount) : "",
  );

  /* =======================================================
     FINAL AMOUNT INPUT
  ======================================================== */

  const [finalAmountInput, setFinalAmountInput] = useState(
    invoiceData.totalAmount > 0 ? String(invoiceData.totalAmount) : "",
  );

  /* =======================================================
     INVOICE NUMBER
     User enters only the numeric sequence.
     Example: 81 -> RHS00081
  ======================================================== */

  const [invoiceSequenceInput, setInvoiceSequenceInput] = useState(() => {
    const existing = String(invoiceData.invoiceNumber ?? "").trim();
    const digits = existing.replace(/\D/g, "");
    return digits ? String(Number(digits)) : "";
  });

  /* =======================================================
     MULTIPLE TRANSACTIONS

     A customer can pay in any number of separate pieces.
     There is deliberately NO hard-coded maximum.
  ======================================================== */

  type TransactionEntry = {
    amount: string;
    transactionId: string;
    transactionDate: string;
  };

  const normalizeTransactions = (
    source: InvoiceData["transactions"],
  ): TransactionEntry[] =>
    (source ?? []).map((transaction) => ({
      amount: String(
        (transaction as { amount?: string | number }).amount ?? "",
      ),
      transactionId: String(transaction.transactionId ?? ""),
      transactionDate: String(transaction.transactionDate ?? ""),
    }));

  const currentTransactions: TransactionEntry[] = normalizeTransactions(
    invoiceData.transactions,
  );

  const [transactions, setTransactions] =
    useState<TransactionEntry[]>(currentTransactions);

  useEffect(() => {
    setTransactions(normalizeTransactions(invoiceData.transactions));
  }, [invoiceData.transactions]);

  const updateTransactions = (nextTransactions: TransactionEntry[]) => {
    setTransactions(nextTransactions);

    onChange({
      ...invoiceData,
      transactions: nextTransactions,
      // Keep legacy fields synchronized with the first transaction.
      transactionId: nextTransactions[0]?.transactionId ?? "",
      transactionDate: nextTransactions[0]?.transactionDate ?? "",
    });
  };

  const handleAddTransaction = () => {
    updateTransactions([
      ...transactions,
      {
        amount: "",
        transactionId: "",
        transactionDate: "",
      },
    ]);
  };

  const handleTransactionChange = (
    index: number,
    field: "amount" | "transactionId" | "transactionDate",
    value: string,
  ) => {
    const nextTransactions = transactions.map(
      (transaction, transactionIndex) =>
        transactionIndex === index
          ? {
              ...transaction,
              [field]: value,
            }
          : transaction,
    );

    updateTransactions(nextTransactions);
  };

  const handleRemoveTransaction = (index: number) => {
    updateTransactions(
      transactions.filter((_, transactionIndex) => transactionIndex !== index),
    );
  };

  /* =======================================================
     SYNC BASE PRICE
  ======================================================== */

  useEffect(() => {
    setBasePriceInput(
      invoiceData.basePrice > 0 ? String(invoiceData.basePrice) : "",
    );
  }, [invoiceData.basePrice]);

  /* =======================================================
     SYNC GST
  ======================================================== */

  useEffect(() => {
    setGstAmountInput(
      invoiceData.gstAmount > 0 ? String(invoiceData.gstAmount) : "",
    );
  }, [invoiceData.gstAmount]);

  /* =======================================================
     SYNC FINAL AMOUNT
  ======================================================== */

  useEffect(() => {
    setFinalAmountInput(
      invoiceData.totalAmount > 0 ? String(invoiceData.totalAmount) : "",
    );
  }, [invoiceData.totalAmount]);

  useEffect(() => {
    const existing = String(invoiceData.invoiceNumber ?? "").trim();
    const digits = existing.replace(/\D/g, "");
    setInvoiceSequenceInput(digits ? String(Number(digits)) : "");
  }, [invoiceData.invoiceNumber]);

  /* =======================================================
     PRICING

     Base Price, GST Amount and Final Amount are ALL
     manually entered. There is NO automatic addition.
  ======================================================== */

  const basePrice = Number(invoiceData.basePrice) || 0;

  const gstAmount = Number(invoiceData.gstAmount) || 0;

  const totalAmount = Number(invoiceData.totalAmount) || 0;

  /* =======================================================
     SELECTED PLAN
  ======================================================== */

  const isCustomPlan = invoiceData.planName === "Custom Plan";

  const selectedPlan =
    PLAN_OPTIONS.find(
      (plan) =>
        plan.price === basePrice &&
        plan.planName === invoiceData.planName &&
        plan.family === invoiceData.family,
    ) ||
    PLAN_OPTIONS.find(
      (plan) =>
        plan.price === basePrice && plan.planName === invoiceData.planName,
    );

  /* =======================================================
     GENERIC INPUT
  ======================================================== */

  type InvoiceFormData = InvoiceData & {
    freelookTill?: string;
  };

  const formData = invoiceData as InvoiceFormData;

  const handleInputChange = (
    field: keyof InvoiceData | "freelookTill",
    value: string | number,
  ) => {
    onChange({
      ...formData,
      [field]: value,
    } as InvoiceData);
  };

  /* =======================================================
     PREDEFINED PLAN
  ======================================================== */

  const handleSelectPlan = (plan: (typeof PLAN_OPTIONS)[number]) => {
    const description = getFamilyDescription(plan.family);

    /*
     * GST amount is manually entered.
     * Selecting a plan must NOT calculate GST.
     */
    setBasePriceInput(String(plan.price));
    setGstAmountInput("");
    setFinalAmountInput("");

    onChange({
      ...invoiceData,
      productName: `${plan.planName} (${plan.family})`,
      planName: plan.planName,
      family: plan.family,
      planDescription: description,
      basePrice: plan.price,
      gstRate: GST_RATE,
      gstAmount: 0,
      totalAmount: 0,
      tenure: "1 Year",
    });
  };

  /* =======================================================
     CUSTOM PLAN
  ======================================================== */

  const handleCustomPlan = () => {
    const defaultFamily = "2 Adults";

    setBasePriceInput("");
    setGstAmountInput("");
    setFinalAmountInput("");

    onChange({
      ...invoiceData,
      productName: `Custom Plan (${defaultFamily})`,
      planName: "Custom Plan",
      family: defaultFamily,
      planDescription: getFamilyDescription(defaultFamily),
      basePrice: 0,
      gstRate: GST_RATE,
      gstAmount: 0,
      totalAmount: 0,
      tenure: "1 Year",
    });
  };

  /* =======================================================
     FAMILY CHANGE
  ======================================================== */

  const handleFamilyChange = (family: string) => {
    const description = getFamilyDescription(family);

    const updatedProductName =
      invoiceData.planName === "Custom Plan"
        ? `Custom Plan (${family})`
        : invoiceData.productName;

    onChange({
      ...invoiceData,
      family,
      planDescription: description,
      productName: updatedProductName,
    });
  };

  /* =======================================================
     PAYMENT STATUS
  ======================================================== */

  const handlePaymentStatusChange = (value: string) => {
    onChange({
      ...invoiceData,
      paymentStatus: value,
      customPaymentStatus:
        value === "CUSTOM" ? invoiceData.customPaymentStatus : "",
    });
  };

  /* =======================================================
     BASE PRICE
     NUMBERS ONLY
  ======================================================== */

  const handleBasePriceChange = (value: string) => {
    const numericValue = value
      .replace(/[^0-9.]/g, "")
      .replace(/(\..*)\./g, "$1");

    setBasePriceInput(numericValue);

    onChange({
      ...invoiceData,
      basePrice:
        numericValue === "" || numericValue === "." ? 0 : Number(numericValue),
    });
  };

  /* =======================================================
     GST AMOUNT
     NUMBERS ONLY
  ======================================================== */

  const handleGSTAmountChange = (value: string) => {
    const numericValue = value
      .replace(/[^0-9.]/g, "")
      .replace(/(\..*)\./g, "$1");

    setGstAmountInput(numericValue);

    onChange({
      ...invoiceData,
      gstAmount:
        numericValue === "" || numericValue === "." ? 0 : Number(numericValue),
    });
  };

  /* =======================================================
     FINAL AMOUNT
     NUMBERS ONLY
     NO AUTOMATIC CALCULATION
  ======================================================== */

  const handleFinalAmountChange = (value: string) => {
    const numericValue = value
      .replace(/[^0-9.]/g, "")
      .replace(/(\..*)\./g, "$1");

    setFinalAmountInput(numericValue);

    onChange({
      ...invoiceData,
      totalAmount:
        numericValue === "" || numericValue === "." ? 0 : Number(numericValue),
    });
  };

  /* =======================================================
     INVOICE NUMBER
     NUMBERS ONLY
     81 -> RHS00081
  ======================================================== */

  const handleInvoiceNumberChange = (value: string) => {
    const numericValue = value.replace(/\D/g, "").slice(0, 5);

    setInvoiceSequenceInput(numericValue ? String(Number(numericValue)) : "");

    onChange({
      ...invoiceData,
      invoiceNumber: numericValue ? `RHS${numericValue.padStart(5, "0")}` : "",
    });
  };

  /* =======================================================
     PINCODE
     NUMBERS ONLY
     EXACTLY 6 DIGITS
  ======================================================== */

  const handlePincodeChange = (value: string) => {
    const numericValue = value.replace(/\D/g, "").slice(0, 6);

    onChange({
      ...invoiceData,
      pincode: numericValue,
    });
  };

  /* =======================================================
     GENERATE
  ======================================================== */

  const handleGenerate = () => {
    const pincode = invoiceData.pincode?.trim() || "";
    const invoiceNumber = invoiceData.invoiceNumber?.trim() || "";
    const freelookTill = formData.freelookTill?.trim() || "";

    if (!/^RHS\d{5}$/.test(invoiceNumber)) {
      window.alert("Please enter a valid invoice number.");
      return;
    }

    if (!freelookTill) {
      window.alert("Please enter the Freelook Period Till date.");
      return;
    }

    if (pincode && pincode.length !== 6) {
      window.alert("Please enter a valid 6-digit pincode.");
      return;
    }

    if (invoiceData.totalAmount <= 0) {
      window.alert("Please enter the final payable amount.");
      return;
    }

    if (
      transactions.length === 0 ||
      transactions.some(
        (transaction) =>
          !transaction.amount.trim() ||
          Number(transaction.amount) <= 0 ||
          !transaction.transactionId.trim() ||
          !transaction.transactionDate,
      )
    ) {
      window.alert(
        "Please add at least one complete transaction with amount, ID and date/time.",
      );
      return;
    }

    onGenerate();
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 12,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.25,
      }}
      className="min-h-screen bg-[#f3f6f1] pb-16 text-[#18352f]"
    >
      {/* =====================================================
          TOP NAVIGATION
      ====================================================== */}

      <header className="sticky top-0 z-50 border-b border-[#d9e4dc]/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt={COMPANY_NAME}
              width={145}
              height={48}
              priority
              className="h-9 w-auto object-contain"
            />

            <div className="hidden h-6 w-px bg-[#d8e3dc] sm:block" />

            <div className="hidden sm:block">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#7e9087]">
                HEALTH PLAN
              </p>

              <p className="text-sm font-bold text-[#174a37]">
                Invoice Generator
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-[#dce9df] bg-[#f5faf5] px-3 py-2 text-[11px] font-semibold text-[#557064] sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-[#29a36a] shadow-[0_0_0_3px_rgba(41,163,106,0.12)]" />
              Draft saves automatically
            </span>
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-2 rounded-full border border-[#d6e1d9] bg-white px-4 py-2.5 text-xs font-bold text-[#315c49] shadow-sm transition hover:border-[#9fb9a8] hover:bg-[#f7faf7]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset form
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {/* =====================================================
            PAGE TITLE
        ====================================================== */}

        <section className="relative mb-7 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0b3428] via-[#0c5038] to-[#126447] px-5 py-7 text-white shadow-[0_20px_55px_rgba(12,68,47,0.18)] sm:px-8 sm:py-9">
          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-12 h-52 w-52 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute bottom-0 right-24 h-32 w-32 rounded-full bg-[#b9df9d]/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#d9f0dc]">
                <Sparkles className="h-3.5 w-3.5" />
                Invoice studio
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[42px]">
                Create health plan invoice
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
                Add the customer and plan details. Your invoice takes shape as
                you work.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3 self-start rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm lg:self-auto">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d8edc4] text-[#14583c]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65">
                  Tax setting
                </p>
                <p className="mt-0.5 text-sm font-extrabold">GST · 5%</p>
              </div>
            </div>
          </div>

          <nav
            aria-label="Invoice sections"
            className="relative mt-7 flex gap-2 overflow-x-auto border-t border-white/15 pt-5"
          >
            <a
              href="#invoice-details"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <span className="text-[#c4e6a8]">01</span> Invoice
            </a>
            <a
              href="#customer-details"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <span className="text-[#c4e6a8]">02</span> Customer
            </a>
            <a
              href="#plan-selection"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <span className="text-[#c4e6a8]">03</span> Plan
            </a>
            <a
              href="#payment-summary"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <span className="text-[#c4e6a8]">04</span> Payment
            </a>
          </nav>
        </section>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleGenerate();
          }}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7">
            <div className="space-y-5">
          {/* =====================================================
              COMPANY INFORMATION
          ====================================================== */}

          <section className="overflow-hidden rounded-2xl border border-[#d8e4dc] bg-white shadow-[0_4px_16px_rgba(31,73,55,0.05)]">
            <div className="border-b border-[#e3ebe6] bg-[#f8fbf8] px-5 py-4 sm:px-6">
              <h2 className="text-base font-bold text-[#18352f]">
                Company Information
              </h2>
            </div>

            <div className="px-5 py-5 sm:px-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <Image
                  src="/logo.png"
                  alt={COMPANY_NAME}
                  width={110}
                  height={70}
                  priority
                  className="h-[65px] w-auto object-contain"
                />

                <div className="flex-1">
                  <h3 className="text-lg font-extrabold text-[#17362f]">
                    {COMPANY_NAME}
                  </h3>

                  <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#64766e]">
                    {COMPANY_ADDRESS}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-md bg-[#edf7ea] px-2.5 py-1 text-[9px] font-bold text-[#176746]">
                      GSTIN : {COMPANY_GSTIN}
                    </span>

                    <span className="rounded-md bg-[#edf7ea] px-2.5 py-1 text-[9px] font-bold text-[#176746]">
                      CIN : {COMPANY_CIN}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================================
              INVOICE DETAILS
          ====================================================== */}

          <section id="invoice-details" className="scroll-mt-24 rounded-2xl border border-[#d8e4dc] bg-white shadow-[0_4px_16px_rgba(31,73,55,0.05)]">
            <div className="border-b border-[#e3ebe6] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf6ea] text-[#176746]">
                  <FileText className="h-4 w-4" />
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#18352f]">
                    Invoice Details
                  </h2>

                  <p className="text-[10px] text-[#819189]">
                    Invoice number, issue date and payment status.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
              {/* INVOICE NUMBER */}

              <div>
                <label
                  htmlFor="invoice-number-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  Invoice Number
                </label>

                <div className="relative">
                  <FileText className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                  <div className="flex overflow-hidden rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] transition focus-within:border-[#4f8b6c] focus-within:ring-2 focus-within:ring-[#4f8b6c]/10">
                    <span className="flex items-center border-r border-[#d9e4dd] bg-[#f0f6f2] px-3 pl-10 text-sm font-extrabold text-[#176746]">
                      RHS
                    </span>
                    <input
                      id="invoice-number-input"
                      required
                      type="text"
                      inputMode="numeric"
                      value={invoiceSequenceInput}
                      onChange={(event) =>
                        handleInvoiceNumberChange(event.target.value)
                      }
                      placeholder="00081"
                      className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm font-extrabold tracking-wide text-[#18352f] outline-none"
                    />
                  </div>
                  <p className="mt-1.5 text-[9px] text-[#819189]">
                    Enter only the number. Example: 81 → RHS00081
                  </p>
                </div>
              </div>

              {/* ISSUE DATE */}

              <div>
                <label
                  htmlFor="issue-date-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  Invoice Date
                </label>

                <div className="relative">
                  <CalendarDays className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                  <input
                    id="issue-date-input"
                    required
                    type="date"
                    value={invoiceData.issueDate}
                    onChange={(event) =>
                      handleInputChange("issueDate", event.target.value)
                    }
                    className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                  />
                </div>
              </div>

              {/* FREELOOK PERIOD TILL */}

              <div>
                <label
                  htmlFor="freelook-till-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  Freelook Period Till
                </label>

                <div className="relative">
                  <CalendarDays className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                  <input
                    id="freelook-till-input"
                    required
                    type="date"
                    value={formData.freelookTill ?? ""}
                    onChange={(event) =>
                      handleInputChange("freelookTill", event.target.value)
                    }
                    className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                  />
                </div>
              </div>

              {/* PAYMENT STATUS */}

              <div>
                <label
                  htmlFor="payment-status-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  Payment Status
                </label>

                <div className="relative">
                  <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                  <select
                    id="payment-status-input"
                    value={invoiceData.paymentStatus}
                    onChange={(event) =>
                      handlePaymentStatusChange(event.target.value)
                    }
                    className="w-full appearance-none rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] px-4 py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                  >
                    {PAYMENT_STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* CUSTOM PAYMENT STATUS */}

              {invoiceData.paymentStatus === "CUSTOM" && (
                <div>
                  <label
                    htmlFor="custom-payment-status-input"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                  >
                    Custom Payment Status
                  </label>

                  <input
                    id="custom-payment-status-input"
                    required
                    type="text"
                    value={invoiceData.customPaymentStatus}
                    onChange={(event) =>
                      handleInputChange(
                        "customPaymentStatus",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. PAYMENT RECEIVED"
                    className="w-full rounded-xl border border-[#d9bf80] bg-[#fffaf0] px-4 py-3 text-sm font-semibold text-[#624c19] outline-none transition focus:border-[#bf911d] focus:ring-2 focus:ring-[#bf911d]/10"
                  />
                </div>
              )}
            </div>
          </section>

          {/* =====================================================
              TRANSACTION DETAILS
          ====================================================== */}

          <section className="rounded-2xl border border-[#d8e4dc] bg-white shadow-[0_4px_16px_rgba(31,73,55,0.05)]">
            <div className="border-b border-[#e3ebe6] px-5 py-4 sm:px-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf6ea] text-[#176746]">
                    <CreditCard className="h-4 w-4" />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[#18352f]">
                      Transaction Details
                    </h2>

                    <p className="text-[10px] text-[#819189]">
                      Add as many separate payment transactions as needed. No
                      fixed limit.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddTransaction}
                  disabled={transactions.length >= 3}
                  className="inline-flex items-center justify-center rounded-xl bg-[#075e3d] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#064f34] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {transactions.length >= 3
                    ? "Maximum 3 Transactions"
                    : "+ Add Transaction"}
                </button>
              </div>
            </div>

            <div className="space-y-4 px-5 py-5 sm:px-6">
              {/* PRODUCT NAME */}

              <div>
                <label
                  htmlFor="product-name-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  Product Name
                </label>

                <div className="relative">
                  <Package className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                  <input
                    id="product-name-input"
                    type="text"
                    value={
                      invoiceData.productName ||
                      (invoiceData.planName
                        ? `${invoiceData.planName} (${invoiceData.family || "—"})`
                        : "")
                    }
                    readOnly
                    placeholder="Select a plan first"
                    className="w-full cursor-not-allowed rounded-xl border border-[#d8e4dc] bg-[#f3f8f4] py-3 pl-10 pr-4 text-sm font-bold text-[#315447] outline-none"
                  />
                </div>

                <p className="mt-1.5 text-[9px] text-[#819189]">
                  Automatically filled from the selected plan/family.
                </p>
              </div>

              {/* TRANSACTIONS */}

              <div className="space-y-3">
                {transactions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#b9ccc1] bg-[#f8fbf9] px-4 py-5 text-center">
                    <p className="text-sm font-semibold text-[#315447]">
                      No payment transaction added yet.
                    </p>

                    <p className="mt-1 text-[10px] text-[#819189]">
                      Click &quot;Add Transaction&quot; for every separate
                      payment piece.
                    </p>
                  </div>
                ) : (
                  transactions.map((transaction, index) => (
                    <div
                      key={`transaction-${index}`}
                      className="rounded-xl border border-[#d8e4dc] bg-[#fbfdfb] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#74877e]">
                            Payment Piece {index + 1}
                          </p>

                          <p className="mt-0.5 text-[9px] text-[#819189]">
                            Transaction ID and exact transaction date &amp;
                            time.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveTransaction(index)}
                          className="rounded-lg border border-[#efc8c8] bg-[#fff7f7] px-3 py-1.5 text-[9px] font-extrabold text-[#a33a3a] transition hover:bg-[#fff0f0]"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {/* AMOUNT */}
                        <div>
                          <label
                            htmlFor={`transaction-amount-input-${index}`}
                            className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                          >
                            Amount (₹)
                          </label>

                          <div className="relative">
                            <BadgeIndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                            <input
                              id={`transaction-amount-input-${index}`}
                              required
                              type="text"
                              inputMode="decimal"
                              value={transaction.amount}
                              onChange={(event) =>
                                handleTransactionChange(
                                  index,
                                  "amount",
                                  event.target.value
                                    .replace(/[^0-9.]/g, "")
                                    .replace(/(\..*)\./g, "$1"),
                                )
                              }
                              placeholder="Enter amount"
                              className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-10 pr-4 text-sm font-bold text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                            />
                          </div>
                        </div>

                        {/* TRANSACTION ID */}
                        <div>
                          <label
                            htmlFor={`transaction-id-input-${index}`}
                            className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                          >
                            Transaction ID
                          </label>

                          <div className="relative">
                            <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                            <input
                              id={`transaction-id-input-${index}`}
                              required
                              type="text"
                              value={transaction.transactionId}
                              onChange={(event) =>
                                handleTransactionChange(
                                  index,
                                  "transactionId",
                                  event.target.value,
                                )
                              }
                              placeholder="Enter transaction ID"
                              className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                            />
                          </div>
                        </div>

                        {/* TRANSACTION DATE */}
                        <div>
                          <label
                            htmlFor={`transaction-date-input-${index}`}
                            className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                          >
                            Transaction Date &amp; Time
                          </label>

                          <div className="relative">
                            <Clock3 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                            <input
                              id={`transaction-date-input-${index}`}
                              required
                              type="datetime-local"
                              value={transaction.transactionDate}
                              onChange={(event) =>
                                handleTransactionChange(
                                  index,
                                  "transactionDate",
                                  event.target.value,
                                )
                              }
                              className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {transactions.length > 0 && (
                <div className="rounded-xl border border-[#d4e5d9] bg-[#f4faf4] px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#74877e]">
                      Payment Pieces
                    </span>

                    <span className="text-sm font-extrabold text-[#176746]">
                      {transactions.length}
                    </span>
                  </div>

                  <p className="mt-1 text-[9px] text-[#819189]">
                    Add or remove transactions as required. No predefined
                    maximum is enforced.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* =====================================================
              CUSTOMER DETAILS
          ====================================================== */}

          <section id="customer-details" className="scroll-mt-24 rounded-2xl border border-[#d8e4dc] bg-white shadow-[0_4px_16px_rgba(31,73,55,0.05)]">
            <div className="border-b border-[#e3ebe6] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf6ea] text-[#176746]">
                  <User className="h-4 w-4" />
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#18352f]">
                    Customer Details
                  </h2>

                  <p className="text-[10px] text-[#819189]">
                    Enter customer information for the invoice.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 px-5 py-5 sm:px-6">
              {/* CUSTOMER NAME */}

              <div>
                <label
                  htmlFor="customer-name-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  Customer Name
                </label>

                <input
                  id="customer-name-input"
                  required
                  type="text"
                  value={invoiceData.customerName}
                  onChange={(event) =>
                    handleInputChange("customerName", event.target.value)
                  }
                  placeholder="Enter customer name"
                  className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] px-4 py-3 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                />
              </div>

              {/* MOBILE / EMAIL */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* MOBILE */}

                <div>
                  <label
                    htmlFor="phone-input"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                  >
                    Mobile Number
                  </label>

                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                    <input
                      id="phone-input"
                      required
                      type="tel"
                      inputMode="tel"
                      value={invoiceData.phoneNumber}
                      onChange={(event) =>
                        handleInputChange("phoneNumber", event.target.value)
                      }
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                    />
                  </div>
                </div>

                {/* EMAIL */}

                <div>
                  <label
                    htmlFor="email-input"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <svg
                      className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>

                    <input
                      id="email-input"
                      required
                      type="email"
                      autoComplete="email"
                      value={invoiceData.email}
                      onChange={(event) =>
                        handleInputChange("email", event.target.value)
                      }
                      placeholder="customer@example.com"
                      className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                    />
                  </div>
                </div>
              </div>

              {/* CITY */}

              <div>
                <label
                  htmlFor="city-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  City
                </label>

                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                  <input
                    id="city-input"
                    required
                    type="text"
                    value={invoiceData.city}
                    onChange={(event) =>
                      handleInputChange("city", event.target.value)
                    }
                    placeholder="Enter city"
                    className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                  />
                </div>
              </div>

              {/* STATE / PINCODE */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* STATE */}

                <div>
                  <label
                    htmlFor="state-input"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                  >
                    State
                  </label>

                  <div className="relative">
                    <MapPinned className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                    <select
                      id="state-input"
                      required
                      value={invoiceData.state}
                      onChange={(event) =>
                        handleInputChange("state", event.target.value)
                      }
                      className="w-full appearance-none rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] px-4 py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                    >
                      <option value="">Select State</option>

                      {INDIAN_STATES.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* PINCODE */}

                <div>
                  <label
                    htmlFor="pincode-input"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                  >
                    Pincode
                  </label>

                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#83958d]" />

                    <input
                      id="pincode-input"
                      required
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={invoiceData.pincode}
                      onChange={(event) =>
                        handlePincodeChange(event.target.value)
                      }
                      onKeyDown={(event) => {
                        const allowedKeys = [
                          "Backspace",
                          "Delete",
                          "Tab",
                          "ArrowLeft",
                          "ArrowRight",
                          "Home",
                          "End",
                        ];

                        if (allowedKeys.includes(event.key)) {
                          return;
                        }

                        if (!/^\d$/.test(event.key)) {
                          event.preventDefault();
                        }
                      }}
                      onPaste={(event) => {
                        event.preventDefault();

                        const pasted = event.clipboardData
                          .getData("text")
                          .replace(/\D/g, "")
                          .slice(0, 6);

                        handlePincodeChange(pasted);
                      }}
                      placeholder="6-digit pincode"
                      className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-10 pr-4 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                    />
                  </div>

                  <p className="mt-1.5 text-[9px] text-[#819189]">
                    Enter exactly 6 digits.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================================
              PLAN SELECTION
          ====================================================== */}

          <section id="plan-selection" className="scroll-mt-24 rounded-2xl border border-[#d8e4dc] bg-white shadow-[0_4px_16px_rgba(31,73,55,0.05)]">
            <div className="border-b border-[#e3ebe6] px-5 py-4 sm:px-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf6ea] text-[#176746]">
                    <FileText className="h-4 w-4" />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[#18352f]">
                      Select Plan
                    </h2>

                    <p className="text-[10px] text-[#819189]">
                      Choose a predefined plan or create a custom one.
                    </p>
                  </div>
                </div>

                <div className="rounded-full bg-[#eef7ef] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-[#176746]">
                  5% GST
                </div>
              </div>
            </div>

            <div className="space-y-2.5 px-5 py-5 sm:px-6">
              {PLAN_OPTIONS.map((plan) => {
                const isSelected = selectedPlan?.id === plan.id;

                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    className={`group w-full rounded-xl border text-left transition-all ${
                      plan.featured
                        ? isSelected
                          ? "border-[#d99221] bg-[#fff9ef] shadow-sm ring-1 ring-[#d99221]/20"
                          : "border-[#ecd6ad] bg-[#fffdf8] hover:border-[#d99221]"
                        : isSelected
                          ? "border-[#5c9574] bg-[#f3faf4] shadow-sm ring-1 ring-[#5c9574]/15"
                          : "border-[#dae4df] bg-white hover:border-[#9db9aa] hover:bg-[#fbfdfb]"
                    }`}
                  >
                    <div className="flex items-center gap-3 p-3.5 sm:p-4">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          plan.featured
                            ? "bg-[#fff0d2] text-[#d98200]"
                            : "bg-[#edf7ea] text-[#176746]"
                        }`}
                      >
                        {plan.featured ? (
                          <ShieldCheck className="h-5 w-5" />
                        ) : plan.family === "1 Adult" ? (
                          <User className="h-5 w-5" />
                        ) : (
                          <Hospital className="h-5 w-5" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-extrabold text-[#17362f] sm:text-base">
                            {plan.name}
                          </h3>

                          {plan.featured && (
                            <span className="rounded-full bg-[#d98200] px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-white">
                              Executive
                            </span>
                          )}

                          {isSelected && (
                            <span className="rounded-full bg-[#dff0e4] px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-[#176746]">
                              Selected
                            </span>
                          )}
                        </div>

                        <p className="mt-0.5 text-xs font-medium text-[#587067]">
                          {plan.coverage}
                        </p>

                        <span className="mt-1.5 inline-block rounded border border-[#e7ca82] bg-[#fff9eb] px-2 py-0.5 text-[8px] font-medium leading-relaxed text-[#8b6510]">
                          Once the plan is issued, it can not be cancelled or
                          refunded.
                        </span>
                      </div>

                      <div className="shrink-0 text-right">
                        <p
                          className={`text-base font-extrabold sm:text-xl ${
                            plan.featured ? "text-[#cf7900]" : "text-[#075e3d]"
                          }`}
                        >
                          ₹{formatINR(plan.price)}
                        </p>

                        <p className="text-[8px] font-semibold text-[#7c8d86]">
                          GST 5% · Enter amount below
                        </p>

                        <p className="mt-0.5 text-[8px] font-bold text-[#597269]">
                          GST is entered manually
                        </p>
                      </div>

                      <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eff5f1] text-[#376151] sm:flex">
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* CUSTOM PLAN */}

              <button
                type="button"
                onClick={handleCustomPlan}
                className={`group w-full rounded-xl border text-left transition-all ${
                  isCustomPlan
                    ? "border-[#176746] bg-[#f2faf4] shadow-sm ring-1 ring-[#176746]/15"
                    : "border-dashed border-[#99b6a7] bg-[#fbfdfb] hover:border-[#176746] hover:bg-[#f6fbf7]"
                }`}
              >
                <div className="flex items-center gap-3 p-3.5 sm:p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf7ea] text-[#176746]">
                    <BadgeIndianRupee className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#17362f] sm:text-base">
                        Custom Plan
                      </h3>

                      {isCustomPlan && (
                        <span className="rounded-full bg-[#dff0e4] px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-[#176746]">
                          Selected
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 text-xs font-medium text-[#587067]">
                      Choose family, validity, base price and manually entered
                      GST amount.
                    </p>
                  </div>

                  <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eff5f1] text-[#376151] sm:flex">
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </div>
              </button>
            </div>
          </section>

          {/* =====================================================
              PLAN DETAILS
          ====================================================== */}

          <section className="rounded-2xl border border-[#d8e4dc] bg-white shadow-[0_4px_16px_rgba(31,73,55,0.05)]">
            <div className="border-b border-[#e3ebe6] px-5 py-4 sm:px-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#18352f]">
                    Plan Details
                  </h2>

                  <p className="mt-0.5 text-[10px] text-[#819189]">
                    Family controls the description automatically.
                  </p>
                </div>

                <span className="rounded-full bg-[#edf7ea] px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#176746]">
                  GST 5%
                </span>
              </div>
            </div>

            <div className="space-y-4 px-5 py-5 sm:px-6">
              {/* FAMILY */}

              <div>
                <label
                  htmlFor="family-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  Family
                </label>

                <select
                  id="family-input"
                  required
                  value={invoiceData.family}
                  onChange={(event) => handleFamilyChange(event.target.value)}
                  className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] px-4 py-3 text-sm font-bold text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                >
                  <option value="">Select Family</option>

                  <option value="1 Adult">1 Adult</option>

                  <option value="2 Adults">2 Adults</option>

                  <option value="2 Adults + 2 Children">
                    2 Adults + 2 Children
                  </option>
                </select>
              </div>

              {/* DESCRIPTION */}

              <div>
                <label
                  htmlFor="plan-description-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  Plan Description
                </label>

                <textarea
                  id="plan-description-input"
                  rows={3}
                  value={
                    getFamilyDescription(invoiceData.family) ||
                    invoiceData.planDescription
                  }
                  readOnly
                  className="w-full resize-none cursor-not-allowed rounded-xl border border-[#d8e4dc] bg-[#f3f8f4] px-4 py-3 text-sm font-medium leading-relaxed text-[#315447] outline-none"
                />

                <p className="mt-1.5 text-[9px] text-[#819189]">
                  Automatically assigned based on family.
                </p>
              </div>

              {/* VALIDITY / BASE PRICE */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* VALIDITY */}

                <div>
                  <label
                    htmlFor="tenure-input"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                  >
                    Validity
                  </label>

                  <input
                    id="tenure-input"
                    required
                    type="text"
                    value={invoiceData.tenure}
                    onChange={(event) =>
                      handleInputChange("tenure", event.target.value)
                    }
                    placeholder="1 Year"
                    className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] px-4 py-3 text-sm font-medium text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                  />
                </div>

                {/* BASE PRICE */}

                <div>
                  <label
                    htmlFor="base-price-input"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                  >
                    Base Price
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-[#667c73]">
                      ₹
                    </span>

                    <input
                      id="base-price-input"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      required
                      value={basePriceInput}
                      onChange={(event) =>
                        handleBasePriceChange(event.target.value)
                      }
                      onKeyDown={(event) => {
                        const allowedKeys = [
                          "Backspace",
                          "Delete",
                          "Tab",
                          "ArrowLeft",
                          "ArrowRight",
                          "Home",
                          "End",
                        ];

                        if (allowedKeys.includes(event.key)) {
                          return;
                        }

                        if (!/^\d$/.test(event.key) && event.key !== ".") {
                          event.preventDefault();
                          return;
                        }

                        if (
                          event.key === "." &&
                          event.currentTarget.value.includes(".")
                        ) {
                          event.preventDefault();
                        }
                      }}
                      onPaste={(event) => {
                        event.preventDefault();

                        handleBasePriceChange(
                          event.clipboardData.getData("text"),
                        );
                      }}
                      placeholder="Enter amount"
                      className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-9 pr-4 text-sm font-bold text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                    />
                  </div>

                  <p className="mt-1.5 text-[9px] text-[#819189]">
                    Numbers only. Decimals allowed.
                  </p>
                </div>
              </div>

              {/* GST AMOUNT */}

              <div>
                <label
                  htmlFor="gst-amount-input"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#74877e]"
                >
                  GST Amount
                </label>

                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-[#667c73]">
                    ₹
                  </span>

                  <input
                    id="gst-amount-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    value={gstAmountInput}
                    onChange={(event) =>
                      handleGSTAmountChange(event.target.value)
                    }
                    onKeyDown={(event) => {
                      const allowedKeys = [
                        "Backspace",
                        "Delete",
                        "Tab",
                        "ArrowLeft",
                        "ArrowRight",
                        "Home",
                        "End",
                      ];

                      if (allowedKeys.includes(event.key)) {
                        return;
                      }

                      if (!/^\d$/.test(event.key)) {
                        event.preventDefault();
                      }
                    }}
                    onPaste={(event) => {
                      event.preventDefault();

                      handleGSTAmountChange(
                        event.clipboardData.getData("text"),
                      );
                    }}
                    placeholder="Enter GST amount"
                    className="w-full rounded-xl border border-[#ccd9d2] bg-[#fbfdfb] py-3 pl-9 pr-4 text-sm font-bold text-[#18352f] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                  />
                </div>

                <p className="mt-1.5 text-[9px] text-[#819189]">
                  GST rate remains fixed at 5%. Enter the actual GST amount.
                </p>
              </div>

              {/* GST RATE */}

              <div className="flex items-center justify-between rounded-xl border border-[#d4e5d9] bg-[#f4faf4] px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-[#24493b]">GST Rate</p>

                  <p className="text-[9px] text-[#75887f]">
                    Reference rate shown on the invoice.
                  </p>
                </div>

                <span className="rounded-full bg-[#075e3d] px-3 py-1 text-sm font-extrabold text-white">
                  5%
                </span>
              </div>
            </div>
          </section>

          {/* =====================================================
              PAYMENT SUMMARY
          ====================================================== */}

          <section id="payment-summary" className="scroll-mt-24 rounded-2xl border border-[#d8e4dc] bg-white shadow-[0_4px_16px_rgba(31,73,55,0.05)]">
            <div className="border-b border-[#e3ebe6] px-5 py-4 sm:px-6">
              <h2 className="text-base font-bold text-[#18352f]">
                Payment Summary
              </h2>
            </div>

            <div className="p-5 sm:p-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#e3ebe6] pb-3">
                  <span className="text-sm text-[#61756c]">Base Price</span>

                  <span className="text-base font-semibold text-[#18352f]">
                    ₹{formatINR(basePrice)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-[#e3ebe6] pb-3">
                  <span className="text-sm text-[#61756c]">GST (5%)</span>

                  <span className="text-base font-semibold text-[#176746]">
                    ₹{formatINR(gstAmount)}
                  </span>
                </div>

                <div className="border-t border-[#e3ebe6] pt-4">
                  <label
                    htmlFor="total-payable-input"
                    className="mb-1.5 block text-sm font-extrabold uppercase text-[#176746]"
                  >
                    Total Payable
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-2xl font-extrabold text-[#667c73]">
                      ₹
                    </span>

                    <input
                      id="total-payable-input"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      required
                      value={finalAmountInput}
                      onChange={(event) =>
                        handleFinalAmountChange(event.target.value)
                      }
                      onKeyDown={(event) => {
                        const allowedKeys = [
                          "Backspace",
                          "Delete",
                          "Tab",
                          "ArrowLeft",
                          "ArrowRight",
                          "Home",
                          "End",
                        ];

                        if (allowedKeys.includes(event.key)) return;

                        if (!/^\d$/.test(event.key) && event.key !== ".") {
                          event.preventDefault();
                          return;
                        }

                        if (
                          event.key === "." &&
                          event.currentTarget.value.includes(".")
                        ) {
                          event.preventDefault();
                        }
                      }}
                      onPaste={(event) => {
                        event.preventDefault();
                        handleFinalAmountChange(
                          event.clipboardData.getData("text"),
                        );
                      }}
                      placeholder="Enter total payable amount"
                      className="w-full rounded-xl border-2 border-[#b7d4c0] bg-[#f4fbf5] py-3 pl-10 pr-4 text-xl font-extrabold text-[#075e3d] outline-none transition focus:border-[#4f8b6c] focus:ring-2 focus:ring-[#4f8b6c]/10"
                    />
                  </div>

                  <p className="mt-1.5 text-[9px] text-[#819189]">
                    Enter the exact final amount. No addition or automatic
                    calculation.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================================
              BENEFITS
          ====================================================== */}

          <section className="rounded-2xl border border-[#d8e4dc] bg-white shadow-[0_4px_16px_rgba(31,73,55,0.05)]">
            <div className="border-b border-[#e3ebe6] px-5 py-4 sm:px-6">
              <h2 className="text-base font-bold text-[#18352f]">
                Included Benefits
              </h2>

              <p className="mt-0.5 text-[10px] text-[#819189]">
                Benefits included with the membership plan.
              </p>
            </div>

            <div className="overflow-hidden p-5 sm:p-6">
              <div className="overflow-hidden rounded-xl border border-[#d6e2d9]">
                {/* TABLE HEADER */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d9c98d] bg-[#eef4f9]">
                  <div className="px-3 py-3 text-[9px] font-extrabold uppercase tracking-wider text-[#244234]">
                    S No.
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-3 text-[9px] font-extrabold uppercase tracking-wider text-[#244234]">
                    Particulars
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-3 text-[9px] font-extrabold uppercase tracking-wider text-[#244234]">
                    Basis of Offering
                  </div>
                </div>

                {/* 1 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    1
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    Personal Accident Cover Benefit
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    5 Lac
                  </div>
                </div>

                {/* 2 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de] bg-[#fbfdfb]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    2
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Accidental Death Benefit
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    100% of SI
                  </div>
                </div>

                {/* 3 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    3
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Permanent Partial Disablement
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    Up to SI; As per PPD table of Group Care 360
                  </div>
                </div>

                {/* 4 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de] bg-[#fbfdfb]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    4
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Permanent Total Disablement
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    Up to SI: As per PTD table of Group Care 360
                  </div>
                </div>

                {/* 5 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    5
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Claims payout - Personal Accident Medical Benefit
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Re-imbursement
                  </div>
                </div>

                {/* 6 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de] bg-[#fbfdfb]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    6
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Covered Amount- Daily Cash
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Rs. 1000 /- Per day max 30 days
                  </div>
                </div>

                {/* 7 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    7
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    Daily Cash Benefits (ICU)
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    Per day hospitalization with maximum limit upto 30 days in a
                    year with 1 days deductible on Per claim.
                  </div>
                </div>

                {/* 8 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de] bg-[#fbfdfb]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    8
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Daily Cash Benefits (ICU)
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    Payout double In case of ICU Hospitalization with max.limit
                    upto 15days in a Year with 1 days deductible on Per claim.
                  </div>
                </div>

                {/* 9 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    9
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Daily Cash Benefits (ICU)
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    Customers Can Avail This Benefit Only For 30 days in a
                    Membership Year Collectively For Normal &amp; 15 days in a
                    Membership
                  </div>
                </div>

                {/* 10 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de] bg-[#fbfdfb]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    10
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Daily Cash Benefit
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    Year collectively for ICU Hospitalization
                  </div>
                </div>

                {/* 11 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    11
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Wait Period-30 Days
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Yes(except for Injuries/Accident)
                  </div>
                </div>

                {/* 12 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de] bg-[#fbfdfb]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    12
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] leading-relaxed text-[#31463d]">
                    Named Alimant (as defined in Group Care 360 Product)
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    12 Months
                  </div>
                </div>

                {/* 13 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    13
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Pre-existing diseases
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    12 Months
                  </div>
                </div>

                {/* 14 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)] border-b border-[#d6e2de] bg-[#fbfdfb]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    14
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Maternity
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Not Covered
                  </div>
                </div>

                {/* 15 */}

                <div className="grid grid-cols-[56px_minmax(0,1.35fr)_minmax(0,1fr)]">
                  <div className="px-3 py-2.5 text-[10px] font-bold text-[#31463d]">
                    15
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Claims payout-DC
                  </div>

                  <div className="border-l border-[#d6e2de] px-3 py-2.5 text-[10px] text-[#31463d]">
                    Re-imbursement
                  </div>
                </div>
              </div>
            </div>
          </section>

            </div>

            <aside aria-label="Live invoice summary" className="lg:sticky lg:top-[92px]">
              <section className="overflow-hidden rounded-[24px] border border-[#d9e5dc] bg-white shadow-[0_14px_40px_rgba(30,68,49,0.09)]">
                <div className="bg-gradient-to-br from-[#0b3428] to-[#126447] p-5 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12 text-[#d8edc4]">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-extrabold">Live invoice</p>
                        <p className="text-[10px] text-white/65">Your draft at a glance</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#ddf0d2]">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#b9e08f]" />
                      Live
                    </span>
                  </div>
                  <div className="mt-5 border-t border-white/15 pt-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
                      Invoice number
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold tracking-wide">
                      {invoiceData.invoiceNumber || "RHS00000"}
                    </p>
                    <span className="mt-2 inline-flex rounded-full bg-white/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#e0efd9]">
                      {invoiceData.paymentStatus === "CUSTOM"
                        ? invoiceData.customPaymentStatus || "Custom status"
                        : invoiceData.paymentStatus || "Payment status pending"}
                    </span>
                  </div>
                </div>

                <div className="space-y-5 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf6ea] text-sm font-extrabold uppercase text-[#176746]">
                      {invoiceData.customerName?.trim().charAt(0) || "C"}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#819189]">
                        Billed to
                      </p>
                      <p className="truncate text-sm font-bold text-[#244237]">
                        {invoiceData.customerName || "Customer name pending"}
                      </p>
                      <p className="truncate text-[11px] text-[#819189]">
                        {invoiceData.phoneNumber || "Add mobile number"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#e1ebe3] bg-[#f8fbf8] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#819189]">
                          Membership plan
                        </p>
                        <p className="mt-1 text-sm font-extrabold text-[#244237]">
                          {invoiceData.planName || "Choose a plan"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#718279]">
                          {invoiceData.family || "Coverage not selected"}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-bold text-[#47705b] shadow-sm">
                        {formatDisplayDate(invoiceData.issueDate)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#718279]">Base price</span>
                      <span className="font-semibold text-[#315447]">{formatCurrency(basePrice)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#718279]">GST · 5%</span>
                      <span className="font-semibold text-[#315447]">{formatCurrency(gstAmount)}</span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#f0f6ed] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#557064]">
                          Total payable
                        </p>
                        <p className="mt-1 text-[10px] text-[#829188]">Entered amount</p>
                      </div>
                      <p className="text-xl font-extrabold tracking-tight text-[#10573b]">
                        {formatCurrency(totalAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 border-t border-[#e8eee9] pt-4">
                    <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3c9565]" />
                    <p className="text-[10px] leading-relaxed text-[#718279]">
                      Changes save automatically on this device. Review the
                      entered amounts before generating.
                    </p>
                  </div>
                </div>
              </section>
            </aside>
          </div>

          {/* =====================================================
              GENERATE
          ====================================================== */}

          <section className="overflow-hidden rounded-[24px] border border-[#c9ddcf] bg-white shadow-[0_12px_36px_rgba(31,73,55,0.07)]">
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#668276]">
                  Final step
                </p>

                <p className="mt-1 text-sm font-bold text-[#214a39]">
                  {invoiceData.customerName || "Customer"} •{" "}
                  {invoiceData.planName || "Plan"}
                </p>

                <p className="mt-1 text-xs text-[#6f8179]">
                  Total payable: <strong className="text-[#176746]">{formatCurrency(totalAmount)}</strong>
                </p>
              </div>

              <button
                type="submit"
                className="flex min-h-12 items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#0d573a] to-[#16754d] px-7 py-3.5 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(13,87,58,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(13,87,58,0.28)] active:translate-y-0 sm:min-w-[220px]"
              >
                <FileText className="h-4 w-4" />
                Generate invoice
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        </form>

        {/* =====================================================
            COMPANY REGISTRATION DETAILS
        ====================================================== */}

        <div className="mt-5 border-t border-[#d9e4dc] pt-4 text-center">
          <div className="flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#667b72]">
              GSTIN :
              <span className="ml-1 text-[#176746]">{COMPANY_GSTIN}</span>
            </p>

            <span className="hidden h-3 w-px bg-[#cbd9d1] sm:block" />

            <p className="text-[10px] font-bold uppercase tracking-wider text-[#667b72]">
              CIN :<span className="ml-1 text-[#176746]">{COMPANY_CIN}</span>
            </p>
          </div>

          <p className="mt-2 text-[9px] leading-relaxed text-[#86968f]">
            {COMPANY_NAME} · {COMPANY_ADDRESS}
          </p>
        </div>
      </main>
    </motion.div>
  );
}
