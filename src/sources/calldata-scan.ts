import { getAddress } from "viem";
import type { CalldataOfacMatch, EtherscanTx } from "../types.js";

const ZERO = "0x" + "0".repeat(40);

function isValidAddress(addr: string | undefined): boolean {
  if (!addr?.trim()) return false;
  const lower = addr.trim().toLowerCase();
  return lower !== ZERO && /^0x[0-9a-f]{40}$/.test(lower);
}

function checksum(addr: string): `0x${string}` | null {
  if (!isValidAddress(addr)) return null;
  try {
    return getAddress(addr.trim());
  } catch {
    return null;
  }
}

function hasCalldata(input: string | undefined): boolean {
  const trimmed = input?.trim();
  return !!trimmed && trimmed !== "0x" && trimmed.length >= 10;
}

/** Walk 32-byte words after the selector; extract right-padded addresses. */
function extractCalldataAddresses(input: string): string[] {
  const hex = input.startsWith("0x") ? input.slice(2) : input;
  if (hex.length < 8) return [];
  const body = hex.slice(8);
  const out: string[] = [];
  for (let i = 0; i + 64 <= body.length; i += 64) {
    const word = body.slice(i, i + 64);
    const addr = ("0x" + word.slice(24)).toLowerCase();
    if (/^0x[0-9a-f]{40}$/.test(addr) && addr !== ZERO) out.push(addr);
  }
  return [...new Set(out)];
}

function matchHeuristic(
  tx: EtherscanTx,
  ofac: Set<string>,
  input: string,
): CalldataOfacMatch[] {
  const contract = checksum(tx.to);
  if (!contract) return [];

  const hits: CalldataOfacMatch[] = [];
  for (const candidate of extractCalldataAddresses(input)) {
    if (!ofac.has(candidate)) continue;
    const ofacAddr = checksum(candidate);
    if (!ofacAddr) continue;
    hits.push({
      contract,
      ofac: ofacAddr,
      tx_hash: tx.hash,
      decode: "heuristic",
    });
  }
  return hits;
}

/** Scan calldata words for embedded OFAC addresses. */
export function scanCalldataForOfac(opts: {
  tx: EtherscanTx;
  ofac: Set<string>;
}): CalldataOfacMatch[] {
  const { tx, ofac } = opts;
  if (!hasCalldata(tx.input) || !isValidAddress(tx.to)) return [];

  const input = tx.input.trim();
  return matchHeuristic(tx, ofac, input);
}

