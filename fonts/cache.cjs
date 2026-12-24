// Pin Google Fonts Latin files for reproducible builds without outbound network access.
for (const [family, weights] of [
  ["DM Sans", [400, 500, 600]],
  ["DM Mono", [400, 500]],
]) {
  const file = family.toLowerCase().replace(" ", "-");
  module.exports[
    "https://fonts.googleapis.com/css2?family=" +
      family.replace(" ", "+") +
      ":wght@" +
      weights.join(";") +
      "&display=swap"
  ] = weights
    .map(
      (weight) => `/* latin */
@font-face {
 font-family: '${family}';
 font-style: normal;
 font-weight: ${weight};
 font-display: swap;
 src: url(${__dirname}/${file}-latin-${weight}-normal.woff2) format('woff2');
}`,
    )
    .join("\n");
}
