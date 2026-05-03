"use client";

import { useState } from "react";
import WeightSetup from "./components/WeightSetup";
import PackingList from "./components/PackingList";
import { PRESET_ITEMS } from "./data/items";

type CheckedMap = Record<string, boolean>;

const DEFAULT_CHECKED: CheckedMap = Object.fromEntries(
  PRESET_ITEMS.map((item) => [item.id, item.tier === "bring"])
);

export default function StudentPage() {
  const [bagWeight, setBagWeight] = useState<number | null>(null);
  const [checked, setChecked] = useState<CheckedMap>(DEFAULT_CHECKED);

  function handleToggle(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  if (!bagWeight) {
    return <WeightSetup onComplete={(kg) => setBagWeight(kg)} />;
  }

  return (
    <PackingList
      items={PRESET_ITEMS}
      bagWeight={bagWeight}
      checked={checked}
      onToggle={handleToggle}
    />
  );
}
