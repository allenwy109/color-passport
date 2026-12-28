import { SITE } from "@/lib/brand";
import { HOME_FAQS, HOME_HOWTO } from "@/lib/geo-content";
import {
  faqPageSchema,
  howToSchema,
  softwareApplicationSchema,
} from "@/lib/schema";
import HomeClient from "./home-client";
import Walkthrough from "./walkthrough";
import { Instructions, JsonLd, Questions } from "./structured-content";

export default function Home() {
  const { name, description, steps } = HOME_HOWTO;
  const homeUrl = SITE.replace(/\/$/, "") + "/";
  return (
    <>
      <link rel="canonical" href={homeUrl} />
      <meta property="og:url" content={homeUrl} />
      <JsonLd data={softwareApplicationSchema(SITE)} />
      <JsonLd data={howToSchema(name, description, steps)} />
      <JsonLd data={faqPageSchema(HOME_FAQS)} />
      <HomeClient />
      <Walkthrough />
      <Instructions {...HOME_HOWTO} home />
      <Questions faq={HOME_FAQS} />
    </>
  );
}
