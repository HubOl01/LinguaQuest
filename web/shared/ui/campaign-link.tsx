"use client";

import Link from "next/link";
import { useCampaign } from "@/stores/campaign";

export function CampaignLink({ className }: { className: string }) {
  const saved = useCampaign();

  return <Link className={className} href={saved ? "/play/campaign" : "/campaign"}>
    {saved?.step === "epilogue" ? "Открыть эпилог" : saved ? "Продолжить игру" : "Сюжетная кампания"}
  </Link>;
}
