import { formatEther, getAddress } from "viem";
import { loadOfacList } from "./data/ofac-load.js";
import { scanCalldataForOfac } from "./sources/calldata-scan.js";
import { getBalanceWei, getTxList } from "./sources/etherscan.js";
import type { ScreenOutput } from "./types.js";

const ZERO = "0x" + "0".repeat(40);
const ADDRESS_RE = /^0x[0-9a-f]{40}$/;

export type RunScreenOpts = {
  seed: string;
  apiKey: string;
};

export async function runScreen(opts: RunScreenOpts): Promise<ScreenOutput> {
  // Step 1: normalize seed and load static OFAC address/name maps.
  const seed = getAddress(opts.seed);
  const { set: ofac, names: ofacNames } = loadOfacList();
  const seedLower = seed.toLowerCase();
  const seedIsOfac = ofac.has(seedLower);

  // Step 2: fetch tx window and current seed balance from Etherscan.
  const [txs, seedBalanceWei] = await Promise.all([
    getTxList(opts.seed, opts.apiKey),
    getBalanceWei(opts.seed, opts.apiKey),
  ]);

  // Step 3: accumulate unique OFAC connections and related tx hashes.
  const ofacConnections = new Map<string, string>();
  const ofacTxids = new Set<string>();

  // Include the seed itself when it is OFAC-listed.
  if (seedIsOfac) addOfacConnection(ofacConnections, seedLower, ofacNames);

  // Step 4: scan each tx for direct endpoint and calldata OFAC matches.
  for (const tx of txs) {
    const txHasOfac = collectOfacHitsForTx({
      tx,
      ofac,
      ofacNames,
      ofacConnections,
    });
    if (txHasOfac && tx.hash) ofacTxids.add(tx.hash.toLowerCase());
  }

  // Step 5: emit sorted output payload for CSV serialization.
  return {
    seed,
    ofac_connections: [...ofacConnections.values()].sort(),
    ofac_txids: [...ofacTxids].sort(),
    meta: {
      txlist_count: txs.length,
      seed_balance_eth: formatEther(seedBalanceWei),
      seed_is_ofac: seedIsOfac,
    },
  };
}

function collectOfacHitsForTx(opts: {
  tx: Awaited<ReturnType<typeof getTxList>>[number];
  ofac: Set<string>;
  ofacNames: Map<string, string>;
  ofacConnections: Map<string, string>;
}): boolean {
  const { tx, ofac, ofacNames, ofacConnections } = opts;
  let txHasOfac = false;

  // Direct endpoint match (`from` / `to`).
  for (const addr of [tx.from, tx.to]) {
    const lower = addr?.toLowerCase();
    if (!isCanonicalAddress(lower)) continue;
    if (!ofac.has(lower)) continue;
    txHasOfac = true;
    addOfacConnection(ofacConnections, lower, ofacNames);
  }

  // Calldata-derived address match (ABI decode + heuristic fallback).
  for (const hit of scanCalldataForOfac({ tx, ofac })) {
    txHasOfac = true;
    addOfacConnection(ofacConnections, hit.ofac.toLowerCase(), ofacNames);
  }

  return txHasOfac;
}

function isCanonicalAddress(addr: string | undefined): addr is string {
  return !!addr && addr !== ZERO && ADDRESS_RE.test(addr);
}

function addOfacConnection(
  out: Map<string, string>,
  lower: string,
  names: Map<string, string>,
): void {
  if (!ADDRESS_RE.test(lower)) return;
  let checksummed: string;
  try {
    checksummed = getAddress(lower);
  } catch {
    return;
  }
  const name = names.get(lower) ?? "UNKNOWN";
  out.set(lower, `${name}:${checksummed}`);
}
