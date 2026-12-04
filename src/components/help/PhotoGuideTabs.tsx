"use client";

import { useState } from "react";
import { Bug, CheckCircle2, Flower2, Leaf, Trees } from "lucide-react";

type GuideTabId = "leaf" | "pests" | "whole" | "fruit";

interface GuideTab {
  id: GuideTabId;
  label: string;
  icon: typeof Leaf;
  distance: string;
  focusTip: string;
  extraAngle: string;
}

const TABS: GuideTab[] = [
  {
    id: "leaf",
    label: "Leaf Spots",
    icon: Leaf,
    distance: "Hold your phone about 15–20 cm (one hand-span) from the leaf.",
    focusTip:
      "Tap the screen right on the spots or yellow area so the camera focuses sharply on the damage, not the ground behind it.",
    extraAngle:
      "Include one healthy-looking green leaf next to the sick leaf if possible. It helps compare color clearly.",
  },
  {
    id: "pests",
    label: "Insects & Pests",
    icon: Bug,
    distance: "Get as close as your camera stays sharp — never blurry.",
    focusTip:
      "Gently turn one leaf over and check the underside. Many tiny bugs, eggs, and whiteflies hide under leaves.",
    extraAngle:
      "Place a plain piece of paper or your palm behind tiny insects so the camera focuses on them easily.",
  },
  {
    id: "whole",
    label: "Whole Plant",
    icon: Trees,
    distance: "Step back 1–2 meters so the entire plant fits inside the frame.",
    focusTip:
      "Show the soil around the base of the stem too. Wilting or drooping often starts from root or water problems.",
    extraAngle:
      "Upload this together with a close-up leaf photo (you can upload up to 3 photos per scan).",
  },
  {
    id: "fruit",
    label: "Fruit & Flowers",
    icon: Flower2,
    distance: "Hold the phone 15–25 cm away in soft daylight.",
    focusTip:
      "Show where the fruit or flower joins the stem, plus any dark patches, cracks, or holes.",
    extraAngle:
      "Avoid bright camera flash — flash creates white glare on shiny fruits like tomatoes, peppers, and mangoes.",
  },
];

export function PhotoGuideTabs() {
  const [activeId, setActiveId] = useState<GuideTabId>("leaf");
  const activeTab = TABS.find((tab) => tab.id === activeId) ?? TABS[0];

  return (
    <section
      aria-labelledby="photo-angle-heading"
      className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-5 sm:p-6"
    >
      <h2
        id="photo-angle-heading"
        className="text-xl font-extrabold text-[#0f2414]"
      >
        Pick what you want to photograph
      </h2>
      <p className="mt-1 text-base text-[#2c4631]">
        Tap a button below to see the best way to frame that part of your plant.
      </p>

      <div
        role="tablist"
        aria-label="Plant photo angle options"
        className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => setActiveId(tab.id)}
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-sm font-bold transition-colors ${
                isSelected
                  ? "border-[#15803d] bg-[#15803d] text-white"
                  : "border-[#b8d2b7] bg-[#f3f7f2] text-[#0f2414] hover:bg-[#dcfce7]"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${activeTab.id}`}
        aria-labelledby={`tab-${activeTab.id}`}
        className="mt-5 space-y-3 rounded-2xl border-2 border-[#d8e8d7] bg-[#f3f7f2] p-4 sm:p-5"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-[#15803d]"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold text-[#0f2414]">How close to hold</p>
            <p className="text-base text-[#2c4631]">{activeTab.distance}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-[#15803d]"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold text-[#0f2414]">Where to point</p>
            <p className="text-base text-[#2c4631]">{activeTab.focusTip}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-[#15803d]"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold text-[#0f2414]">Helpful extra photo</p>
            <p className="text-base text-[#2c4631]">{activeTab.extraAngle}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
