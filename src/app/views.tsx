"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/telemetry";
export function Views({ purchase }: { purchase?: string }) {
  const path = usePathname();
  useEffect(() => {
    if (purchase) track("purchase_complete", { season: purchase });
    else track("page_view", { path });
  }, [path, purchase]);
  return null;
}
