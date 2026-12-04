import type { Metadata } from "next";
import { campaignTitle } from "@/data/campaign";
import { CampaignPlayer } from "./player";
import "../[slug]/[chapter]/novel.css";
import "./campaign.css";

export const metadata: Metadata = { title: campaignTitle };

export default function PlayCampaignPage() {
  return <CampaignPlayer />;
}
