import { PRIVACY } from "./brand";
import { questions } from "./vision/deterministic";

export const HOME_HOWTO = {
  name: "How to Find Your Color Season with Tonefolio",
  description:
    "Use a daylight selfie or a short quiz to explore your color season, save six signature shades and check them against fabrics you own.",
  steps: [
    {
      name: "Prepare a daylight selfie or start the 5-question quiz",
      text: "Stand near a window in natural daylight with no beauty filters, or open the 5-question color season quiz directly without a photo.",
    },
    {
      name: "Submit for in-memory analysis",
      text:
        "Tonefolio resizes and samples your JPEG, PNG or WebP photo and sends the sample with any quiz answers to same-origin /api/analyze. " +
        PRIVACY +
        ".",
    },
    {
      name: "Review your 12-season preview and six signature colors",
      text: "Inspect your season, undertone profile, six signature shades and wardrobe notes for womenswear or menswear.",
    },
    {
      name: "Save your 9:16 share card and cross-check in daylight",
      text: "Download the 9:16 PNG share card or copy the test link, and compare the preview against a daylight draping check near a window.",
    },
  ],
};

export const HOME_FAQS = [
  {
    question: "How does Tonefolio find a color season?",
    answer:
      "Tonefolio (tonefolio.aiotfy.com) by Aiotfy can use a daylight selfie, a 5-question quiz, or both. The preview shows a season, an undertone profile, six signature colors, wardrobe notes and a 9:16 share card. Treat the result as a starting point, and compare it with a daylight draping check near a window.",
  },
  {
    question: "What does the Tonefolio color quiz ask?",
    answer:
      "The quiz asks five questions: which metal brightens your face, which white evens out your skin, how much contrast there is between your features, which shades frame your face best, and which colors make your eyes stand out. You can answer the quiz alone or add a selfie before you see the result.",
  },
  {
    question: "How should I take a selfie for color analysis?",
    answer:
      "Use natural daylight near a window, face the light and center your face in the frame. Turn off beauty filters, and keep bright clothing away from your chin where you can. Tonefolio accepts JPEG, PNG and WebP photos, and its homepage states that the photo is processed in memory and deleted immediately.",
  },
  {
    question: "What is a neutral undertone?",
    answer:
      "A neutral undertone sits between warm and cool, so both gold and silver can work near your face. When daylight color checks disagree, the result often points to a neutral undertone. Depth and clarity then help narrow the season, for example by comparing soft seasons or deep seasons with each other.",
  },
  {
    question: "Does skin depth decide my color season?",
    answer:
      "Any of the 12 seasons can appear on any skin tone, and skin depth alone does not decide the season. Compare undertone, depth and clarity together. Then check neighbor seasons that share one trait, such as Soft Autumn and Soft Summer, which share softness and differ in warmth.",
  },
  {
    question: "Is a selfie color analysis the same as in-person draping?",
    answer:
      "A selfie test is a fast starting point, and it does not replace in-person draping. Lighting, filters and surface tone such as a tan or redness can change how skin reads in a photo. If the selfie result and your daylight draping checks disagree, repeat the photo in even daylight and compare again.",
  },
];

const dimensions = [
  "Undertone",
  "Undertone",
  "Clarity and contrast",
  "Depth",
  "Clarity",
];
const selfie =
  "How to Take a Selfie for Color Analysis: Daylight, Framing and Common Mistakes";
const quiz =
  "The 5 Questions Behind a Color Season Quiz: Metals, Whites, Contrast, Depth and Clarity";
const neutral =
  "Neutral Undertone and Color Season: What to Do When Warm and Cool Tests Disagree";

export const GEO_GUIDES = [
  {
    slug: "color-analysis-selfie-photo-tips",
    title: selfie,
    h1: selfie,
    description:
      "Use natural window daylight, centered framing and no beauty filters for a clearer color analysis selfie. Includes a 5-step checklist and lighting comparison table.",
    directAnswer:
      "Use natural daylight near a window, face the light and center your face in the frame. Colored light, heavy filters and strong color casts from nearby walls can shift how your skin reads.",
    checklist: [
      {
        name: "Stand near a window in daylight",
        text: "Stand near a window in daylight, with no direct harsh sun.",
      },
      {
        name: "Center your face in the frame",
        text: "Center your face and keep hair away from the cheeks if you want the skin read clearly.",
      },
      {
        name: "Remove nearby color casts",
        text: "Remove strong color casts where you can, such as a bright scarf close to the chin.",
      },
      {
        name: "Turn off beauty filters",
        text: "Turn off beauty filters and heavy camera presets before taking the photo.",
      },
      {
        name: "Cross-check with daylight draping",
        text: "Compare the result with a daylight draping check from the undertone test.",
      },
    ],
    tableTitle: "Selfie setup and lighting comparison",
    headers: [
      "Factor",
      "Recommended setup",
      "Common mistake",
      "Why it shifts the reading",
    ],
    rows: [
      [
        "Lighting",
        "Face a window in indirect daylight",
        "Leave a warm lamp on beside you",
        "Mixed light can make one cheek look warmer.",
      ],
      [
        "Framing",
        "Center your face at eye level",
        "Tilt your head or crop the forehead",
        "The sample can pick up hair or background instead of skin.",
      ],
      [
        "Clothing near chin",
        "Wear a muted top",
        "Wrap a bright scarf around your neck",
        "Reflected color can tint your jaw and cheeks.",
      ],
      [
        "Camera filters",
        "Use the standard camera setting",
        "Apply a tan or smoothing filter",
        "Presets can change warmth and soften contrast.",
      ],
      [
        "File format",
        "JPEG, PNG or WebP up to 2 MB",
        "Repeatedly compress a screenshot",
        "Compression can blend colors at the edges of features.",
      ],
    ],
    privacyNote:
      "A selfie result is a starting point and does not replace in-person draping. Tonefolio accepts JPEG, PNG and WebP photos (up to 2 MB), processes the sampled photo via same-origin /api/analyze, and follows one rule: " +
      PRIVACY +
      ".",
    faq: [
      {
        question: "Can I take the photo on a cloudy day?",
        answer:
          "Yes. Face a bright window and check that both cheeks receive even light.",
      },
      {
        question: "Should I take off my glasses?",
        answer:
          "Remove them if the lenses reflect the window or the frames cast shadows on your cheeks.",
      },
      {
        question: "What if my camera saves HEIC files?",
        answer:
          "Export a JPEG, PNG or WebP copy up to 2 MB without adding a color preset.",
      },
      {
        question: "Can I skip the photo?",
        answer:
          "Yes. Open the 5-question quiz and answer it using a mirror in daylight.",
      },
    ],
    relatedLinks: [
      "/",
      "/warm-vs-cool-undertone-test",
      "/12-seasons-color-guide",
      "/privacy",
    ],
  },
  {
    slug: "color-analysis-quiz-questions",
    title: quiz,
    h1: quiz,
    description:
      "See the exact five questions Tonefolio uses to narrow undertone, depth and clarity without a photo, plus how each answer maps to the 12 color seasons.",
    directAnswer:
      "The Tonefolio quiz asks five questions about metals, whites, contrast, depth and clarity. You can use the quiz alone or add a selfie.",
    tableTitle: "The five quiz questions",
    headers: ["#", "Question", "Answers", "Dimension"],
    rows: questions.map(([question, ...answers], i) => [
      String(i + 1),
      question,
      answers.join(", "),
      dimensions[i],
    ]),
    explanationTitle: "How the answers narrow the seasons",
    explanation: [
      "Questions 1 and 2 explore undertone. Gold and cream suggest warmth, while silver and crisp white suggest coolness. A split result or two answers of Both can suggest a neutral undertone.",
      "Questions 3 and 5 compare feature contrast and color clarity. Low contrast and soft shades suggest Soft Autumn or Soft Summer. High contrast and bright shades suggest Bright Spring or Bright Winter.",
      "Question 4 checks depth. Light shades point toward Light Spring or Light Summer, and deep shades toward Deep Autumn or Deep Winter. With medium depth and balanced clarity, compare True Spring and True Autumn for warmth or True Summer and True Winter for coolness.",
      "These examples explain the quiz items. Check your result with daylight draping before choosing a palette.",
    ],
    checklist: [
      {
        name: "Set up a daylight mirror",
        text: "Face a window and turn off nearby lamps so the light stays consistent for all five questions.",
      },
      {
        name: "Compare metals and whites",
        text: "Hold gold and silver near your cheek in turn. Repeat with cream and crisp white, choosing Both if they look equally good.",
      },
      {
        name: "Check contrast and depth separately",
        text: "Compare the lightest and darkest features in your reflection. Then hold light, medium and deep fabrics below your chin.",
      },
      {
        name: "Test clarity",
        text: "Try muted, balanced and bright versions of one color. Choose the one that brings your eyes into focus.",
      },
    ],
    faq: [
      {
        question: "Can I answer without jewelry?",
        answer:
          "Try gold and silver fabric or paper of similar brightness beside your face.",
      },
      {
        question: "What does low contrast look like?",
        answer:
          "Your hair, eyes and skin look close in lightness when you step back from the mirror.",
      },
      {
        question: "Is deep the same as bright?",
        answer:
          "Depth describes lightness or darkness. Clarity describes how muted or vivid a color looks. A dark blue can be smoky or vivid.",
      },
      {
        question: "What if my quiz and selfie differ?",
        answer:
          "Repeat both in the same daylight and compare fabrics from each suggested palette.",
      },
    ],
    relatedLinks: [
      "/",
      "/warm-vs-cool-undertone-test",
      "/12-seasons-color-guide",
      "/neutral-undertone-color-season",
    ],
  },
  {
    slug: "neutral-undertone-color-season",
    title: neutral,
    h1: neutral,
    description:
      "Learn what a neutral undertone means when gold and silver both look good, and how depth and clarity narrow between Soft Autumn, Soft Summer, Deep Autumn and Deep Winter.",
    directAnswer:
      "A neutral undertone sits between warm and cool, so both gold and silver can work. When daylight checks disagree, the result often points to a neutral undertone, and depth and clarity then help narrow the season.",
    tableTitle: "Neutral undertone decision matrix",
    headers: ["Signal", "Leans warm", "Leans cool", "Neutral clue"],
    rows: [
      ["Metal near the face", "Gold", "Silver", "Both look fine"],
      ["White vs cream", "Cream", "Crisp white", "Both look fine"],
      [
        "Next step",
        "Check depth and clarity within warm seasons",
        "Check depth and clarity within cool seasons",
        "Use depth and clarity to find the season",
      ],
    ],
    explanationTitle: "Two neighboring season pairs to compare first",
    explanation: [
      "Soft Autumn vs Soft Summer works well when muted shades flatter you. Both palettes are soft. Compare a warm dusty peach from Soft Autumn with a cool dusty rose from Soft Summer.",
      "Deep Autumn vs Deep Winter helps when dark colors frame your face best. Both palettes are deep. Try warm espresso from Deep Autumn beside cool blue-black from Deep Winter.",
    ],
    checklist: [
      {
        name: "Repeat the warmth checks",
        text: "Compare metals and whites by the same window. Record ties as well as clear preferences.",
      },
      {
        name: "Find your best depth",
        text: "Move from pale gray through medium gray to charcoal and notice when shadows appear under your eyes.",
      },
      {
        name: "Compare clarity",
        text: "Hold a muted and a vivid fabric of similar depth under your chin. Watch which shade keeps your features distinct.",
      },
      {
        name: "Choose a neighboring pair",
        text: "Keep your best depth or clarity constant and change the warmth. Test the leading palette again with a second color.",
      },
    ],
    faq: [
      {
        question: "Is neutral a thirteenth season?",
        answer:
          "No. Neutral describes an undertone that can occur across several of the 12 palettes.",
      },
      {
        question: "What if I like gold but prefer crisp white?",
        answer:
          "Try both comparisons in the same light. If the split persists, use depth and clarity to narrow the options.",
      },
      {
        question: "Can a neutral undertone suit light colors?",
        answer:
          "Yes. Try Light Spring peach and Light Summer pink at a similar lightness.",
      },
      {
        question: "Do I need to choose one metal?",
        answer:
          "You can wear both. Compare brushed and polished finishes to see which level of shine suits your contrast.",
      },
    ],
    relatedLinks: [
      "/",
      "/warm-vs-cool-undertone-test",
      "/soft-autumn-vs-soft-summer",
      "/deep-autumn-vs-deep-winter",
    ],
  },
];
