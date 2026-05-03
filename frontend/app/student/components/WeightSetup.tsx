"use client";

import { useState } from "react";

type Props = {
  onComplete: (totalKg: number) => void;
};

const BAG_PRESETS = [
  { label: "23 kg", value: 23 },
  { label: "30 kg", value: 30 },
  { label: "32 kg", value: 32 },
];

export default function WeightSetup({ onComplete }: Props) {
  const [bags, setBags] = useState(1);
  const [weightPerBag, setWeightPerBag] = useState(23);
  const [custom, setCustom] = useState(false);
  const [customWeight, setCustomWeight] = useState("");

  const perBag = custom ? parseFloat(customWeight) || 0 : weightPerBag;
  const total = bags * perBag;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Brand */}
        <div className="text-center mb-8">
          <p className="text-indigo-300 font-medium text-sm tracking-widest uppercase mb-2">
            PackOrPass — Student Mode
          </p>
          <h1 className="text-3xl font-bold text-white leading-tight">
            How much can you pack? ✈️
          </h1>
          <p className="mt-2 text-indigo-300 text-sm">
            Enter your baggage allowance and we&apos;ll optimize your packing list.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8 space-y-7">
          {/* Number of bags */}
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-3">
              How many bags are you checking in?
            </label>
            <div className="flex gap-3">
              {[1, 2].map((n) => (
                <button
                  key={n}
                  onClick={() => setBags(n)}
                  className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                    bags === n
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                  }`}
                >
                  {n} bag{n > 1 ? "s" : ""}
                </button>
              ))}
            </div>
          </div>

          {/* Weight per bag */}
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-3">
              Weight limit per bag
            </label>
            <div className="flex gap-2 flex-wrap">
              {BAG_PRESETS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => {
                    setWeightPerBag(p.value);
                    setCustom(false);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                    !custom && weightPerBag === p.value
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <button
                onClick={() => setCustom(true)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                  custom
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                }`}
              >
                Custom
              </button>
            </div>
            {custom && (
              <input
                type="number"
                value={customWeight}
                onChange={(e) => setCustomWeight(e.target.value)}
                placeholder="Enter kg"
                min="1"
                max="50"
                className="mt-3 w-32 px-3 py-2 border-2 border-indigo-300 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                autoFocus
              />
            )}
          </div>

          {/* Summary */}
          <div className="bg-indigo-50 rounded-2xl px-5 py-4 border border-indigo-100">
            <p className="text-xs text-indigo-500 font-medium uppercase tracking-wide mb-1">
              Your total weight budget
            </p>
            <p className="text-3xl font-bold text-indigo-700">
              {total > 0 ? `${total} kg` : "—"}
            </p>
            {total > 0 && (
              <p className="text-xs text-indigo-400 mt-1">
                {bags} bag{bags > 1 ? "s" : ""} × {perBag} kg each
              </p>
            )}
          </div>

          <button
            onClick={() => total > 0 && onComplete(total)}
            disabled={total <= 0}
            className="w-full py-4 bg-indigo-600 text-white font-bold text-base rounded-2xl hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200"
          >
            Build My Packing List →
          </button>
        </div>

        <p className="text-center text-indigo-400 text-xs mt-5">
          Prices are estimates based on current market data. Tap any item for live prices.
        </p>
      </div>
    </div>
  );
}
