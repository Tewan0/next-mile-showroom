"use client";

import React, { useCallback, useMemo, useState } from "react";
import { VEHICLES_SAMPLE, VehicleRecord } from "@/data/sampleData";
import { Navigation } from "./Navigation";
import { HeroStorySection } from "./scene/HeroStorySection";
import { ShowroomSection } from "./showroom/ShowroomSection";
import { VehicleDossierModal } from "./showroom/VehicleDossierModal";
import { CompareDrawer } from "./showroom/CompareDrawer";
import { WarrantyLedger } from "./trust/WarrantyLedger";
import { SellVehicleSection } from "./sell/SellVehicleSection";
import { Footer } from "./Footer";

export function NextMileExperience() {
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleRecord | null>(
    null
  );
  const [dossierTab, setDossierTab] = useState<"overview" | "finance" | "book">(
    "overview"
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareLimitNotice, setCompareLimitNotice] = useState<string | null>(
    null
  );

  const handleToggleCompare = useCallback((vehicleId: string) => {
    setCompareLimitNotice(null);
    setCompareIds((prev) => {
      if (prev.includes(vehicleId)) {
        return prev.filter((id) => id !== vehicleId);
      }
      if (prev.length >= 3) {
        setCompareLimitNotice(
          "สามารถเปรียบเทียบรถได้สูงสุด 3 คันพร้อมกัน กรุณานำรถที่เลือกไว้เดิมออกก่อน"
        );
        return prev;
      }
      return [...prev, vehicleId];
    });
  }, []);

  const compareVehicles = useMemo(() => {
    return compareIds
      .map((id) => VEHICLES_SAMPLE.find((v) => v.id === id))
      .filter((v): v is VehicleRecord => Boolean(v));
  }, [compareIds]);

  const handleSelectVehicle = useCallback(
    (
      vehicle: VehicleRecord,
      initialTab: "overview" | "finance" | "book" = "overview"
    ) => {
      setDossierTab(initialTab);
      setSelectedVehicle(vehicle);
    },
    []
  );

  return (
    <div className="min-h-[100dvh] bg-[#080808] text-[#F3F1EC]">
      <Navigation
        compareCount={compareVehicles.length}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <main>
        <HeroStorySection />

        <ShowroomSection
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onSelectVehicle={handleSelectVehicle}
          compareLimitNotice={compareLimitNotice}
        />

        <WarrantyLedger />

        <SellVehicleSection />
      </main>

      <Footer />

      <VehicleDossierModal
        vehicle={selectedVehicle}
        initialTab={dossierTab}
        onClose={() => setSelectedVehicle(null)}
      />

      <CompareDrawer
        vehicles={compareVehicles}
        isOpen={compareOpen}
        onOpen={() => setCompareOpen(true)}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) =>
          setCompareIds((prev) => prev.filter((item) => item !== id))
        }
        onClearAll={() => {
          setCompareIds([]);
          setCompareOpen(false);
        }}
        onInspect={(v) => handleSelectVehicle(v, "overview")}
      />
    </div>
  );
}
