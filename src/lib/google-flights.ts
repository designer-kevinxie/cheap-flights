import type {
  CabinClass,
  DestinationInfo,
  OriginAirport,
  OriginCode,
  ThreeDayWindow,
} from "@/types/flight";

export const ORIGIN_AIRPORTS: OriginAirport[] = [
  {
    code: "KIX",
    name: "关西国际机场",
    shortName: "关西 KIX",
    scope: "international_and_domestic",
  },
  {
    code: "ITM",
    name: "大阪伊丹机场",
    shortName: "伊丹 ITM",
    scope: "domestic_only",
  },
  {
    code: "UKB",
    name: "神户机场",
    shortName: "神户 UKB",
    scope: "domestic_primary",
  },
];

export const CABIN_OPTIONS: { value: CabinClass; label: string; queryToken: string }[] = [
  { value: "economy", label: "经济舱", queryToken: "" },
  { value: "premium_economy", label: "高端经济舱", queryToken: "premium economy" },
  { value: "business", label: "商务舱", queryToken: "business class" },
];

export interface GoogleFlightsLinkParams {
  origin: OriginCode;
  destination: string;
  departDate: string;
  returnDate: string;
  passengers: number;
  cabin: CabinClass;
}

/**
 * Generates a direct Google Flights search URL pinned to JPY and zh-CN.
 */
export function buildGoogleFlightsUrl({
  origin,
  destination,
  departDate,
  returnDate,
  passengers,
  cabin,
}: GoogleFlightsLinkParams): string {
  const paxText = passengers === 1 ? "1 adult" : `${passengers} adults`;
  const cabinToken = CABIN_OPTIONS.find((item) => item.value === cabin)?.queryToken ?? "";
  const queryParts = [
    `Round trip flights from ${origin} to ${destination}`,
    `on ${departDate}`,
    `returning ${returnDate}`,
    `for ${paxText}`,
  ];
  if (cabinToken) {
    queryParts.push(cabinToken);
  }

  const searchParams = new URLSearchParams({
    q: queryParts.join(" "),
    curr: "JPY",
    hl: "zh-CN",
    gl: "JP",
  });

  return `https://www.google.com/travel/flights?${searchParams.toString()}`;
}

export function formatJpy(amount: number): string {
  return `¥${Math.round(amount).toLocaleString("ja-JP")}`;
}

export function formatFlightDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours}h`;
  return `${hours}h${mins.toString().padStart(2, "0")}m`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

export function toIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const date = parseIsoDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}

export function diffDays(startIso: string, endIso: string): number {
  const ms = parseIsoDate(endIso).getTime() - parseIsoDate(startIso).getTime();
  return Math.round(ms / 86400000);
}

const WEEKDAY_CN = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] as const;

export function getWeekdayLabel(iso: string): string {
  return WEEKDAY_CN[parseIsoDate(iso).getUTCDay()] ?? "";
}

export function formatShortDate(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${m}/${d}`;
}

export function formatTripSpan(departDate: string, returnDate: string): string {
  const nights = diffDays(departDate, returnDate);
  if (nights < 0) return "日期无效";
  if (nights === 0) return "当天往返";
  return `${nights + 1}天${nights}晚`;
}

/**
 * Computes preset 3-day-2-night windows anchored near a reference date.
 */
export function getPresetDates(
  mode: "seed" | "weekend_fri" | "weekend_sat" | "weekday_3day",
  anchorIso: string,
  seedDepart: string,
  seedReturn: string,
): { departDate: string; returnDate: string } {
  if (mode === "seed") {
    return { departDate: seedDepart, returnDate: seedReturn };
  }

  const base = parseIsoDate(anchorIso);
  const currentDay = base.getUTCDay(); // 0=Sun .. 6=Sat

  if (mode === "weekend_fri") {
    // Next Friday -> Sunday (2 nights, 3 days)
    const offset = (5 - currentDay + 7) % 7 || 7;
    const depart = addDays(anchorIso, offset);
    return { departDate: depart, returnDate: addDays(depart, 2) };
  }

  if (mode === "weekend_sat") {
    // Next Saturday -> Monday (or Sat early -> Sun late; 2 nights = Sat -> Mon, or 1 night = Sat -> Sun)
    // User persona: "周六早出发、周日晚回" -> Sat to Sun (2天1晚周末极限) OR Fri night -> Sun night (3天2晚).
    // Here we map weekend_sat to Sat -> Sun so users can directly test 周六早去周日晚回!
    const offset = (6 - currentDay + 7) % 7 || 7;
    const depart = addDays(anchorIso, offset);
    return { departDate: depart, returnDate: addDays(depart, 1) };
  }

  // weekday_3day: next Tuesday -> Thursday (or Wednesday -> Friday)
  const offset = (3 - currentDay + 7) % 7 || 7;
  const depart = addDays(anchorIso, offset);
  return { departDate: depart, returnDate: addDays(depart, 2) };
}

/**
 * Generates candidate 3-day-2-night (and Sat->Sun weekend) windows within a date range.
 */
export function generateHolidayWindows(
  rangeStart: string,
  rangeEnd: string,
  filter: "all" | "weekend" | "weekday",
): ThreeDayWindow[] {
  const totalDays = diffDays(rangeStart, rangeEnd);
  if (totalDays < 1) return [];

  // Cap range scan to 45 days to keep the comparison matrix compact and responsive.
  const maxOffset = Math.min(totalDays, 45);
  const windows: ThreeDayWindow[] = [];

  for (let offset = 0; offset <= maxOffset; offset += 1) {
    const departDate = addDays(rangeStart, offset);
    const dayOfWeek = parseIsoDate(departDate).getUTCDay();

    // Friday -> Sunday (3天2晚，周五晚出发周日晚回)
    if (dayOfWeek === 5) {
      const returnDate = addDays(departDate, 2);
      if (diffDays(returnDate, rangeEnd) >= 0 && (filter === "all" || filter === "weekend")) {
        windows.push({
          id: `${departDate}_${returnDate}`,
          departDate,
          returnDate,
          pattern: "weekend_fri",
          label: "周五晚→周日晚",
          shortRange: `${formatShortDate(departDate)}–${formatShortDate(returnDate)}`,
        });
      }
    }

    // Saturday -> Sunday (周末两天一晚，周六早去周日晚回)
    if (dayOfWeek === 6) {
      const returnDate = addDays(departDate, 1);
      if (diffDays(returnDate, rangeEnd) >= 0 && (filter === "all" || filter === "weekend")) {
        windows.push({
          id: `${departDate}_${returnDate}`,
          departDate,
          returnDate,
          pattern: "weekend_sat",
          label: "周六早→周日晚",
          shortRange: `${formatShortDate(departDate)}–${formatShortDate(returnDate)}`,
        });
      }
    }

    // Weekday 3-day-2-night: Mon->Wed, Tue->Thu, Wed->Fri
    if (dayOfWeek >= 1 && dayOfWeek <= 3) {
      const returnDate = addDays(departDate, 2);
      if (diffDays(returnDate, rangeEnd) >= 0 && (filter === "all" || filter === "weekday")) {
        windows.push({
          id: `${departDate}_${returnDate}`,
          departDate,
          returnDate,
          pattern: "weekday",
          label: `平日 ${getWeekdayLabel(departDate)}→${getWeekdayLabel(returnDate)}`,
          shortRange: `${formatShortDate(departDate)}–${formatShortDate(returnDate)}`,
        });
      }
    }
  }

  return windows.slice(0, 10);
}

/**
 * Ranks destinations for a 3-day Kansai trip:
 * 1) Fit for 3-day trip (flight <= 4h & no red-eye penalty) first
 * 2) Destinations with seed prices sorted by lowest per-person price
 * 3) Remaining destinations sorted by shortest flight duration
 */
export function sortDestinationsForShortTrip(
  destinations: DestinationInfo[],
  seedPriceMap: Map<string, number>,
): DestinationInfo[] {
  return [...destinations].sort((a, b) => {
    const aPenalty = a.isLongHaulFor3Day ? 1 : 0;
    const bPenalty = b.isLongHaulFor3Day ? 1 : 0;
    if (aPenalty !== bPenalty) return aPenalty - bPenalty;

    const aPrice = seedPriceMap.get(a.code);
    const bPrice = seedPriceMap.get(b.code);
    if (aPrice !== undefined && bPrice !== undefined) {
      return aPrice - bPrice;
    }
    if (aPrice !== undefined) return -1;
    if (bPrice !== undefined) return 1;

    return a.flightMinutes - b.flightMinutes;
  });
}

export function isOriginDomesticOnlyWarning(
  origin: OriginCode,
  destination: DestinationInfo,
): boolean {
  return origin === "ITM" && destination.region !== "japan";
}
