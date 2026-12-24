import { findSeason } from "./color-seasons";

export type FAQ = { question: string; answer: string };

function profile(
  slug: string,
  id: string,
  description: string,
  [question, answer]: [string, string],
  [second, reply]: [string, string],
) {
  const season = findSeason(id);
  if (!season) throw new Error("Missing season: " + id);
  const name = season.name.replace(/^(Warm|Cool) /, "True ");
  const { metals, hair, makeup } = season.womenswearBeauty;
  return {
    slug,
    season,
    name,
    title: name + " Color Palette and Styling Guide",
    description,
    faq: [
      { question, answer },
      { question: second, answer: reply },
      {
        question: "Which metals, hair colors and makeup suit " + name + "?",
        answer: [metals, hair, makeup].join(" "),
      },
    ],
  };
}

// Adjacent profiles share a family or a dominant trait, including the wrap from Winter to Spring.
export const seasonPages = [
  profile(
    "bright-spring",
    "bright-spring",
    "Build a Bright Spring wardrobe around vivid apple green, flamingo pink and crisp ivory. See 30 shades and how to balance them with navy.",
    [
      "How can I wear Bright Spring colors at work?",
      "Start with an Admiral trouser and an ivory shirt. Add a slim apple green belt or a flamingo pocket square for a small area of intense color.",
    ],
    [
      "How do I separate Bright Spring from Bright Winter?",
      "Hold Fire and Fuchsia under your chin in turn. If both look clear but the orange in Fire brings out your lips, explore Bright Spring first.",
    ],
  ),
  profile(
    "true-spring",
    "warm-spring",
    "Explore True Spring, also called Warm Spring. Pair clear leaf green and vermilion with golden neutrals and check 30 colors against your closet.",
    [
      "Which brown works for a True Spring coat?",
      "Toffee has enough gold for a large area near your face. Choose chestnut for boots and repeat the lighter brown in a belt.",
    ],
    [
      "Can True Spring wear blue?",
      "Look for turquoise with a visible green tint. Wear it as a collar under a toffee jacket to keep warmth close to your face.",
    ],
  ),
  profile(
    "light-spring",
    "light-spring",
    "Use vanilla, melon and aqua to build a low contrast Light Spring palette. Find light alternatives to dark tailoring and 30 colors with hex codes.",
    [
      "What can replace black trousers for Light Spring?",
      "Blue mist gives a little definition under a vanilla top. Wheat is a lighter option when you want a nearly continuous line from shoulder to shoe.",
    ],
    [
      "How can I tell Light Spring from Light Summer?",
      "Try melon and petal pink fabrics of similar lightness. Look for a smoother transition from the jaw to the neck in the peachier melon shade.",
    ],
  ),
  profile(
    "light-summer",
    "light-summer",
    "Plan a Light Summer capsule with blue haze, petal pink and mint. Explore 30 cool shades and ways to keep contrast low in prints and outerwear.",
    [
      "Which prints suit Light Summer?",
      "Try a narrow blue haze stripe on milk or a small mint pattern on pale blue. Step back until the print blends into one light tone.",
    ],
    [
      "How do I wear darker colors in winter as a Light Summer?",
      "Use blue grey for a coat and bring the lighter blues back with a soft scarf. A petal pink knit can bridge the gap between coat and skin.",
    ],
  ),
  profile(
    "true-summer",
    "cool-summer",
    "Find the cool reds, soft blues and French navy of True Summer, also called Cool Summer. Compare 30 shades and choose a balanced level of contrast.",
    [
      "Which red suits True Summer?",
      "Choose berry with a blue base. Try a fine berry knit against steel blue before investing in a larger piece like a coat.",
    ],
    [
      "How does True Summer differ from True Winter?",
      "Compare ice blue and French navy with optic white and coal. If the second pair makes the edges of your clothes stand out first, try the softer Summer contrast.",
    ],
  ),
  profile(
    "soft-summer",
    "soft-summer",
    "Combine smoky blues, muted plum and tea rose in a Soft Summer wardrobe. See 30 palette colors and practical ways to soften denim and black.",
    [
      "What denim wash suits Soft Summer?",
      "Look for an even, faded blue wash with tonal stitching. Add a pewter blue shirt to carry that grey tint up to your face.",
    ],
    [
      "Can Soft Summer keep a black jacket?",
      "Wear it open over a storm top. A tea rose scarf between the lapel and your face breaks up the dark outline.",
    ],
  ),
  profile(
    "soft-autumn",
    "soft-autumn",
    "Explore Soft Autumn through clay, moss and fawn. Find 30 muted colors, warm substitutes for grey and combinations for textured fabrics.",
    [
      "What is a good Soft Autumn neutral for knitwear?",
      "Fawn works with both peach and moss. Look for a heathered yarn that mixes light and medium threads to soften the outline of a sweater.",
    ],
    [
      "What is the easiest Soft Autumn green to buy?",
      "Start with moss. Compare a swatch with faded khaki in daylight and choose the one that keeps a soft yellow tint beside linen.",
    ],
  ),
  profile(
    "true-autumn",
    "warm-autumn",
    "Style True Autumn, also called Warm Autumn, with terracotta, olive and aged gold. Browse 30 rich shades and swaps for cool staples.",
    [
      "Can True Autumn wear a blue suit?",
      "Look for deep teal suiting that reads slightly green in daylight. A cream shirt and espresso shoes pick up the warmer tones.",
    ],
    [
      "How do I mix True Autumn earth tones?",
      "Choose olive for the largest piece, repeat its depth in a terracotta knit and use ochre in a narrow stripe or small accessory.",
    ],
  ),
  profile(
    "deep-autumn",
    "deep-autumn",
    "Explore the dark browns, forest greens and warm reds of Deep Autumn. Use 30 palette colors to build evening looks with depth and a touch of light.",
    [
      "How can Deep Autumn wear a dark outfit without losing detail?",
      "Combine a cacao jacket with a forest shirt in a different texture. Leave a narrow line of ecru visible at the collar.",
    ],
    [
      "Which red should Deep Autumn try for evening?",
      "Oxblood holds its depth beside dark tailoring. Compare it with rust under the venue lighting and pick rust if the darker red disappears.",
    ],
  ),
  profile(
    "deep-winter",
    "deep-winter",
    "Frame Deep Winter jewel tones with ink navy and onyx. See 30 cool shades and learn where to put a light accent in a dark outfit.",
    [
      "What is a Deep Winter alternative to an all-black look?",
      "Pair ink navy wool with emerald silk. The difference in sheen keeps the two dark shades distinct even in evening light.",
    ],
    [
      "How much white works for Deep Winter?",
      "Try porcelain at the collar and cuffs of an onyx jacket. Repeat a small bright detail near the face before adding a large white panel.",
    ],
  ),
  profile(
    "true-winter",
    "cool-winter",
    "Build a True Winter palette with ruby, pine and optic white. Explore 30 Cool Winter colors and ways to use crisp contrast in tailoring and prints.",
    [
      "Which green suits True Winter?",
      "Try pine with a cool blue edge. Set it next to optic white to check whether the green stays clear or starts to look yellow.",
    ],
    [
      "What pattern suits True Winter tailoring?",
      "Choose a sharply defined white pinstripe on coal. Echo the stripe with a white collar and finish with a single ruby accent.",
    ],
  ),
  profile(
    "bright-winter",
    "bright-winter",
    "Match cobalt, fuchsia and cherry with icy lights in a Bright Winter wardrobe. Explore 30 shades and learn to scale vivid colors for work.",
    [
      "How do I wear Bright Winter pink in a small dose?",
      "Use a fuchsia scarf tucked inside a jet coat so only a narrow band shows. Repeat the pink in a small earring or lip color.",
    ],
    [
      "How can I choose between Bright Winter and Deep Winter?",
      "Compare cobalt and ink navy in the same fabric. If ink navy looks heavy and cobalt brings definition to your eyes, start with Bright Winter.",
    ],
  ),
];
