"use client";
import dynamic from "next/dynamic";
import { billingSandboxOrigin } from "@/lib/billing-sandbox";
export { useAccess } from "./billingAccess";

const BillingSandbox = process.env.NEXT_PUBLIC_BILLING_SANDBOX
  ? dynamic(() => import("./BillingSandbox"), { ssr: false })
  : null;

export default function BillingAccount(props: { product: string; origin: string }) {
  const api = billingSandboxOrigin();
  return BillingSandbox && api ? <BillingSandbox {...props} api={api} /> : null;
}
