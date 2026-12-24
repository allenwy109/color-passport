import type { FAQ } from "./season-pages";

type Guide = {
  slug: string;
  title: string;
  description: string;
  intro: string;
  faq: FAQ[];
} & (
  | { kind: "compare"; pair: [string, string] }
  | { kind: "interview" | "wedding" }
);

export const outfitGuides: Guide[] = [
  {
    slug: "soft-autumn-vs-soft-summer",
    title: "Soft Autumn vs Soft Summer",
    description:
      "Compare muted warm and cool palettes side by side. Test clay against tea rose and fawn against pewter blue to find your soft season.",
    kind: "compare",
    pair: ["soft-autumn", "soft-summer"],
    intro:
      "Both palettes have low contrast and a grey cast. Start with clay and tea rose in equally matte fabrics. Watch the edges of your lips as you switch. If clay adds an orange shadow, try the cooler Summer row. If tea rose leaves your face looking grey, try Autumn.",
    faq: [
      {
        question: "Can both soft seasons wear green?",
        answer:
          "Yes. Soft Autumn leans toward earthy moss and Soft Summer toward blue sage. Compare them with a neutral top so the rest of your outfit stays constant.",
      },
      {
        question: "How can I compare neutrals without buying anything?",
        answer:
          "Borrow a fawn jacket and a pewter blue one. Turn each inside out to hide the buttons and hold the fabric just below your chin in indirect daylight.",
      },
      {
        question: "What if both muted palettes work?",
        answer:
          "Build around the overlap with washed denim and soft greens. Compare peach and plum in a scarf before committing to a coat in either palette.",
      },
    ],
  },
  {
    slug: "warm-autumn-vs-warm-spring",
    title: "Warm Autumn vs Warm Spring",
    description:
      "Compare Warm Autumn and Warm Spring swatches, contrast and chroma. Learn to choose between earthy terracotta and clear vermilion.",
    kind: "compare",
    pair: ["true-autumn", "true-spring"],
    intro:
      "Warm Autumn is also called True Autumn. Warm Spring is also called True Spring. Both favor golden undertones. Compare two warm reds to isolate clarity. If vermilion draws attention away from your eyes, try terracotta. If terracotta looks dull against your lips, test the clearer Spring shades.",
    faq: [
      {
        question: "Can gold jewelry separate these warm seasons?",
        answer:
          "Both can wear gold. Compare aged gold with a polished finish for a clue, then confirm with larger areas of fabric.",
      },
      {
        question: "Which greens make a useful drape test?",
        answer:
          "Try olive from Warm Autumn and leaf from Warm Spring. Check whether the softer olive keeps your complexion even or the clearer leaf brings more definition.",
      },
      {
        question: "How do the warm palettes change a basic outfit?",
        answer:
          "For Autumn, pair cream with espresso and deep teal. For Spring, lift the base to chestnut and add custard and turquoise.",
      },
    ],
  },
  {
    slug: "interview-outfit-colors-by-season",
    title: "Interview Outfit Colors by Season",
    description:
      "Choose an interview jacket, shirt and subtle accent for each of the 12 color seasons, with swatches for in-person and video interviews.",
    kind: "interview",
    intro:
      "Match the formality of the workplace first. For a conservative office, use the base shade for matching separates. For a casual team, try the same color in a knit jacket. Keep the accent small enough that your face stays the focus.",
    faq: [
      {
        question: "What should I check before a video interview?",
        answer:
          "Open your camera in the room you will use. Check the collar against your skin and the jacket against the background. Switch fine stripes to a solid if they shimmer on screen.",
      },
      {
        question: "Can I wear a black suit if my palette is light?",
        answer:
          "Keep the suit and use your light shirt shade over a wider area. An open jacket lets the shirt soften the dark edge around your face.",
      },
      {
        question: "Where can I add color without a tie?",
        answer:
          "Try a narrow neckline, a small earring or a pocket square in the accent shade. Pick one detail and check it from across the room.",
      },
    ],
  },
  {
    slug: "wedding-guest-colors-by-season",
    title: "Wedding Guest Colors by Season",
    description:
      "Find a wedding guest dress or suit color and coordinating accessories for all 12 palettes, from a daytime garden ceremony to an evening reception.",
    kind: "wedding",
    intro:
      "Start with the invitation and any colors reserved for the wedding party. Each pairing gives you a main fabric and a smaller accent. For daytime, try a matte weave. For evening, use a deeper suit or a satin accessory to catch the light.",
    faq: [
      {
        question: "How do I keep a light palette from photographing white?",
        answer:
          "Take a flash photo beside a white sheet. If the outlines blend together, choose a more saturated main color and move the pale shade to a small accessory.",
      },
      {
        question: "What if the couple requests a color outside my season?",
        answer:
          "Follow the requested color and choose the closest depth and finish from your palette. Use a familiar metal or pocket square near the face.",
      },
      {
        question: "How can I reuse the same suit for two weddings?",
        answer:
          "Change the accent and texture. Try a matte tie for daytime and a silk pocket square in your statement shade for an evening reception.",
      },
    ],
  },
];
