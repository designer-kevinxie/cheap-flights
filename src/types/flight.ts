export type OriginCode = "KIX" | "ITM" | "UKB";

export type CabinClass = "economy" | "premium_economy" | "business";

export type TripPresetMode = "seed" | "weekend_fri" | "weekend_sat" | "weekday_3day";

export type VisaStatus = "domestic" | "home" | "evisa_confirm" | "confirm";

export interface OriginAirport {
  code: OriginCode;
  name: string;
  shortName: string;
  scope: "international_and_domestic" | "domestic_only" | "domestic_primary";
}

export interface DestinationInfo {
  code: string;
  city: string;
  airportName: string;
  region: "japan" | "east_asia" | "southeast_asia";
  countryLabel: string;
  flightMinutes: number;
  isLongHaulFor3Day: boolean;
  redEyeRisk: boolean;
  shortTripNote: string;
  visaStatus: VisaStatus;
  visaLabel: string;
  visaNote: string;
  visaOfficialLabel: string;
  visaOfficialUrl: string;
  recommendedOrigins: OriginCode[];
}

export interface SeedPriceEntry {
  destinationCode: string;
  originCode: OriginCode;
  pricePerPersonJpy: number;
  flightTimeNote: string;
  splitTicket: boolean;
  baggageExcluded: boolean;
  redEyeArrival: boolean;
}

export interface SeedPricesDataset {
  meta: {
    queriedAt: string;
    departDate: string;
    returnDate: string;
    passengers: number;
    cabin: CabinClass;
    currency: "JPY";
    tripType: "round_trip";
    priceBasis: string;
    disclaimer: string;
  };
  entries: SeedPriceEntry[];
}

export interface ThreeDayWindow {
  id: string;
  departDate: string;
  returnDate: string;
  pattern: "weekend_fri" | "weekend_sat" | "weekday";
  label: string;
  shortRange: string;
}
