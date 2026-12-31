import { sandboxApi } from "@/lib/billingOrigin.mjs";
import { billingSandboxOrigin } from "@/lib/billing-sandbox";
import { verify } from "@/lib/checkout";
import { generateColorPassportPdf } from "@/lib/pdf/report";
export async function GET(req: Request) {
  if (billingSandboxOrigin()) return new Response("Billing access required", { status: 403 });
  const order = await verify(new URL(req.url).searchParams);
  if (!order) return new Response("Session unavailable", { status: 403 });
  const bytes = await generateColorPassportPdf(order.season);
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        'attachment; filename="tonefolio-color-passport-' +
        order.season.id +
        '.pdf"',
      "Cache-Control": "private, no-store",
    },
  });
}

import {findSeason} from "@/lib/color-seasons";
export async function POST(req:Request){
  const api = billingSandboxOrigin();
  const deny=()=>new Response("Billing access required",{status:403});
  if(!api||req.headers.get("origin")!=="https://tonefolio.aiotfy.com")return deny();
  const a=await req.json().catch(()=>null);
  const season=findSeason(a?.workspace);
  if(!season||!["early","standard"].includes(a.sku))return deny();
  const res=await fetch(api+"/v1/account/activate",{method:"POST",redirect:"error",cache:"no-store",
    headers:{"Content-Type":"application/json",Origin:"https://tonefolio.aiotfy.com"},
    body:JSON.stringify({product:"tonefolio",id:a.id,token:a.token,sku:a.sku,workspace:season.id})});
  if(!res.ok)return deny();
  const grant=await res.json();
  if(grant.sandbox!==(api===sandboxApi)||grant.workspace!==season.id||grant.sku!==a.sku)return deny();
  return new Response(new Uint8Array(await generateColorPassportPdf(season)),{headers:{"Content-Type":"application/pdf","Cache-Control":"private, no-store"}});
}
