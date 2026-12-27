"use client";

import { useMemo, useRef, useState } from "react";
import { CalendarDays, Compass, Info, Plane, TrendingDown } from "lucide-react";
import { DestinationDirectory } from "@/components/DestinationDirectory";
import { RankingCard } from "@/components/RankingCard";
import { SearchControls } from "@/components/SearchControls";
import { ThreeDayMatrix } from "@/components/ThreeDayMatrix";
import { addDays, getPresetDates } from "@/lib/google-flights";
import type {
  CabinClass,
  DestinationInfo,
  OriginCode,
  SeedPricesDataset,
  TripPresetMode,
} from "@/types/flight";

type TabId = "ranking" | "matrix";

interface FlightPlannerProps {
  seedDataset: SeedPricesDataset;
  destinations: DestinationInfo[];
}

export function FlightPlanner({ seedDataset, destinations }: FlightPlannerProps) {
  const [origin, setOrigin] = useState<OriginCode>("KIX");
  const [departDate, setDepartDate] = useState(seedDataset.meta.departDate);
  const [returnDate, setReturnDate] = useState(seedDataset.meta.returnDate);
  const [passengers, setPassengers] = useState(seedDataset.meta.passengers);
  const [cabin, setCabin] = useState<CabinClass>(seedDataset.meta.cabin);
  const [activePreset, setActivePreset] = useState<TripPresetMode | null>("seed");
  const [activeTab, setActiveTab] = useState<TabId>("ranking");

  const rankingTabRef = useRef<HTMLButtonElement>(null);
  const matrixTabRef = useRef<HTMLButtonElement>(null);

  const destinationMap = useMemo(() => {
    const map = new Map<string, DestinationInfo>();
    for (const dest of destinations) {
      map.set(dest.code, dest);
    }
    return map;
  }, [destinations]);

  const sortedSeedEntries = useMemo(
    () => [...seedDataset.entries].sort((a, b) => a.pricePerPersonJpy - b.pricePerPersonJpy),
    [seedDataset.entries],
  );

  const seedPriceMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of seedDataset.entries) {
      map.set(entry.destinationCode, entry.pricePerPersonJpy);
    }
    return map;
  }, [seedDataset.entries]);

  const handleDepartChange = (nextDepart: string) => {
    setDepartDate(nextDepart);
    setActivePreset(null);
    if (nextDepart > returnDate) {
      setReturnDate(addDays(nextDepart, 2));
    }
  };

  const handleReturnChange = (nextReturn: string) => {
    setReturnDate(nextReturn);
    setActivePreset(null);
  };

  const handleApplyPreset = (mode: TripPresetMode) => {
    const anchor = departDate || seedDataset.meta.departDate;
    const { departDate: nextDepart, returnDate: nextReturn } = getPresetDates(
      mode,
      anchor,
      seedDataset.meta.departDate,
      seedDataset.meta.returnDate,
    );
    setDepartDate(nextDepart);
    setReturnDate(nextReturn);
    setActivePreset(mode);
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const next: TabId = activeTab === "ranking" ? "matrix" : "ranking";
      setActiveTab(next);
      (next === "ranking" ? rankingTabRef : matrixTabRef).current?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveTab("ranking");
      rankingTabRef.current?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveTab("matrix");
      matrixTabRef.current?.focus();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-12 pt-5 sm:px-6">
      {/* Minimal header */}
      <header className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#0f4c81] text-white">
            <Plane className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[#14181f]">
              关西低价机票
            </h1>
            <p className="text-xs text-[#6e7785] tabular-nums">
              {origin} 出发 · {passengers}人 · 3天2晚优先 · 中国护照/日本在留
            </p>
          </div>
        </div>
      </header>

      {/* Primary controls */}
      <SearchControls
        origin={origin}
        onOriginChange={setOrigin}
        departDate={departDate}
        onDepartDateChange={handleDepartChange}
        returnDate={returnDate}
        onReturnDateChange={handleReturnChange}
        passengers={passengers}
        onPassengersChange={setPassengers}
        cabin={cabin}
        onCabinChange={setCabin}
        activePreset={activePreset}
        onApplyPreset={handleApplyPreset}
      />

      {/* Accessible tab navigation */}
      <div className="mt-5 border-b border-[#e2e5de]">
        <div
          role="tablist"
          aria-label="视图切换"
          onKeyDown={handleTabKeyDown}
          className="flex items-center gap-6 overflow-x-auto"
        >
          <button
            ref={rankingTabRef}
            id="tab-ranking"
            type="button"
            role="tab"
            aria-selected={activeTab === "ranking"}
            tabIndex={activeTab === "ranking" ? 0 : -1}
            onClick={() => setActiveTab("ranking")}
            className={`planner-tab inline-flex shrink-0 items-center gap-1.5 pb-2.5 pt-1 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "ranking"
                ? "text-[#0f4c81]"
                : "text-[#525b68] hover:text-[#14181f]"
            }`}
          >
            <TrendingDown className="size-4" aria-hidden="true" />
            <span>低价排行与查票</span>
          </button>

          <button
            ref={matrixTabRef}
            id="tab-matrix"
            type="button"
            role="tab"
            aria-selected={activeTab === "matrix"}
            tabIndex={activeTab === "matrix" ? 0 : -1}
            onClick={() => setActiveTab("matrix")}
            className={`planner-tab inline-flex shrink-0 items-center gap-1.5 pb-2.5 pt-1 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "matrix"
                ? "text-[#0f4c81]"
                : "text-[#525b68] hover:text-[#14181f]"
            }`}
          >
            <CalendarDays className="size-4" aria-hidden="true" />
            <span>三天假期比价</span>
          </button>
        </div>
      </div>

      {/* Main content panels */}
      <main className="mt-5 flex-1">
        {activeTab === "ranking" ? (
          <div
            role="tabpanel"
            aria-labelledby="tab-ranking"
            className="space-y-8"
          >
            {/* Seed price leaderboard */}
            <section aria-labelledby="seed-ranking-heading" className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="seed-ranking-heading"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14181f] tracking-tight"
                >
                  <Compass className="size-4 text-[#0f4c81]" aria-hidden="true" />
                  <span>参考低价榜（{seedDataset.meta.departDate.slice(5)} 去 · {seedDataset.meta.returnDate.slice(5)} 回）</span>
                </h2>
                <span className="font-mono text-xs text-[#6e7785] tabular-nums">
                  {seedDataset.meta.queriedAt} 查询 · 按每人往返价排序
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {sortedSeedEntries.map((entry, idx) => {
                  const destination = destinationMap.get(entry.destinationCode);
                  if (!destination) return null;
                  return (
                    <RankingCard
                      key={entry.destinationCode}
                      rank={idx + 1}
                      entry={entry}
                      destination={destination}
                      queriedAt={seedDataset.meta.queriedAt}
                      origin={origin}
                      departDate={departDate}
                      returnDate={returnDate}
                      passengers={passengers}
                      cabin={cabin}
                    />
                  );
                })}
              </div>
            </section>

            {/* Full destination directory */}
            <DestinationDirectory
              destinations={destinations}
              seedPriceMap={seedPriceMap}
              origin={origin}
              departDate={departDate}
              returnDate={returnDate}
              passengers={passengers}
              cabin={cabin}
            />
          </div>
        ) : (
          <div role="tabpanel" aria-labelledby="tab-matrix">
            <ThreeDayMatrix
              destinations={destinations}
              seedDataset={seedDataset}
              origin={origin}
              passengers={passengers}
              cabin={cabin}
            />
          </div>
        )}
      </main>

      {/* Concise factual disclaimer */}
      <footer className="mt-10 border-t border-[#e2e5de] pt-4 text-xs leading-relaxed text-[#6e7785]">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 size-3.5 shrink-0 text-[#525b68]" aria-hidden="true" />
          <p>
            {seedDataset.meta.disclaimer} 廉航标价多未含托运行李与选座费；中国护照持日本在留资格赴韩国、香港、台湾、泰国、越南等地的入境及签证政策可能随时调整，请务必在购票前通过对应官方机构确认。
          </p>
        </div>
      </footer>
    </div>
  );
}
