function guide(copy: string) {
  const blocks = copy.trim().split("\n\n");
  const [slug, title, description, h1] = blocks.shift()!.split("\n");
  const faq = blocks
    .pop()!
    .split("\n")
    .map((line) => {
      const [question, answer] = line.split("|");
      return { question, answer };
    });
  const sections = blocks.map((block) => {
    const [heading, ...points] = block.split("\n");
    return { heading, points };
  });
  return { slug, title, description, h1, sections, faq };
}
export const guides = [
  guide(`olive-skin-color-analysis
Color Analysis for Olive Skin: Warm, Cool or Neutral Olive?
Olive skin can be warm, cool or neutral. Learn how to tell which kind of olive you are and which colors suit each one, then try a free selfie test.
Color Analysis for Olive Skin

Olive is a surface tone, and it can sit over any undertone
Olive describes a green, gold or grey-green cast on the skin's surface.
That cast can cover a warm, cool or neutral undertone, so "olive" alone does not pick your season.
Many olive faces look warm in photos because the yellow in the surface tone shows up on camera.

How to tell warm olive, cool olive and neutral olive apart
Use daylight near a window, no makeup, hair pulled back.
Hold forest green and cool navy near your face, one at a time. Note which one makes your skin look even.
Compare antique gold with silver jewelry. Warm olive tends to suit the gold; cool olive tends to suit the silver. Many olives wear both.
Check whether pure white makes your skin look green or grey. If it does, try off-white or soft cream instead.

Colors that tend to suit each type of olive
Warm olive: olive green, rust, camel, warm teal, cream.
Cool olive: deep teal, berry, cool navy, blue-red, charcoal.
Neutral olive: muted shades from both sides, such as soft sage, dusty rose and slate blue.
Treat these as starting points. Your hair and eye contrast can move you toward a softer or deeper season.

Why olive skin gets mistyped
A yellow or green cast gets read as warmth, which pushes cool olives toward Autumn.
Indoor yellow light and phone color processing add more yellow.
Depth gets confused with undertone: deep olive skin is often assumed to be Deep Autumn or Deep Winter.

Try it with a daylight selfie
Upload a natural-light selfie and answer 5 quick questions. You get your 12-season result, a note on undertone and olive cast, and 6 preview colors.
Photo processed in memory & deleted immediately.

Can olive skin be cool toned?|Yes. Olive is a surface cast, and cool olive skin is common. Look at how your skin reacts to cool navy versus warm olive green in daylight.
Is olive skin warm or cool?|It can be either, or neutral. Judge by how colors change your face, and use the surface cast only as a clue.
What colors should olive skin avoid?|It depends on your type. Pure white and some neon shades often make olive skin look dull or green, but check against your own result.
What season is olive skin usually?|There is no single answer. Warm olives often land in Autumn seasons, cool and muted olives can land in Summer seasons, and deep cool olives can land in Winter.`),
  guide(`asian-skin-tone-color-palette
Asian Skin Tone Color Palette: Find Your Season from a Selfie
A color palette guide for East Asian, South Asian and brown skin tones. Learn how yellow and olive surface tones affect your season, then try a free selfie test.
Color Palette Guide for Asian and Brown Skin Tones

Surface tone and undertone are two different things
Many East Asian and South Asian faces have a yellow or golden surface tone.
Undertone is the warmer or cooler cast underneath, and it decides between warm and cool seasons.
A yellow surface tone does not mean a warm undertone.

Why standard season charts can miss on Asian skin
Charts built around pink or beige reference skin can read yellow as warmth.
Camera white balance shifts skin color, and selfies often add warmth.
Deep skin gets sorted into Deep Autumn or Deep Winter by default, even when the face is soft and muted.

A simple daylight check
Stand by a window in indirect daylight. Turn off warm indoor lights.
Drape or hold a warm color (camel or mustard) and a cool color (cool grey or blue-pink) under your chin.
Look at your skin, not the fabric. The better color makes shadows look softer and skin look even.

Palettes by season for Asian and brown skin
Spring: warm and clear, such as coral, warm turquoise, light camel.
Summer: cool and soft, such as dusty rose, soft navy, lavender grey.
Autumn: warm and muted or deep, such as olive, rust, chocolate, moss.
Winter: cool and clear or deep, such as true red, icy pink, black, emerald.

Brown skin: depth is not the whole story
Brown skin can be warm, cool or neutral, and soft or bright.
Soft Summer and Soft Autumn show up on brown skin too.

Get your palette from a selfie
Free result: 12-season type, undertone note, 6 preview colors, and a 9:16 share card.

What is the best color palette for Asian skin?|There is no single palette. It depends on your undertone, depth and contrast, which is what the 12 seasons describe.
Is yellow skin warm toned?|Not always. Yellow is often a surface tone. Check undertone with warm and cool colors in daylight.
Can South Asian skin be a Summer?|Yes. Cool or neutral, muted South Asian skin can land in Soft Summer or True Summer.
Does a selfie color test work on deeper skin?|It can give a useful starting point if the photo is taken in daylight with no filter. Very warm indoor light can skew the result.`),
  guide(`mens-seasonal-color-analysis
Men's Seasonal Color Analysis: Shirt, Suit and Tie Colors That Suit You
Find your color season from a selfie and get shirt, knitwear, suit and tie colors for work and weekends. A menswear color guide for every skin tone.
Men's Seasonal Color Analysis

What color analysis tells a man about his wardrobe
Your season points to the shirt colors that sit well next to your face.
It also helps with suits, knitwear and ties, where the color sits close to your skin or frames it.

Shirt colors by season
Spring: warm white, light blue with a warm cast, peach, warm green.
Summer: soft white, powder blue, slate, cool grey.
Autumn: cream, olive, rust, warm navy, brown.
Winter: crisp white, bright blue, charcoal, black.

Suits, knitwear and ties
Match the suit to your depth: softer seasons suit mid-tone suits, deeper seasons carry dark suits well.
For ties, pick a color from your palette and keep the contrast close to your own.

If you wear black every day
Black suits Winter seasons best. Other seasons can try charcoal, navy, chocolate or olive as the dark base.
Keep black in shoes, belts or trousers if it sits far from your face.

Olive, brown and Asian skin tones
The same rules apply, but check undertone apart from the surface tone. See the olive and Asian skin guides.

Take the 30-second selfie test
Upload a daylight selfie with no hat or sunglasses. Get your season and 6 preview colors; the full report adds menswear picks.

What shirt color suits my skin tone?|Start with your undertone. Warm skin tends to suit cream, olive and warm blue; cool skin tends to suit crisp white, cool blue and grey. Your season narrows it down.
Can men do seasonal color analysis?|Yes. The seasons describe coloring, not gender, and the menswear version turns the result into shirt, suit and tie choices.
Is black a good color for every man?|No. Black gives strong contrast and suits Winter seasons best. Other seasons often look better in navy, charcoal or brown near the face.
Do I need to shave for a color analysis selfie?|No, but facial hair changes the contrast around your face, so note it when you compare results.`),
  guide(`12-seasons-color-guide
The 12 Seasons of Color Analysis: Full Guide and Palette Chart
All 12 color seasons explained by undertone, depth and clarity, with a palette chart for each. See where olive, brown and Asian skin tones fit.
The 12 Seasons of Color Analysis

From 4 seasons to 12
The 4 base seasons are Spring, Summer, Autumn and Winter.
Each splits into 3: one "true" version and two that lean toward a neighbor, such as Light, Soft, Deep or Bright.

The three traits behind every season
Undertone: warm or cool.
Depth: light to deep.
Clarity: bright and clear, or soft and muted.

The 12 seasons at a glance
Light Spring, True Spring, Bright Spring.
Light Summer, True Summer, Soft Summer.
Soft Autumn, True Autumn, Deep Autumn.
Deep Winter, True Winter, Bright Winter.

Neighbor seasons that are easy to mix up
Soft Autumn and Soft Summer share softness and differ in warmth.
Deep Autumn and Deep Winter share depth and differ in warmth.
Bright Spring and Bright Winter share clarity and differ in warmth.

12 seasons across skin tones
Any season can appear on any skin tone. Skin depth alone does not decide the season.

Find your season with a selfie

What are the 12 color seasons?|Light Spring, True Spring, Bright Spring, Light Summer, True Summer, Soft Summer, Soft Autumn, True Autumn, Deep Autumn, Deep Winter, True Winter and Bright Winter.
How is the 12-season system different from 4 seasons?|It keeps the 4 seasons and splits each into 3, so it also accounts for depth and clarity.
Which season is olive skin?|Olive skin appears in several seasons. Warm olive often lands in Autumn, while cool or muted olive can land in Summer or Winter.
Can my season change?|Your natural coloring stays mostly stable. Hair dye, a tan or heavy makeup can change how you look in a photo and shift a test result.`),
  guide(`warm-vs-cool-undertone-test
Warm vs Cool Undertone Test: A Daylight Check You Can Do at Home
Check whether your undertone is warm, cool or neutral with daylight comparisons, and see why olive and yellow surface tones can mislead you.
Warm vs Cool Undertone Test

What undertone means
Undertone is the warm or cool cast under the skin's surface.
Surface tone, such as a tan, redness or an olive cast, can hide it.

Test 1: warm and cool colors by a window
Hold gold or camel near your face, then silver or cool grey.
The side that makes your skin look even and rested points to your undertone.

Test 2: white vs cream
Crisp white flatters many cool undertones. Cream often suits warm undertones.
On olive skin, pure white can look green even when the undertone is warm, so pair this test with Test 1.

Vein and jewelry checks, and their limits
Green-looking veins and gold jewelry are often linked to warm undertones, blue or purple veins and silver to cool ones.
Skin thickness and surface tone change how veins look, so treat this as one clue.

When the tests disagree
Mixed results often point to a neutral undertone.
Neutral undertones lean on depth and clarity to find their season.

Add a selfie check

How do I know if I have a warm or cool undertone?|Compare warm and cool colors near your face in daylight. If warm colors make your skin look even, you likely lean warm; if cool colors do, you likely lean cool.
What is a neutral undertone?|A neutral undertone sits between warm and cool, so both gold and silver can work.
Are vein tests accurate?|They give a rough clue. Lighting and skin thickness affect vein color, so compare them with draping checks.
Can olive skin have a cool undertone?|Yes. The olive cast is on the surface and can cover a cool undertone.`),
  guide(`deep-autumn-vs-deep-winter
Deep Autumn vs Deep Winter: How to Tell Warm Dark from Cool Dark
Deep Autumn and Deep Winter are both deep and high contrast. Compare undertone, best neutrals, reds and metals to see which one fits you.
Deep Autumn vs Deep Winter

What the two seasons share
Both are deep, with strong contrast between hair, eyes and skin.
Both carry dark colors well, which is why they get mixed up.

The main difference is warmth
Deep Autumn is warm. Its depth looks earthy and golden.
Deep Winter is cool. Its depth looks crisp and blue-based.

Side-by-side comparison
Darkest neutral: Deep Autumn leans to espresso or dark brown; Deep Winter leans to true black.
Light neutral: Deep Autumn suits warm ivory; Deep Winter suits crisp white.
Reds: Deep Autumn suits brick and rust; Deep Winter suits ruby and blue-red.
Metals: Deep Autumn suits antique gold and bronze; Deep Winter suits silver and gunmetal.

A daylight test for deep coloring
Hold espresso brown near your face, then true black.
Then compare warm ivory with crisp white.
Note which pair keeps your skin even and your eyes clear.

Deep skin tones and the Deep default
Deep skin often gets placed in one of these two seasons by default.
If your features look soft rather than high contrast, check Soft Autumn or Soft Summer too.

Check your result with a selfie

How do I tell if I am a Deep Autumn or Deep Winter?|Compare warm and cool versions of the same depth near your face in daylight, such as espresso brown versus true black, or ivory versus crisp white.
Can Deep Autumn wear black?|Deep Autumn can wear black, but espresso, dark olive or chocolate usually sit more easily near the face.
Is Deep Winter always pale?|No. Deep Winter describes cool, deep, high-contrast coloring and appears on many skin tones.
What if I look good in both?|You may be close to neutral. Look at clarity and at which metal suits you better.`),
];
