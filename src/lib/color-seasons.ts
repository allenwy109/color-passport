export type Mode = "womenswear" | "menswear";
type Family = "Spring" | "Summer" | "Autumn" | "Winter";
export type ColorSwatch = { name: string; hex: string };
type Category = "Neutrals" | "Signature" | "Accents" | "Metals & Denim";
type Tone = "Warm" | "Cool" | "Neutral-Warm" | "Neutral-Cool";
type Contrast = "Low" | "Medium" | "Medium-High" | "High";
type Depth = "Light" | "Medium" | "Deep";

function colors(line: string): ColorSwatch[] {
  return line.split(" ").map((item) => {
    const [name, hex] = item.split(":");
    return { name: name.replaceAll("_", " "), hex: "#" + hex };
  });
}
// Eight tailoring neutrals, ten accent shades and six finishes per family.
const library = {
  Spring:
    "Buttermilk:FFF1CF Flax:EED6A6 Biscuit:DBAE78 Camel:C28B55 Honeywood:A56940 Cocoa:775035 Marine:315978 Driftwood:A49479 Poppy:F44E39 Mango:FFAA32 Daffodil:FFDA42 Lime:ACD950 Grass:56B449 Lagoon:05BFAF Pool:48CCEF Cornflower:6396EA Peony:FF7285 Papaya:FF9052 Pale_gold:ECC87D Copper:D98254 Rose_gold:E79A83 Light_denim:90BFD7 True_blue:447EB1 Indigo:285079",
  Summer:
    "Pearl:F2F0EC Fog:DFDFEA Dove:B9BEC6 Pebble:A79EA4 Mushroom:90838A Pewter:767E8F Slate:52677D Blue_ink:384962 Azalea:D35D90 Raspberry:B94071 Mauve:BE8CA6 Iris:877AC5 Heather:977294 Lilac:C9ACDB Sea_glass:91C8B9 Pine:428082 Powder_blue:AAC9EA Wisteria:999CDA Platinum:DADAE2 Silver:B6B9C3 Pink_gold:D4A7A8 Faded_blue:A1B7D0 Denim:6A8DAE Blue_rinse:455B7E",
  Autumn:
    "Parchment:F5E8CE Oat:DAC3A2 Sand:C4A076 Camel:B57D49 Walnut:805237 Bark:584035 Khaki:92815B Petrol:254849 Tomato:B63725 Sienna:A34F32 Marigold:E99C29 Squash:D67120 Mustard:C59926 Fern:65733F Pine:2F5546 Peacock:127577 Fig:713945 Brick:963D2C Antique_gold:C1994D Bronze:906035 Copper:B66B42 Stonewash:809998 Denim:486975 Dark_rinse:293F48",
  Winter:
    "Snow:FFFFFF Ice_grey:E4E8EF Cloud:BFC6D4 Steel:818DA0 Charcoal:434350 Graphite:2B2C34 Midnight:111C36 Black:101014 Scarlet:D31432 Cerise:E21169 Magenta:BF0080 Aubergine:501F5F Violet:6327BA Sapphire:1239B3 Azure:007CDD Spruce:005445 Jade:009575 Ice_mint:C7FFEF Chrome:E4E9F0 Silver:AEBACB Gunmetal:4D5766 Frost_denim:9FB4D5 Denim:305187 Ink_rinse:142449",
};
const opposites = {
  Spring: "Winter",
  Summer: "Autumn",
  Autumn: "Summer",
  Winter: "Spring",
} as const;
const roles = ["Shirt", "Jacket", "Knit", "Statement", "Accent", "Base"];
function season(
  family: Family,
  key: string,
  undertone: Tone,
  contrastLevel: Contrast,
  depthLevel: Depth,
  tagline: string,
  summary: string,
  check: string,
  core: string,
  metal: string,
  hair: string,
  makeup: string,
) {
  const name = key + " " + family;
  const coreSwatches = colors(core).map((c, i) => ({ ...c, role: roles[i] }));
  const [shirt, jacket, knit, statement, accent, base] = coreSwatches.map((c) =>
    c.name.toLowerCase(),
  );
  const article = (shade: string) =>
    (/^[aeiou]/.test(shade) ? "an " : "a ") + shade;
  const mix: Record<string, [number, number]> = {
    Light: [255, 0.42],
    Deep: [0, 0.23],
    Soft: [148, 0.29],
  };
  const fullPalette: (ColorSwatch & { category: Category })[] = colors(
    library[family],
  ).map((c, i) => {
    const [target, amount] = mix[key] || [0, 0];
    const hex = c.hex.replace(/[A-F0-9]{2}/g, (v) =>
      Math.round(parseInt(v, 16) * (1 - amount) + target * amount)
        .toString(16)
        .padStart(2, "0")
        .toUpperCase(),
    );
    return {
      ...c,
      hex,
      category: i < 8 ? "Neutrals" : i < 18 ? "Accents" : "Metals & Denim",
    };
  });
  fullPalette.splice(
    8,
    0,
    ...coreSwatches.map(({ name, hex }) => ({
      name,
      hex,
      category: "Signature" as const,
    })),
  );
  const why = undertone.endsWith("Warm") ? "cool" : "golden";
  const avoidColors = [2, 8, 10, 11, 13, 15].map((index, i) => ({
    ...colors(library[opposites[family]])[index],
    alternative: coreSwatches[[0, 3, 5, 2, 4, 1][i]].name,
    reason: [
      "The " + why + " cast can flatten the jawline. Try " + shirt + ".",
      "This red can pull focus from the eyes. Use " + statement + ".",
      "The " + why + " base competes with natural lip color.",
      "May deepen shadows under the eyes. Try " + knit + ".",
      "Can leave a grey cast around the mouth. Try " + accent + ".",
      "The temperature fights your best neutrals. Swap for " + jacket + ".",
    ][i],
  }));
  const order = {
    Spring: ["Light", "Warm", "Bright"],
    Summer: ["Light", "Cool", "Soft"],
    Autumn: ["Soft", "Warm", "Deep"],
    Winter: ["Deep", "Cool", "Bright"],
  };
  const passportId =
    "TF-" +
    family.slice(0, 2).toUpperCase() +
    "-0" +
    (order[family].indexOf(key) + 1);
  const chromaLevel =
    key === "Bright"
      ? "Bright"
      : key === "Soft"
        ? "Muted"
        : family === "Winter" || family === "Spring"
          ? "Clear"
          : "Soft";
  const pairings = [
    [0, 1],
    [2, 5],
    [3, 4],
  ].map(([a, b]) => coreSwatches[a].name + " + " + coreSwatches[b].name);
  return {
    passportId,
    chromaLevel,
    pairings,
    id: name.toLowerCase().replace(" ", "-"),
    name,
    family,
    tagline,
    undertone,
    contrastLevel,
    depthLevel,
    summary,
    oliveNote: "On olive, brown or Asian skin, " + check,
    coreSwatches,
    fullPalette,
    avoidColors,
    womenswearBeauty: {
      wardrobe: [
        "Layer " +
          article(jacket) +
          " blazer over " +
          article(shirt) +
          " shell.",
        "Pair " + article(base) + " skirt with " + article(knit) + " sweater.",
      ],
      metals: metal,
      hair,
      makeup,
    },
    menswearGuide: {
      suiting:
        "Start with " +
        article(base) +
        " suit or " +
        article(jacket) +
        " sport coat.",
      shirting:
        "Choose " + shirt + " poplin with a fine " + jacket + " stripe.",
      casual: "Wear " + article(knit) + " polo with " + base + " chinos.",
      accessories:
        metal +
        " Add " +
        article(statement) +
        " tie or " +
        article(accent) +
        " pocket square.",
    },
  };
}
export const SEASONS = [
  season(
    "Spring",
    "Light",
    "Neutral-Warm",
    "Low",
    "Light",
    "A wash of sun",
    "Think of peach flesh against cream linen. Keep the distance between your lightest and darkest pieces small.",
    "compare apricot and powder pink at the chin. Look for an even finish in apricot regardless of skin depth.",
    "Vanilla:FFF4D8 Wheat:E1BC88 Melon:FFB596 Coral:FF8675 Aqua:71D9CC Blue_mist:739EBC",
    "Pick pale gold.",
    "Try honey ribbons close to your base.",
    "Peach gloss and a sheer apricot cheek.",
  ),
  season(
    "Spring",
    "Warm",
    "Warm",
    "Medium",
    "Medium",
    "Sunlit and golden",
    "Warmth comes first. Build on camel and bring a clear fruit color close to the face.",
    "check whether butter yellow lifts the cheeks more than icy lemon. Ignore surface redness.",
    "Custard:FFE6AA Toffee:BC7947 Leaf:92BE48 Vermilion:F05A32 Turquoise:19B6AF Chestnut:814331",
    "Choose polished gold.",
    "Keep highlights caramel.",
    "Tomato lipstick with golden peach blush.",
  ),
  season(
    "Spring",
    "Bright",
    "Neutral-Warm",
    "High",
    "Medium",
    "Clear color in motion",
    "Clear greens and hot coral hold their own against strong features. Anchor one saturated piece with a clean neutral.",
    "test bright coral against dusty salmon. Dark brows alone do not settle the season.",
    "Ivory:FFF9E9 Ocean:075884 Apple:72CE26 Fire:FF4325 Flamingo:FF457B Admiral:15394B",
    "Mix shiny gold and steel.",
    "Keep rich brown glossy.",
    "Use a clear coral lip and clean liner.",
  ),
  season(
    "Summer",
    "Light",
    "Neutral-Cool",
    "Low",
    "Light",
    "Daylight through mist",
    "Pale blues and cool pinks work well side by side. Choose a misty blue jacket where you might reach for navy.",
    "try sky blue and warm beige in daylight. Watch the shadows around the mouth.",
    "Milk:F6F4F6 Blue_haze:A8BDD6 Petal:F4BDCF Orchid:D395CB Mint:9CDBD0 Blue_grey:71859F",
    "Try satin silver.",
    "Blend cool beige highlights.",
    "Wear pink balm and grey mascara.",
  ),
  season(
    "Summer",
    "Cool",
    "Cool",
    "Medium",
    "Medium",
    "Blue at the heart",
    "A little blue runs through your strongest reds and greens. Choose soft navy as a frame for berry and lilac.",
    "compare berry with brick at the same depth. Yellow surface pigment can coexist with a cool result.",
    "Ice_blue:D8E9F7 Steel_blue:527496 Lavender:B09CCF Berry:AB3861 Jade:479B96 French_navy:384762",
    "Choose white gold.",
    "Keep browns cool and even.",
    "Pair a berry stain with taupe shadow.",
  ),
  season(
    "Summer",
    "Soft",
    "Neutral-Cool",
    "Low",
    "Medium",
    "Rose and rain",
    "Grey softens the edges of each shade. A tonal outfit in smoky blue and rose gives the face a quiet frame.",
    "compare muted rose and peach. Check lip definition before reading a green cast as warmth.",
    "Shell:EADDE0 Pewter_blue:687E8E Sage:98AEA5 Tea_rose:C48492 Plum:88657E Storm:525763",
    "Wear brushed silver.",
    "Blend mushroom brown lowlights.",
    "Try muted mauve and soft charcoal.",
  ),
  season(
    "Autumn",
    "Soft",
    "Neutral-Warm",
    "Low",
    "Medium",
    "Earth in soft focus",
    "Sage and clay share a dusty finish. Keep patterns small and blend their edges with washed linen or suede.",
    "hold sage beside clear mint. A softer reflection matters more than how tan the forehead looks.",
    "Linen:EDE0C9 Fawn:B29373 Moss:92936C Clay:BE775E Peach:DEA486 Coffee:685143",
    "Choose brushed brass.",
    "Try soft toffee strands.",
    "Blend cinnamon rose with brown liner.",
  ),
  season(
    "Autumn",
    "Warm",
    "Warm",
    "Medium",
    "Medium",
    "Rich earth, warm light",
    "Terracotta brings warmth to the cheeks. Ground it with olive or espresso and save a flash of ochre for the finishing touch.",
    "compare rust with raspberry. Look for a clear jawline in rust, even if the wrist looks green.",
    "Cream:F1DCB6 Olive:77743D Terracotta:BA5938 Ochre:DA982F Deep_teal:255C56 Espresso:53352B",
    "Use aged gold or bronze.",
    "Choose chestnut with copper glints.",
    "Press burnt peach onto cheeks and brick red onto lips.",
  ),
  season(
    "Autumn",
    "Deep",
    "Neutral-Warm",
    "Medium-High",
    "Deep",
    "Spice after dark",
    "The strongest shades sit close to brown or black. Break up a dark outfit with a small area of warm ivory.",
    "compare espresso with black under the chin. Dark hair alone cannot separate Autumn from Winter.",
    "Ecru:E1CCA7 Forest:254535 Rust:953E25 Oxblood:68232A Brass:AD802E Cacao:38231D",
    "Choose dark bronze.",
    "Keep a deep mocha base.",
    "Pair oxblood lips with bronze shadow.",
  ),
  season(
    "Winter",
    "Deep",
    "Neutral-Cool",
    "High",
    "Deep",
    "Ink and jewel tones",
    "Near-black neutrals set off cool jewel colors. A narrow white collar gives the whole look definition.",
    "compare ink navy with dark chocolate. Check for clearer eyes in navy despite any golden surface tone.",
    "Porcelain:F5F6FC Ink_navy:172541 Emerald:00604F Merlot:721533 Royal_blue:2349A5 Onyx:171720",
    "Try polished steel.",
    "Choose ink brown or soft black.",
    "Wear black liner with a dark cherry lip.",
  ),
  season(
    "Winter",
    "Cool",
    "Cool",
    "High",
    "Medium",
    "A clean blue edge",
    "Blue reds and crisp whites sharpen the outline of the face. Repeat that contrast in a collar or a graphic print.",
    "compare blue red and orange red. A cooler red may calm yellow reflections near the chin.",
    "Optic_white:FAFCFF Admiral:172D58 Pine:006B66 Ruby:C80043 Iris:6034AB Coal:222532",
    "Use bright silver.",
    "Choose cool espresso.",
    "Try raspberry lipstick and graphite liner.",
  ),
  season(
    "Winter",
    "Bright",
    "Neutral-Cool",
    "High",
    "Medium",
    "Electric clarity",
    "Clear cobalt and fuchsia look at home beside black. Choose one intense hue and repeat it in a smaller detail.",
    "test hot pink against dusty rose. Look for sharper lip edges in pink without assuming a season from ancestry.",
    "Ice:EFFBFF Cobalt:153FE9 Lagoon:00BFB6 Fuchsia:ED007C Cherry:E00031 Jet:090A11",
    "Use mirror silver.",
    "Keep dark roots glossy.",
    "Pair clear pink with precise black liner.",
  ),
];
export type Season = (typeof SEASONS)[number];
export const findSeason = (id: unknown) => SEASONS.find((s) => s.id === id);
export const SAMPLE_PROFILES = [
  {
    id: "olive-asian-warm-autumn",
    label: "Olive / Asian: Warm Autumn",
    seasonId: "warm-autumn",
    mode: "womenswear",
    confidence: 0.94,
    skinMetrics: {
      undertone: "Warm with muted olive cast",
      contrast: "Medium",
      depth: "Medium",
      lightingNote: "Natural window light sample profile",
    },
  },
  {
    id: "menswear-deep-winter",
    label: "Menswear: Deep Winter",
    seasonId: "deep-winter",
    mode: "menswear",
    confidence: 0.95,
    skinMetrics: {
      undertone: "Cool-Neutral",
      contrast: "High",
      depth: "Deep",
      lightingNote: "Natural daylight menswear sample profile",
    },
  },
] as const;
