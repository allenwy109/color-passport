"use client";

import { useEffect } from "react";
import { initPostHog } from "@/lib/telemetry";

export function PostHogInit() {
  useEffect(() => {
    void initPostHog();
  }, []);
  return null;
}
