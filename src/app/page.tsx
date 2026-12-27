import destinationsData from "@/data/destinations.json";
import seedPricesData from "@/data/seed-prices.json";
import { FlightPlanner } from "@/components/FlightPlanner";
import type { DestinationInfo, SeedPricesDataset } from "@/types/flight";

export default function HomePage() {
  const seedDataset = seedPricesData as SeedPricesDataset;
  const destinations = destinationsData as DestinationInfo[];

  return <FlightPlanner seedDataset={seedDataset} destinations={destinations} />;
}
