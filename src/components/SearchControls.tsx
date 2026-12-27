"use client";

import { Calendar, Minus, PlaneTakeoff, Plus, Users } from "lucide-react";
import {
  CABIN_OPTIONS,
  ORIGIN_AIRPORTS,
  formatTripSpan,
  getWeekdayLabel,
} from "@/lib/google-flights";
import type { CabinClass, OriginCode, TripPresetMode } from "@/types/flight";

interface SearchControlsProps {
  origin: OriginCode;
  onOriginChange: (origin: OriginCode) => void;
  departDate: string;
  onDepartDateChange: (date: string) => void;
  returnDate: string;
  onReturnDateChange: (date: string) => void;
  passengers: number;
  onPassengersChange: (count: number) => void;
  cabin: CabinClass;
  onCabinChange: (cabin: CabinClass) => void;
  activePreset: TripPresetMode | null;
  onApplyPreset: (mode: TripPresetMode) => void;
}

const PRESETS: { mode: TripPresetMode; label: string }[] = [
  { mode: "seed", label: "参考档 02/17–19" },
  { mode: "weekend_fri", label: "周五晚→周日晚" },
  { mode: "weekend_sat", label: "周六早→周日晚" },
  { mode: "weekday_3day", label: "平日三连休" },
];

export function SearchControls({
  origin,
  onOriginChange,
  departDate,
  onDepartDateChange,
  returnDate,
  onReturnDateChange,
  passengers,
  onPassengersChange,
  cabin,
  onCabinChange,
  activePreset,
  onApplyPreset,
}: SearchControlsProps) {
  const tripSpan = formatTripSpan(departDate, returnDate);

  return (
    <section
      aria-label="航班查询条件"
      className="rounded-xl border border-[#e2e5de] bg-white p-4 shadow-[0_1px_2px_rgba(20,24,31,0.04)]"
    >
      <div className="flex flex-col gap-3.5">
        {/* Top row: Origin segmented selector + 3-day trip presets */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <PlaneTakeoff className="size-4 text-[#0f4c81] shrink-0" aria-hidden="true" />
            <div
              role="radiogroup"
              aria-label="关西出发机场"
              className="inline-flex rounded-lg border border-[#e2e5de] bg-[#eff1ec] p-0.5"
            >
              {ORIGIN_AIRPORTS.map((airport) => {
                const selected = origin === airport.code;
                return (
                  <button
                    key={airport.code}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onOriginChange(airport.code)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? "bg-white text-[#14181f] shadow-xs"
                        : "text-[#525b68] hover:text-[#14181f]"
                    }`}
                  >
                    {airport.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {PRESETS.map((preset) => {
              const isActive = activePreset === preset.mode;
              return (
                <button
                  key={preset.mode}
                  type="button"
                  onClick={() => onApplyPreset(preset.mode)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#0f4c81] bg-[#eaf2f8] text-[#0f4c81]"
                      : "border-[#e2e5de] bg-white text-[#525b68] hover:border-[#cbd1c6] hover:text-[#14181f]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs grid: Dates + Passengers + Cabin */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          {/* Departure date */}
          <label className="sm:col-span-4 flex flex-col gap-1 rounded-lg border border-[#e2e5de] bg-[#fafbf9] px-3 py-2 focus-within:border-[#0f4c81] focus-within:bg-white transition-colors">
            <span className="flex items-center justify-between text-[11px] font-medium text-[#525b68]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3" aria-hidden="true" />
                去程
              </span>
              <span className="tabular-nums text-[#0f4c81]">{getWeekdayLabel(departDate)}</span>
            </span>
            <input
              id="depart-date"
              type="date"
              value={departDate}
              onChange={(event) => onDepartDateChange(event.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#14181f] tabular-nums outline-none"
            />
          </label>

          {/* Return date */}
          <label className="sm:col-span-4 flex flex-col gap-1 rounded-lg border border-[#e2e5de] bg-[#fafbf9] px-3 py-2 focus-within:border-[#0f4c81] focus-within:bg-white transition-colors">
            <span className="flex items-center justify-between text-[11px] font-medium text-[#525b68]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3" aria-hidden="true" />
                返程
              </span>
              <span className="tabular-nums text-[#0f4c81]">
                {getWeekdayLabel(returnDate)} · {tripSpan}
              </span>
            </span>
            <input
              id="return-date"
              type="date"
              min={departDate}
              value={returnDate}
              onChange={(event) => onReturnDateChange(event.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#14181f] tabular-nums outline-none"
            />
          </label>

          {/* Passengers stepper */}
          <div className="sm:col-span-2 flex flex-col justify-between gap-1 rounded-lg border border-[#e2e5de] bg-[#fafbf9] px-3 py-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525b68]">
              <Users className="size-3" aria-hidden="true" />
              人数
            </span>
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                aria-label="减少人数"
                disabled={passengers <= 1}
                onClick={() => onPassengersChange(Math.max(1, passengers - 1))}
                className="inline-flex size-7 items-center justify-center rounded-md border border-[#e2e5de] bg-white text-[#14181f] hover:border-[#0f4c81] disabled:opacity-40 cursor-pointer"
              >
                <Minus className="size-3.5" aria-hidden="true" />
              </button>
              <span className="text-sm font-semibold tabular-nums text-[#14181f]">
                {passengers}人
              </span>
              <button
                type="button"
                aria-label="增加人数"
                disabled={passengers >= 6}
                onClick={() => onPassengersChange(Math.min(6, passengers + 1))}
                className="inline-flex size-7 items-center justify-center rounded-md border border-[#e2e5de] bg-white text-[#14181f] hover:border-[#0f4c81] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Cabin class */}
          <label className="sm:col-span-2 flex flex-col justify-between gap-1 rounded-lg border border-[#e2e5de] bg-[#fafbf9] px-3 py-2 focus-within:border-[#0f4c81] focus-within:bg-white transition-colors">
            <span className="text-[11px] font-medium text-[#525b68]">舱位</span>
            <select
              id="cabin-class"
              value={cabin}
              onChange={(event) => onCabinChange(event.target.value as CabinClass)}
              className="w-full bg-transparent text-sm font-medium text-[#14181f] outline-none cursor-pointer"
            >
              {CABIN_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}
