process.env.NEXT_FONT_GOOGLE_MOCKED_RESPONSES =
  process.cwd() + "/fonts/cache.cjs";
export default {
  devIndicators: false,
  experimental: { cpus: 2 },
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/favicon.svg" }];
  },
};
