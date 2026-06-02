import "dotenv/config";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getAddress, isAddress } from "viem";
import { runScreen } from "./sequence.js";
import { outputToCsv } from "./csv.js";
import { logEtherscanSummary } from "./sources/etherscan.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function log(msg: string): void {
  console.error(`[screen] ${msg}`);
}

function timestampForFile(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
    "-",
    pad(date.getUTCHours()),
    pad(date.getUTCMinutes()),
    pad(date.getUTCSeconds()),
  ].join("");
}

function outputBaseName(address: `0x${string}`, date = new Date()): string {
  return `${timestampForFile(date)}-${address.slice(0, 8)}`;
}

async function main(): Promise<void> {
  const raw = process.argv.slice(2).find((arg) => isAddress(arg, { strict: false }));
  if (!raw) {
    console.error("Usage: npm run screen <0xAddress>");
    process.exit(1);
  }

  const seed = getAddress(raw);
  const apiKey = process.env.ETHERSCAN_API_KEY;
  if (!apiKey) {
    console.error("Set ETHERSCAN_API_KEY in .env");
    process.exit(1);
  }

  log(`screening ${seed}`);

  const output = await runScreen({ seed, apiKey });

  log(
    `done: txlist=${output.meta.txlist_count} ofac_connections=${output.ofac_connections.length}`,
  );

  const base = outputBaseName(seed);
  const csv = outputToCsv(output);
  writeFileSync(join(root, `${base}.csv`), `${csv}\n`, "utf8");
  log(`saved ${base}.csv`);
  console.log(csv);
  logEtherscanSummary();
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
