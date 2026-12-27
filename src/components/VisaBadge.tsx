import { ExternalLink, FileCheck2, ShieldAlert, ShieldCheck } from "lucide-react";
import type { DestinationInfo } from "@/types/flight";

interface VisaBadgeProps {
  destination: DestinationInfo;
  showOfficialLink?: boolean;
}

export function VisaBadge({ destination, showOfficialLink = true }: VisaBadgeProps) {
  const { visaStatus, visaLabel, visaNote, visaOfficialLabel, visaOfficialUrl } = destination;

  const badgeStyle =
    visaStatus === "domestic" || visaStatus === "home"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : visaStatus === "evisa_confirm"
        ? "border-sky-200 bg-sky-50 text-sky-900"
        : "border-amber-200 bg-amber-50 text-amber-900";

  const Icon =
    visaStatus === "domestic" || visaStatus === "home"
      ? ShieldCheck
      : visaStatus === "evisa_confirm"
        ? FileCheck2
        : ShieldAlert;

  return (
    <span className="inline-flex items-center gap-1.5 flex-wrap">
      <span
        title={visaNote}
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium leading-tight ${badgeStyle}`}
      >
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{visaLabel}</span>
      </span>
      {showOfficialLink && visaStatus !== "domestic" && (
        <a
          href={visaOfficialUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`${visaNote}（点击前往${visaOfficialLabel}）`}
          className="inline-flex items-center gap-0.5 text-xs text-[#525b68] underline decoration-[#cbd1c6] underline-offset-2 hover:text-[#0f4c81] hover:decoration-[#0f4c81] transition-colors"
        >
          <span>官方核实</span>
          <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
        </a>
      )}
    </span>
  );
}
