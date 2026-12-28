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
  {
    slug: "color-analysis-sample-profile",
    title: "How to Use a Color Analysis Sample Profile to Preview Your Result Page",
    h1: "How to Use a Color Analysis Sample Profile to Preview Your Result Page",
    description:
      "Inspect a Tonefolio sample passport before uploading a selfie. See how the season, undertone profile, six signature colors, wardrobe notes and 9:16 share card work.",
    directAnswer:
      "Select a Tonefolio sample passport on the homepage to preview a complete 12-season result page without uploading a photo or answering the quiz. The preview shows the assigned season, undertone profile, six signature shades, womenswear or menswear wardrobe notes and a 9:16 PNG share card so you can inspect the layout first.",
    checklist: [
      {
        name: "Open the Sample passports section on the homepage",
        text: "Scroll to Sample passports on tonefolio.aiotfy.com and choose either Olive / Asian: Warm Autumn (womenswear) or Menswear: Deep Winter to load an instant preview.",
      },
      {
        name: "Inspect the season card and six signature shades",
        text: "Review how the preview displays the season name, undertone, depth, contrast, six signature color swatches and curated womenswear or menswear styling notes.",
      },
      {
        name: "Test the 9:16 PNG share card and copy link actions",
        text: "Preview how the 9:16 share card formats your six signature colors so you know what is included in the free preview before running your own analysis.",
      },
      {
        name: "Switch to the 5-question quiz or a daylight selfie",
        text: "When you are ready for your own reading, answer the 5-question quiz or upload a daylight JPEG, PNG or WebP selfie for in-memory analysis at same-origin /api/analyze.",
      },
    ],
    tableTitle: "Sample profile preview troubleshooting",
    headers: ["Symptom", "Likely cause", "What to check or fix"],
    rows: [
      [
        "Sample profile shows Warm Autumn or Deep Winter instead of my own season",
        "Sample passports are fixed demo profiles built to preview the result layout",
        "Run the 5-question quiz or upload a daylight selfie to generate a personal season reading",
      ],
      [
        "Wardrobe notes display menswear styling when I want womenswear",
        "The Deep Winter sample defaults to menswear mode while Warm Autumn defaults to womenswear",
        "Select the other sample profile or switch between womenswear and menswear before running your own test",
      ],
      [
        "Unsure whether browsing a sample profile uploads personal data",
        "Sample profiles load built-in demo data without sending a photo to /api/analyze",
        "Explore both sample passports freely; photos are only sent to /api/analyze when you submit your own selfie, and Tonefolio uses PostHog for pageview and funnel analytics without any face images",
      ],
      [
        "Share card image does not match my personal coloring",
        "The downloaded 9:16 PNG came from the active sample passport",
        "Complete the quiz or selfie analysis first, then download your own 9:16 PNG share card",
      ],
    ],
    explanationTitle: "What the sample profile preview shows",
    explanation: [
      "Tonefolio includes two built-in sample passports on the homepage: Olive / Asian: Warm Autumn in womenswear mode and Menswear: Deep Winter in menswear mode. Clicking either card opens the full free preview panel immediately so you can inspect the season summary, undertone profile, six signature shades, wardrobe notes and 9:16 share card format without submitting a photo.",
      "Using a sample profile does not send an image to /api/analyze. When you later upload a JPEG, PNG or WebP selfie, the browser resizes and samples the image and posts it to same-origin /api/analyze where the photo is processed in memory and deleted immediately.",
    ],
    privacyNote:
      PRIVACY +
      ". Sample profiles load built-in demo data without posting a photo; personal selfie submissions go to same-origin /api/analyze, and PostHog records aggregate pageview and funnel events with no photos.",
    faq: [
      {
        question: "Does clicking a Tonefolio sample profile upload anything to /api/analyze?",
        answer:
          "No. Both built-in sample passports load demo season data directly so you can inspect the result layout without submitting a photo. Only your own selfie or quiz submission posts to same-origin /api/analyze, where the photo is processed in memory and deleted immediately.",
      },
      {
        question: "What is included in the sample profile result page?",
        answer:
          "The sample preview displays the assigned color season, undertone, depth and contrast metrics, six signature color swatches, womenswear or menswear wardrobe notes and the 9:16 PNG share card layout.",
      },
      {
        question: "Can I take the Tonefolio color test without uploading a photo at all?",
        answer:
          "Yes. After reviewing a sample profile, you can run the 5-question color season quiz directly without uploading a selfie, or combine a daylight selfie with the quiz answers.",
      },
      {
        question: "Which two sample profiles are available on the Tonefolio homepage?",
        answer:
          "Tonefolio includes Olive / Asian: Warm Autumn in womenswear mode and Menswear: Deep Winter in menswear mode so visitors can compare both warm and cool-neutral seasons across both wardrobe modes.",
      },
    ],
    relatedLinks: [
      "/",
      "/color-analysis-selfie-photo-tips",
      "/color-analysis-quiz-questions",
      "/12-seasons-color-guide",
      "/privacy",
    ],
  },
  {
    slug: "hair-dye-makeup-color-analysis-photo",
    title: "How Hair Dye, Makeup and Surface Tone Affect a Color Analysis Photo",
    h1: "How Hair Dye, Makeup and Surface Tone Affect a Color Analysis Photo",
    description:
      "Learn why dyed hair, foundation, bronzer, a tan or surface redness can shift a selfie color season reading and how to prepare a cleaner daylight photo.",
    directAnswer:
      "Dyed hair, heavy makeup, a recent tan or surface redness can shift how your undertone and contrast read in a selfie. Pull colored hair back, remove strong foundation or filters, face indirect window daylight and compare the preview with the five-question quiz and a daylight fabric check before settling on a season.",
    checklist: [
      {
        name: "Pull dyed hair back from your face",
        text: "Tie back or cover strongly dyed hair with a neutral band so artificial warmth or cool ash tones do not skew the contrast and undertone read around your cheeks.",
      },
      {
        name: "Skip foundation, bronzer and heavy lip color",
        text: "Take the photo on bare skin where possible, because tinted foundation, warm bronzer or bright lipstick can push a cool undertone toward warm or shift apparent clarity.",
      },
      {
        name: "Shoot in even indirect window daylight",
        text: "Face a daylight window with beauty filters turned off so natural skin undertone is separated from lamp color casts, harsh shadows or temporary surface redness.",
      },
      {
        name: "Cross-check the photo result with the 5-question quiz and draping",
        text: "If you have a seasonal tan, rosacea or dyed hair you cannot hide, pair your selfie with the 5-question quiz and compare neighbor seasons against real fabrics in daylight.",
      },
    ],
    tableTitle: "Hair dye, makeup and surface tone troubleshooting",
    headers: ["Symptom", "Likely cause", "What to check or fix"],
    rows: [
      [
        "Cool skin reads as a warm season after uploading a selfie",
        "Warm hair dye, golden bronzer or yellow indoor lighting added warmth near the cheeks",
        "Pull dyed hair back, wash off bronzer and retake the photo facing indirect window daylight",
      ],
      [
        "Result jumps between soft and bright seasons on different days",
        "Bold lipstick, dark eye makeup or camera beauty presets altered natural contrast",
        "Turn off all camera filters, shoot on bare skin and verify contrast with the 5-question quiz",
      ],
      [
        "Surface redness or flushing makes undertone look cool or pink",
        "Temporary redness sits on the surface and can mask warm or olive undertone underneath",
        "Wait until flushing settles, check the jaw and neck in daylight and compare neutral neighbor seasons",
      ],
      [
        "Summer tan shifts a light season toward a deeper season",
        "Surface depth darkened temporarily while underlying undertone stayed the same",
        "Check your year-round natural contrast in the quiz and drape both neighbor seasons near a window",
      ],
    ],
    explanationTitle: "Separating surface color from underlying undertone",
    explanation: [
      "A photo-based color reading estimates undertone, depth and clarity from the pixels around your face and hair. Artificial pigment from hair dye, warm foundation, self-tanner or bold makeup changes those pixels and can pull the preview toward an adjacent season.",
      "Because Tonefolio is a starting point and does not replace in-person draping, the cleanest signal comes from bare skin in indirect window daylight with dyed hair pulled back. When you submit a JPEG, PNG or WebP photo, the browser resizes and samples it before posting to same-origin /api/analyze, where the photo is processed in memory and deleted immediately.",
    ],
    privacyNote:
      PRIVACY +
      ". Uploaded photos are resized and sampled in your browser and posted to same-origin /api/analyze with Cache-Control: no-store; PostHog tracks aggregate pageviews and funnel steps with no face images.",
    faq: [
      {
        question: "Should I cover dyed hair before taking a color analysis selfie?",
        answer:
          "Yes. Pull dyed hair back or cover it with a neutral band so artificial gold, copper, jet black or ash tones do not shift the apparent contrast and undertone around your face.",
      },
      {
        question: "Can I wear foundation or concealer in a color analysis photo?",
        answer:
          "Bare skin gives the clearest reading. Foundation, bronzer, blush and tinted sunscreen add their own undertone pigment, which can nudge a photo analysis toward the wrong warm or cool family.",
      },
      {
        question: "Does a tan or surface redness change my true color season?",
        answer:
          "No, your underlying undertone stays consistent even when a tan deepens your surface tone or redness appears on your cheeks. Because surface color can still affect a photo reading, cross-check your result with the 5-question quiz and a daylight fabric test.",
      },
      {
        question: "How does Tonefolio handle my selfie when I retake a photo?",
        answer:
          "Each submitted photo is resized in your browser and sent to same-origin /api/analyze, where it is processed in memory and deleted immediately. Tonefolio keeps no photo database or persistent image storage.",
      },
    ],
    relatedLinks: [
      "/",
      "/color-analysis-selfie-photo-tips",
      "/neutral-undertone-color-season",
      "/olive-skin-color-analysis",
      "/privacy",
    ],
  },
];
