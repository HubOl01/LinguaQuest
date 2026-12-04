import { Character } from "./character";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Профиль" };

export default function ProfilePage() {
  return <Character />;
}
