import {
  AlertTriangle,
  CalendarClock,
  Clock,
  ExternalLink,
  Luggage,
  Moon,
  Split,
  Ticket,
} from "lucide-react";
import { VisaBadge } from "@/components/VisaBadge";
import {
  buildGoogleFlightsUrl,
  formatFlightDuration,
  formatJpy,
  isOriginDomesticOnlyWarning,
} from "@/lib/google-flights";
import type {
  CabinClass,
  DestinationInfo,
  OriginCode,
  SeedPriceEntry,
} from "@/types/flight";

interface RankingCardProps {
  rank: number;
  entry: SeedPriceEntry;
  destination: DestinationInfo;
  queriedAt: string;
  origin: OriginCode;
  departDate: string;
  returnDate: string;
  passengers: number;
  cabin: CabinClass;
}

export function RankingCard({
  rank,
  entry,
  destination,
  queriedAt,
  origin,
  departDate,
  returnDate,
  passengers,
  cabin,
}: RankingCardProps) {
  const effectiveOrigin: OriginCode = isOriginDomesticOnlyWarning(origin, destination)
    ? "KIX"
    : origin;

  const searchUrl = buildGoogleFlightsUrl({
    origin: effectiveOrigin,
    destination: destination.code,
    departDate,
    returnDate,
    passengers,
    cabin,
  });

  const totalPrice = entry.pricePerPersonJpy * passengers;
  const isDemoted = destination.isLongHaulFor3Day || entry.redEyeArrival;

  return (
    <article
      className={`rounded-xl border bg-white p-4 transition-colors ${
        rank === 1
          ? "border-[#0f4c81]/35 shadow-[0_2px_8px_rgba(15,76,129,0.06)]"
          : "border-[#e2e5de] hover:border-[#cbd1c6]"
      }`}
    >
      {/* Top row: Rank + City + Price */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex items-start gap-2.5">
          <span
            className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold tabular-nums ${
              rank === 1
                ? "bg-[#0f4c81] text-white"
                : "bg-[#eff1ec] text-[#525b68]"
            }`}
          >
            {String(rank).padStart(2, "0")}
          </span>

          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <h3 className="text-base font-semibold text-[#14181f] tracking-tight">
                {destination.city}
              </h3>
              <span className="font-mono text-xs font-medium text-[#525b68]">
                {destination.code}
              </span>
              <span className="inline-flex items-center gap-0.5 text-xs text-[#6e7785] tabular-nums">
                <Clock className="size-3" aria-hidden="true" />
                {formatFlightDuration(destination.flightMinutes)}
              </span>
            </div>

            <div className="mt-1.5">
              <VisaBadge destination={destination} />
            </div>
          </div>
        </div>

        {/* Price block */}
        <div className="shrink-0 text-right">
          <div className="flex items-baseline justify-end gap-0.5">
            <span className="font-mono text-lg font-bold tracking-tight text-[#14181f] tabular-nums">
              {formatJpy(entry.pricePerPersonJpy)}
            </span>
            <span className="text-[11px] text-[#6e7785]">/人</span>
          </div>
          <div className="font-mono text-xs text-[#525b68] tabular-nums">
            {passengers}人 {formatJpy(totalPrice)}
          </div>
        </div>
      </div>

      {/* Flight timing note */}
      <p className="mt-3 text-xs leading-relaxed text-[#525b68]">
        {entry.flightTimeNote}
      </p>

      {/* Structured factual chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="inline-flex items-center gap-1 rounded-md bg-[#eff1ec] px-2 py-0.5 text-[#525b68] tabular-nums">
          <CalendarClock className="size-3 shrink-0" aria-hidden="true" />
          {queriedAt} 查
        </span>

        <span
          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 ${
            entry.splitTicket
              ? "bg-amber-50 text-amber-900"
              : "bg-[#eff1ec] text-[#525b68]"
          }`}
        >
          {entry.splitTicket ? (
            <Split className="size-3 shrink-0" aria-hidden="true" />
          ) : (
            <Ticket className="size-3 shrink-0" aria-hidden="true" />
          )}
          {entry.splitTicket ? "分开出票" : "联程往返"}
        </span>

        {entry.baggageExcluded && (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-amber-900">
            <Luggage className="size-3 shrink-0" aria-hidden="true" />
            未含托运行李
          </span>
        )}

        {destination.isLongHaulFor3Day && (
          <span className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-2 py-0.5 text-orange-900">
            <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />
            单程&gt;4h · 三天偏紧
          </span>
        )}

        {entry.redEyeArrival && (
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
            <Moon className="size-3 shrink-0" aria-hidden="true" />
            留意红眼时段
          </span>
        )}
      </div>

      {/* Action footer */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#eff1ec] pt-3">
        <span className="text-[11px] font-mono text-[#6e7785] tabular-nums">
          {effectiveOrigin} → {destination.code}
          {isOriginDomesticOnlyWarning(origin, destination) ? "（国际线切 KIX）" : ""}
        </span>

        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            isDemoted
              ? "border border-[#cbd1c6] bg-white text-[#14181f] hover:border-[#0f4c81] hover:text-[#0f4c81]"
              : "bg-[#0f4c81] text-white hover:bg-[#0a3a64]"
          }`}
        >
          <span>Google Flights</span>
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
