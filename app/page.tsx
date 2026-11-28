"use client";

import { useEffect, useState } from "react";

import type { InvoiceData, RestoreBenefitData } from "@/types";
import { initialInvoiceData } from "@/data/defaultInvoice";
import { createInitialRestoreBenefitData, syncRestoreBenefitDataFromInvoice } from "@/data/restoreBenefit";
import { InvoiceGeneratorForm } from "@/components/InvoiceGeneratorForm";
import { RestoreBenefitDetailsForm } from "@/components/RestoreBenefitDetailsForm";
import { InvoiceViewer } from "@/components/InvoiceViewer";

const STORAGE_KEY = "vitality_invoice_data_v1";

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<"form" | "benefit-details" | "viewer">("form");

  // IMPORTANT:
  // Start with the exact same data on server and client.
  const [invoiceData, setInvoiceData] =
    useState<InvoiceData>(initialInvoiceData);
  const [restoreBenefitData, setRestoreBenefitData] = useState<RestoreBenefitData>(
    () => createInitialRestoreBenefitData(initialInvoiceData),
  );

  const [isHydrated, setIsHydrated] = useState(false);

  // Load saved invoice only after the component mounts in browser.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved) as {
          invoiceData?: Partial<InvoiceData>;
          restoreBenefitData?: RestoreBenefitData;
          healthAssureData?: RestoreBenefitData;
        } & Partial<InvoiceData>;
        const savedInvoice = Object.prototype.hasOwnProperty.call(parsed, "invoiceData")
          ? parsed.invoiceData
          : parsed;
        const restoredInvoiceData = {
          ...initialInvoiceData,
          ...savedInvoice,
        };

        setInvoiceData(restoredInvoiceData);
        setRestoreBenefitData(
          syncRestoreBenefitDataFromInvoice(
            restoredInvoiceData,
            parsed.restoreBenefitData ?? parsed.healthAssureData,
          ),
        );
      }
    } catch (error) {
      console.warn("Failed to load saved invoices:", error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Save changes after browser hydration.
  useEffect(() => {
    if (!isHydrated) return;

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ invoiceData, restoreBenefitData }),
      );
    } catch (error) {
      console.warn("Failed to save invoice:", error);
    }
  }, [invoiceData, restoreBenefitData, isHydrated]);

  const handleStartRestoreBenefit = () => {
    setRestoreBenefitData((current) =>
      syncRestoreBenefitDataFromInvoice(invoiceData, current),
    );
    setCurrentScreen("benefit-details");
  };

  const handleReset = () => {
    setInvoiceData({
      ...initialInvoiceData,
      issueDate: initialInvoiceData.issueDate,
    });
    setRestoreBenefitData(createInitialRestoreBenefitData(initialInvoiceData));

    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("Failed to clear saved invoice:", error);
    }

    setCurrentScreen("form");
  };

  return (
    <div className="min-h-screen bg-[#f4f7f4] text-[#18352c]">
      {currentScreen === "form" ? (
        <InvoiceGeneratorForm
          invoiceData={invoiceData}
          onChange={setInvoiceData}
          onGenerate={handleStartRestoreBenefit}
          onReset={handleReset}
        />
      ) : currentScreen === "benefit-details" ? (
        <RestoreBenefitDetailsForm
          invoiceData={invoiceData}
          data={restoreBenefitData}
          onChange={setRestoreBenefitData}
          onBack={() => setCurrentScreen("form")}
          onGenerate={() => setCurrentScreen("viewer")}
        />
      ) : (
        <InvoiceViewer
          invoiceData={invoiceData}
          restoreBenefitData={restoreBenefitData}
          onBack={() => setCurrentScreen("benefit-details")}
          onEdit={() => setCurrentScreen("form")}
        />
      )}
    </div>
  );
}
