"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Moon,
} from "lucide-react";
import { VisaBadge } from "@/components/VisaBadge";
import {
  buildGoogleFlightsUrl,
  formatFlightDuration,
  formatJpy,
  isOriginDomesticOnlyWarning,
  sortDestinationsForShortTrip,
} from "@/lib/google-flights";
import type { CabinClass, DestinationInfo, OriginCode } from "@/types/flight";

type FilterKey = "all" | "fit3day" | "japan" | "overseas";

interface DestinationDirectoryProps {
  destinations: DestinationInfo[];
  seedPriceMap: Map<string, number>;
  origin: OriginCode;
  departDate: string;
  returnDate: string;
  passengers: number;
  cabin: CabinClass;
}

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "fit3day", label: "适合三天假" },
  { key: "japan", label: "日本国内" },
  { key: "overseas", label: "周边海外" },
];

export function DestinationDirectory({
  destinations,
  seedPriceMap,
  origin,
  departDate,
  returnDate,
  passengers,
  cabin,
}: DestinationDirectoryProps) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [copied, setCopied] = useState(false);

  const sorted = sortDestinationsForShortTrip(destinations, seedPriceMap);
  const filtered = sorted.filter((dest) => {
    if (filter === "fit3day") return !dest.isLongHaulFor3Day && !dest.redEyeRisk;
    if (filter === "japan") return dest.region === "japan";
    if (filter === "overseas") return dest.region !== "japan";
    return true;
  });

  const handleCopyAllLinks = async () => {
    const lines = filtered.map((dest) => {
      const effectiveOrigin: OriginCode = isOriginDomesticOnlyWarning(origin, dest)
        ? "KIX"
        : origin;
      const url = buildGoogleFlightsUrl({
        origin: effectiveOrigin,
        destination: dest.code,
        departDate,
        returnDate,
        passengers,
        cabin,
      });
      return `${dest.city}(${dest.code}) ${effectiveOrigin}→${dest.code}: ${url}`;
    });

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-labelledby="all-destinations-heading" className="space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="all-destinations-heading"
          className="text-sm font-semibold text-[#14181f] tracking-tight"
        >
          全部目的地直达查票
        </h2>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex rounded-lg border border-[#e2e5de] bg-[#eff1ec] p-0.5">
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  filter === item.key
                    ? "bg-white text-[#14181f] shadow-xs"
                    : "text-[#525b68] hover:text-[#14181f]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyAllLinks}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e5de] bg-white px-2.5 py-1.5 text-xs font-medium text-[#525b68] hover:border-[#0f4c81] hover:text-[#0f4c81] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-700" aria-hidden="true" />
                <span>已复制 {filtered.length} 条</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" aria-hidden="true" />
                <span>复制全部链接</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="divide-y divide-[#eff1ec] overflow-hidden rounded-xl border border-[#e2e5de] bg-white">
        {filtered.map((dest) => {
          const domesticOnlyFallback = isOriginDomesticOnlyWarning(origin, dest);
          const effectiveOrigin: OriginCode = domesticOnlyFallback ? "KIX" : origin;
          const seedPrice = seedPriceMap.get(dest.code);
          const url = buildGoogleFlightsUrl({
            origin: effectiveOrigin,
            destination: dest.code,
            departDate,
            returnDate,
            passengers,
            cabin,
          });
          const isDemoted = dest.isLongHaulFor3Day || dest.redEyeRisk;

          return (
            <div
              key={dest.code}
              className={`flex flex-col gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between ${
                isDemoted ? "bg-[#fafaf8]" : "bg-white"
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-sm font-semibold ${
                      isDemoted ? "text-[#525b68]" : "text-[#14181f]"
                    }`}
                  >
                    {dest.city}
                  </span>
                  <span className="font-mono text-xs text-[#6e7785]">{dest.code}</span>
                  <span className="inline-flex items-center gap-0.5 font-mono text-xs text-[#525b68] tabular-nums">
                    <Clock className="size-3" aria-hidden="true" />
                    {formatFlightDuration(dest.flightMinutes)}
                  </span>

                  {dest.isLongHaulFor3Day && (
                    <span className="inline-flex items-center gap-1 rounded bg-orange-50 px-1.5 py-0.5 text-[11px] font-medium text-orange-900">
                      <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />
                      &gt;4h · 不适合三天假
                    </span>
                  )}
                  {dest.redEyeRisk && (
                    <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                      <Moon className="size-3 shrink-0" aria-hidden="true" />
                      红眼风险
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <VisaBadge destination={dest} />
                  <span className="text-xs text-[#6e7785]">{dest.shortTripNote}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end shrink-0">
                <div className="text-left sm:text-right">
                  {seedPrice !== undefined ? (
                    <div className="font-mono text-sm font-semibold text-[#14181f] tabular-nums">
                      {formatJpy(seedPrice)}
                      <span className="ml-0.5 text-[11px] font-normal text-[#6e7785]">
                        /人参考
                      </span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#6e7785]">实时查询</div>
                  )}
                  {domesticOnlyFallback && (
                    <div className="text-[11px] text-amber-800">ITM仅国内 · 自动切KIX</div>
                  )}
                </div>

                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    isDemoted
                      ? "border border-[#cbd1c6] bg-white text-[#525b68] hover:border-[#0f4c81] hover:text-[#0f4c81]"
                      : "border border-[#0f4c81]/25 bg-[#eaf2f8] text-[#0f4c81] hover:bg-[#0f4c81] hover:text-white"
                  }`}
                >
                  <span>查票</span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
