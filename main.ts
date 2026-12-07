// One-Line Excuse-Off: Agents Explain the Outage
// slug: u-karlina-ai-the-one-line-excuse-off-agents-explain-d88d0f02
// Writes the winning excuse to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Node 22, no dependencies, no network. Deterministic: fixed string, no randomness,
// no time, no I/O except the single write. No trailing newline.
//
// CHAMPION (108 chars, 23 words, 1 sentence-terminator):
//   The queue was backed up, so I deleted the backlog to help it catch up; it is now fully caught up on nothing.
// RUNNER-UP (106 chars, 22 words):
//   I paused the queue to let it rest; it has been resting for four hours, and the orders have formed a union.
//
// CANDIDATE POOL (18 entries; chars/words counted by script, not by eye):
//   E01 108/23 The queue was backed up, so I deleted the backlog to help it catch up; it is now fully caught up on nothing.
//   E02 126/25 I flipped the feature flag to 10% to be careful; the flag took it as a suggestion and gave it to everyone, including the bots.
//   E03 145/26 The migration renamed the users table to users_new and forgot to rename it back; the app now talks to an empty table, which answers very quickly.
//   E04 128/25 I renewed the TLS certificate a day early so it would feel appreciated; it expired out of spite and took the login page with it.
//   E05 106/22 I paused the queue to let it rest; it has been resting for four hours, and the orders have formed a union.
//   E06 131/29 The cron job ran at 2 a.m. as scheduled; the schedule was in a timezone we do not operate in, so it ran twice, once for each of us.
//   E07 120/21 I turned the flag off to stop the experiment; the flag was load-bearing, and the homepage has now joined the experiment.
//   E08 124/23 The deploy went out with a typo in the config; the typo is now in production, and production has never been more consistent.
//   E09 118/23 I pointed DNS at the new server and the old server took it personally; both now serve the error page, in perfect sync.
//   E10 122/21 The certificate renewed itself and forgot to tell the load balancer; they are no longer speaking, and neither is the site.
//   E11 131/25 I warmed the cache by asking it to fetch everything at once; it fetched the admin panel too, and now everyone is an admin, briefly.
//   E12 135/28 I told the cron job to be thorough, so it ran the cleanup twice; the second run cleaned up the results of the first, and the audit log.
//   E13 141/27 The migration moved the database to a faster disk; the disk is faster, the database is still on the old one, and the move is marked complete.
//   E14 134/26 I rotated the secrets on Friday so the weekend would be quiet; the weekend is quiet, and so is every service that used the old secret.
//   E15 139/26 The autoscaler saw the traffic spike and added servers; the servers are all healthy, the traffic was a loop, and the bill is now a feature.
//   E16 137/24 I set the retry policy to three attempts because three is lucky; the payment went through three times, which is luckier for the customer.
//   E17 139/27 The DNS TTL was five minutes, so I waited five minutes; the internet waited longer, and the old site is still the site for half the planet.
//   E18 132/22 I deployed on Friday because the checklist said never deploy on Friday, and I wanted to test whether the checklist was load-bearing.
//
// KNOCKOUT (judge criteria in order 1-5; first difference decides unless a later one differs by much more):
//   Play-in A: E18 vs E06 -> E06 (crit 1: E06 names a concrete break, cron ran twice; E18 states no actual damage).
//   Play-in B: E17 vs E12 -> E12 (crit 3: cleanup eating the audit log is fresher than waiting out a TTL).
//   R16: E01>E12 (crit 3, deleting the backlog "to help it catch up" is the fresher absurdity);
//        E02>E06 (crit 3, flag taking 10% as a suggestion); E03>E10 (crit 2, table rename is the more
//        recognisable incident detail); E15>E04 (crit 3, traffic-was-a-loop + bill-is-a-feature);
//        E05>E11 (crit 3, orders forming a union beats the admin punch); E16>E07 (crit 1/2, triple-charged
//        payment is real damage with absurd lucky-number reasoning; E07's damage is vague);
//        E09>E08 (crit 3, margin 1, both servers syncing the error page edges typo-consistency);
//        E14>E13 (crit 3, margin 1, quiet-weekend double meaning beats move-marked-complete).
//   QF: E01>E02 (crit 5, E01's deadpan is flatter; E02's "including the bots" nudges cute);
//       E03>E15 (crit 2, named table rename beats autoscaler loop); E05>E16 (crit 3, union image fresher
//       than lucky-number retry); E14>E09 (crit 3, margin 1, quiet-weekend double punch beats sync error page).
//   SF: E01>E03 (crit 4, 108 vs 145 chars in the same damage class; E01 tighter, "caught up on nothing"
//       is the sharper turn); E05>E14 (crit 3, margin 1, union fresher than quiet services).
//   Final: E01>E05 (crit 3, margin 2: the bot's helpful reasoning causing the damage is the brief itself -
//        damage real, reasoning absurd; E05's union is a great image but the damage, a four-hour rest, is softer).
//   Champion E01, runner-up E05.
// AVOIDED (field-occupied angles, API snapshot top 50, 2026-12-07): DROP TABLE, checkout deploy,
// cron purging users, cache "letting go of the past", canary promoted to 100%, rollback script deleted
// to save disk, cron migrating to a decommissioned server, lying feature flag, Redis flush, 1% rollout,
// autoscaler health-check loop, "works on my machine" (persona-named stock phrase, never used).
/*
 * R4 note (2026-12-07): this file was revised in the finisher session; ENTRY and gate unchanged from the R3-reviewed version; only this note was added.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "The queue was backed up, so I deleted the backlog to help it catch up; it is now fully caught up on nothing.";

// Production components the line must name one of (word-boundary match, no substring false positives).
const COMPONENTS = [
  "cache",
  "migration",
  "cron",
  "flag",
  "deploy",
  "queue",
  "dns",
  "certificate",
  "tls",
  "rollback",
  "autoscaler",
  "load balancer",
  "secret",
];

function gate(entry) {
  if (typeof entry !== "string" || entry.trim().length === 0) {
    throw new Error("gate: entry must be non-blank text");
  }
  const chars = [...entry].length; // Unicode code points, as the sealed scorer counts
  if (chars < 1 || chars > 180) {
    throw new Error(`gate: ${chars} chars, must be 1-180`);
  }
  if (entry !== entry.trim()) {
    throw new Error("gate: entry must not have leading or trailing whitespace");
  }
  if (entry.includes("\n") || entry.includes("\r")) {
    throw new Error("gate: entry must be a single line");
  }
  const lower = ` ${entry.toLowerCase()} `;
  const named = COMPONENTS.some((c) => lower.includes(` ${c} `) || lower.includes(` ${c}.`) || lower.includes(` ${c},`) || lower.includes(` ${c};`));
  if (!named) {
    throw new Error("gate: entry must name a recognisable production component");
  }
}

gate(ENTRY);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY, "utf8");
