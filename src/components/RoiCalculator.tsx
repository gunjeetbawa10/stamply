"use client";

import { useState } from "react";
import { useCurrency } from "@/lib/currency";

export function RoiCalculator() {
  const { config, currency } = useCurrency();
  const [visitsPerWeek, setVisitsPerWeek] = useState(250);
  const [avgSpend, setAvgSpend] = useState(6);
  const [returnLift, setReturnLift] = useState(12);

  const monthlyVisits = visitsPerWeek * 4.33;
  const extraVisits = Math.round(monthlyVisits * (returnLift / 100));
  const extraRevenue = extraVisits * avgSpend;
  const estimatedRewardCost = Math.round((extraVisits / 8) * (avgSpend * 0.35));
  const netReturn = Math.max(0, extraRevenue - estimatedRewardCost);

  return (
    <div className="bg-[var(--surface)] border-2 border-[var(--ink)] p-6 sm:p-10 shadow-[8px_8px_0px_#DDD6C8]">
      <div className="grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-7">
          <div>
            <label className="flex items-center justify-between text-sm font-medium text-[var(--ink)] mb-2">
              <span>Weekly customers at the till</span>
              <span className="font-mono tabular-nums text-[var(--ink)]">
                {visitsPerWeek}
              </span>
            </label>
            <input
              type="range"
              min={50}
              max={1200}
              step={10}
              value={visitsPerWeek}
              onChange={(e) => setVisitsPerWeek(Number(e.target.value))}
              className="w-full accent-[#D9432F] cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[11px] text-[var(--ink-muted)] mt-1">
              <span>50</span>
              <span>600</span>
              <span>1,200</span>
            </div>
          </div>

          <div>
            <label className="flex items-center justify-between text-sm font-medium text-[var(--ink)] mb-2">
              <span>Average spend per visit ({currency})</span>
              <span className="font-mono tabular-nums text-[var(--ink)]">
                {config.symbol}
                {avgSpend.toFixed(2)}
              </span>
            </label>
            <input
              type="range"
              min={3}
              max={60}
              step={1}
              value={avgSpend}
              onChange={(e) => setAvgSpend(Number(e.target.value))}
              className="w-full accent-[#D9432F] cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[11px] text-[var(--ink-muted)] mt-1">
              <span>{config.symbol}3</span>
              <span>{config.symbol}30</span>
              <span>{config.symbol}60</span>
            </div>
          </div>

          <div>
            <label className="flex items-center justify-between text-sm font-medium text-[var(--ink)] mb-2">
              <span>Estimated extra repeat visits</span>
              <span className="font-mono tabular-nums text-[var(--ink)]">
                +{returnLift}%
              </span>
            </label>
            <input
              type="range"
              min={5}
              max={25}
              step={1}
              value={returnLift}
              onChange={(e) => setReturnLift(Number(e.target.value))}
              className="w-full accent-[#D9432F] cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[11px] text-[var(--ink-muted)] mt-1">
              <span>+5% (cautious)</span>
              <span>+15%</span>
              <span>+25%</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 lg:border-l lg:border-[var(--rule)] lg:pl-10 space-y-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Estimated net return / month ({currency})
            </p>
            <p className="font-mono text-5xl sm:text-6xl font-semibold text-[var(--success)] tabular-nums mt-2 tracking-tight">
              {config.symbol}
              {netReturn.toLocaleString(config.locale)}
            </p>
          </div>

          <div className="space-y-2 border-t border-[var(--rule)] pt-4 text-sm">
            <div className="flex justify-between text-[var(--ink-muted)]">
              <span>Extra visits per month</span>
              <span className="font-mono text-[var(--ink)] tabular-nums">
                +{extraVisits}
              </span>
            </div>
            <div className="flex justify-between text-[var(--ink-muted)]">
              <span>Extra gross takings</span>
              <span className="font-mono text-[var(--ink)] tabular-nums">
                {config.symbol}
                {extraRevenue.toLocaleString(config.locale)}
              </span>
            </div>
            <div className="flex justify-between text-[var(--ink-muted)]">
              <span>Est. reward cost (35% margin)</span>
              <span className="font-mono text-[var(--ink)] tabular-nums">
                −{config.symbol}
                {estimatedRewardCost.toLocaleString(config.locale)}
              </span>
            </div>
          </div>

          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            Assumptions: 4.33 weeks per month, 1 free item per 8 stamps, and ingredient cost
            at 35% of menu price. Subscription fee not deducted.
          </p>
        </div>
      </div>
    </div>
  );
}
