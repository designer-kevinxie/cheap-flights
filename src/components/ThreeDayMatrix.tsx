"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CalendarRange, Clock, ExternalLink } from "lucide-react";
import { VisaBadge } from "@/components/VisaBadge";
import {
  buildGoogleFlightsUrl,
  formatFlightDuration,
  formatJpy,
  generateHolidayWindows,
  isOriginDomesticOnlyWarning,
  sortDestinationsForShortTrip,
} from "@/lib/google-flights";
import type {
  CabinClass,
  DestinationInfo,
  OriginCode,
  SeedPricesDataset,
} from "@/types/flight";

interface ThreeDayMatrixProps {
  destinations: DestinationInfo[];
  seedDataset: SeedPricesDataset;
  origin: OriginCode;
  passengers: number;
  cabin: CabinClass;
}

type WindowFilter = "all" | "weekend" | "weekday";

export function ThreeDayMatrix({
  destinations,
  seedDataset,
  origin,
  passengers,
  cabin,
}: ThreeDayMatrixProps) {
  const [rangeStart, setRangeStart] = useState("2027-02-15");
  const [rangeEnd, setRangeEnd] = useState("2027-02-28");
  const [patternFilter, setPatternFilter] = useState<WindowFilter>("all");
  const [hideLongHaul, setHideLongHaul] = useState(false);

  const seedPriceMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of seedDataset.entries) {
      map.set(entry.destinationCode, entry.pricePerPersonJpy);
    }
    return map;
  }, [seedDataset.entries]);

  const sortedDestinations = useMemo(() => {
    const all = sortDestinationsForShortTrip(destinations, seedPriceMap);
    return hideLongHaul ? all.filter((d) => !d.isLongHaulFor3Day) : all;
  }, [destinations, seedPriceMap, hideLongHaul]);

  const windows = useMemo(
    () => generateHolidayWindows(rangeStart, rangeEnd, patternFilter),
    [rangeStart, rangeEnd, patternFilter],
  );

  return (
    <section aria-labelledby="matrix-heading" className="space-y-4">
      {/* Range & pattern filter bar */}
      <div className="rounded-xl border border-[#e2e5de] bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
            <label className="flex flex-col gap-1 rounded-lg border border-[#e2e5de] bg-[#fafbf9] px-3 py-2 focus-within:border-[#0f4c81] focus-within:bg-white">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525b68]">
                <CalendarRange className="size-3" aria-hidden="true" />
                比价区间起
              </span>
              <input
                type="date"
                value={rangeStart}
                onChange={(event) => {
                  const nextStart = event.target.value;
                  setRangeStart(nextStart);
                  if (nextStart > rangeEnd) {
                    setRangeEnd(nextStart);
                  }
                }}
                className="bg-transparent text-sm font-medium text-[#14181f] tabular-nums outline-none"
              />
            </label>

            <label className="flex flex-col gap-1 rounded-lg border border-[#e2e5de] bg-[#fafbf9] px-3 py-2 focus-within:border-[#0f4c81] focus-within:bg-white">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525b68]">
                <CalendarRange className="size-3" aria-hidden="true" />
                比价区间止
              </span>
              <input
                type="date"
                min={rangeStart}
                value={rangeEnd}
                onChange={(event) => setRangeEnd(event.target.value)}
                className="bg-transparent text-sm font-medium text-[#14181f] tabular-nums outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="radiogroup"
              aria-label="假期模式筛选"
              className="inline-flex rounded-lg border border-[#e2e5de] bg-[#eff1ec] p-0.5"
            >
              {(
                [
                  { value: "all", label: "全部三天窗" },
                  { value: "weekend", label: "周末（周五晚/周六早）" },
                  { value: "weekday", label: "平日三连休" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={patternFilter === option.value}
                  onClick={() => setPatternFilter(option.value)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    patternFilter === option.value
                      ? "bg-white text-[#14181f] shadow-xs"
                      : "text-[#525b68] hover:text-[#14181f]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs text-[#525b68] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideLongHaul}
                onChange={(event) => setHideLongHaul(event.target.checked)}
                className="size-4 rounded border-[#cbd1c6]"
              />
              <span>隐藏 &gt;4h 目的地</span>
            </label>
          </div>
        </div>
      </div>

      {/* Horizontal comparison table */}
      {windows.length === 0 ? (
        <div className="rounded-xl border border-[#e2e5de] bg-white px-4 py-8 text-center text-sm text-[#525b68]">
          当前区间未匹配到 3 天窗口，请拉长结束日期或切换为「全部三天窗」。
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#e2e5de] bg-white">
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="matrix-heading"
            className="matrix-scroll"
          >
            <table className="matrix-table text-left text-xs">
              <caption id="matrix-heading" className="sr-only">
                三天假期多目的地横向比价表（按日期窗口点击打开 Google Flights）
              </caption>
              <thead>
                <tr className="border-b border-[#e2e5de]">
                  <th
                    scope="col"
                    className="min-w-[168px] border-r border-[#e2e5de] px-3.5 py-3 font-semibold text-[#14181f]"
                  >
                    目的地 · 航程
                  </th>
                  {windows.map((win) => {
                    const isSeedWindow =
                      win.departDate === seedDataset.meta.departDate &&
                      win.returnDate === seedDataset.meta.returnDate;
                    return (
                      <th
                        key={win.id}
                        scope="col"
                        className={`min-w-[126px] border-r border-[#eff1ec] px-3 py-2.5 font-medium last:border-r-0 ${
                          isSeedWindow ? "bg-[#eaf2f8] text-[#0f4c81]" : "text-[#14181f]"
                        }`}
                      >
                        <div className="font-mono text-xs font-semibold tabular-nums">
                          {win.shortRange}
                        </div>
                        <div className="mt-0.5 text-[11px] font-normal text-[#525b68]">
                          {win.label}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eff1ec]">
                {sortedDestinations.map((dest) => {
                  const domesticOnlyFallback = isOriginDomesticOnlyWarning(origin, dest);
                  const effectiveOrigin: OriginCode = domesticOnlyFallback ? "KIX" : origin;
                  const seedPrice = seedPriceMap.get(dest.code);

                  return (
                    <tr
                      key={dest.code}
                      className={dest.isLongHaulFor3Day ? "bg-[#fafaf8]" : "bg-white"}
                    >
                      <th
                        scope="row"
                        className="border-r border-[#e2e5de] px-3.5 py-3 align-top font-normal"
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-sm font-semibold ${
                              dest.isLongHaulFor3Day ? "text-[#525b68]" : "text-[#14181f]"
                            }`}
                          >
                            {dest.city}
                          </span>
                          <span className="font-mono text-[11px] text-[#6e7785]">
                            {dest.code}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-0.5 font-mono text-[11px] text-[#6e7785] tabular-nums">
                            <Clock className="size-3" aria-hidden="true" />
                            {formatFlightDuration(dest.flightMinutes)}
                          </span>
                          {dest.isLongHaulFor3Day && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-orange-50 px-1 py-0.5 text-[10px] font-medium text-orange-900">
                              <AlertTriangle className="size-2.5" aria-hidden="true" />
                              &gt;4h
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5">
                          <VisaBadge destination={dest} showOfficialLink={false} />
                        </div>
                      </th>

                      {windows.map((win) => {
                        const isSeedCell =
                          effectiveOrigin === "KIX" &&
                          seedPrice !== undefined &&
                          win.departDate === seedDataset.meta.departDate &&
                          win.returnDate === seedDataset.meta.returnDate;

                        const cellUrl = buildGoogleFlightsUrl({
                          origin: effectiveOrigin,
                          destination: dest.code,
                          departDate: win.departDate,
                          returnDate: win.returnDate,
                          passengers,
                          cabin,
                        });

                        return (
                          <td
                            key={win.id}
                            className={`border-r border-[#eff1ec] px-2.5 py-2.5 align-middle last:border-r-0 ${
                              isSeedCell ? "bg-[#f4f8fc]" : ""
                            }`}
                          >
                            <a
                              href={cellUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex flex-col items-start justify-center rounded-lg border px-2.5 py-2 transition-colors ${
                                isSeedCell
                                  ? "border-[#0f4c81]/30 bg-white text-[#0f4c81] hover:border-[#0f4c81]"
                                  : "border-transparent bg-[#f6f7f4] text-[#525b68] hover:border-[#cbd1c6] hover:bg-white hover:text-[#0f4c81]"
                              }`}
                            >
                              {isSeedCell ? (
                                <>
                                  <span className="font-mono text-xs font-bold text-[#14181f] tabular-nums">
                                    {formatJpy(seedPrice)}
                                  </span>
                                  <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] text-[#0f4c81]">
                                    实时查价
                                    <ExternalLink className="size-2.5" aria-hidden="true" />
                                  </span>
                                </>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-medium">
                                  <span>查价</span>
                                  <ExternalLink className="size-3" aria-hidden="true" />
                                </span>
                              )}
                            </a>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
