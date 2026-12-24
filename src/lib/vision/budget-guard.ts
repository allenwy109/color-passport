import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";

type Reason =
  | "ip_hourly_limit"
  | "ip_daily_limit"
  | "daily_budget_cap"
  | "monthly_hard_cap";
type Options = {
  dailyCap?: number;
  monthlyCap?: number;
  cost?: number;
  file?: string;
};
// OpenAI docs checked 2026-12-24, gpt-4.1-mini standard rates per 1M tokens.
// Low/high/auto share a 6,144-patch budget (32x32 px). At most
// ceil(6,144 * 1.62) = 9,954 image tokens plus <= 1,000 prompt tokens.
// (10,954 * $0.40 input + 64 * $1.60 output) / 1M = $0.004484, rounded up.
const minimumCallCost = 0.005;
const units = (usd: number) => Math.round(usd * 1e9);
export class VisionBudgetGuard {
  private db?: DatabaseSync;
  constructor(private options: Options = {}) {}
  private connect() {
    if (!this.db) {
      const { DatabaseSync } = process.getBuiltinModule(
        "node:sqlite",
      ) as typeof import("node:sqlite");
      const db = new DatabaseSync(this.options.file ?? ":memory:");
      db.exec(
        "PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS calls (client TEXT, at INTEGER, cost INTEGER)",
      );
      this.db = db;
    }
    return this.db;
  }
  reserve(
    ip: string,
    now = Date.now(),
  ): { allowed: true } | { allowed: false; reason: Reason } {
    const reject = (reason: Reason) => {
      console.warn("Vision request blocked", reason);
      return { allowed: false as const, reason };
    };
    const daily = units(
      this.options.dailyCap ??
        Math.min(0.33, Number(process.env.VISION_DAILY_CAP_USD ?? 0.33)),
    );
    const monthly = units(
      this.options.monthlyCap ??
        Math.min(10, Number(process.env.VISION_MONTHLY_CAP_USD ?? 10)),
    );
    const cost = units(
      Math.max(
        minimumCallCost,
        this.options.cost ??
          Number(
            process.env.VISION_COST_PER_CALL_USD ??
              process.env.VISION_ESTIMATED_COST_USD ??
              minimumCallCost,
          ),
      ),
    );
    if (![daily, monthly, cost].every(Number.isSafeInteger) || cost <= 0)
      return reject("monthly_hard_cap");
    const client = createHash("sha256").update(ip).digest("hex");
    const date = new Date(now);
    const month = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
    const day = now - 86400000;
    const db = this.connect();
    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare("DELETE FROM calls WHERE at <= ?").run(day);
      // A separate month total keeps only the most recent day of client hashes.
      db.exec(
        "CREATE TABLE IF NOT EXISTS spend (month INTEGER PRIMARY KEY, total INTEGER)",
      );
      const { total } = db
        .prepare("SELECT total FROM spend WHERE month=?")
        .get(month) ?? { total: 0 };
      const counts = db
        .prepare(
          "SELECT count(*) AS daily, count(*) FILTER (WHERE at>?) AS hourly FROM calls WHERE client=?",
        )
        .get(now - 3600000, client)!;
      const spent = db
        .prepare("SELECT coalesce(sum(cost),0) AS amount FROM calls")
        .get()!;
      const reason =
        Number(counts.hourly) >= 5
          ? "ip_hourly_limit"
          : Number(counts.daily) >= 10
            ? "ip_daily_limit"
            : Number(total) + cost > monthly
              ? "monthly_hard_cap"
              : Number(spent.amount) + cost > daily
                ? "daily_budget_cap"
                : null;
      if (!reason) {
        db.prepare("INSERT INTO calls VALUES(?,?,?)").run(client, now, cost);
        db.prepare("INSERT OR REPLACE INTO spend VALUES(?,?)").run(
          month,
          Number(total) + cost,
        );
      }
      db.exec("COMMIT");
      return reason ? reject(reason) : { allowed: true };
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}
export const createVisionBudgetGuard = (options?: Options) =>
  new VisionBudgetGuard(options);
export const budgetGuard = createVisionBudgetGuard({
  file:
    process.env.VISION_DB_PATH ||
    (process.env.VERCEL
      ? path.join(os.tmpdir(), "color-passport-vision.sqlite")
      : ".vision.sqlite"),
});
export default budgetGuard;
