import { z } from "zod";
import { ETHERSCAN_FETCH_TIMEOUT_MS, TXLIST_OFFSET } from "../config.js";
import type { EtherscanTx } from "../types.js";

const txSchema = z.object({
  blockNumber: z.string(),
  timeStamp: z.string(),
  hash: z.string(),
  nonce: z.string(),
  blockHash: z.string(),
  transactionIndex: z.string(),
  from: z.string(),
  to: z.string(),
  value: z.string(),
  gas: z.string(),
  gasPrice: z.string(),
  isError: z.string(),
  txreceipt_status: z.string(),
  input: z.string(),
  contractAddress: z.string(),
  cumulativeGasUsed: z.string(),
  gasUsed: z.string(),
  confirmations: z.string(),
  methodId: z.string(),
  functionName: z.string(),
});

const responseSchema = z.object({
  status: z.string(),
  message: z.string(),
  result: z.union([z.array(txSchema), z.string()]),
});

const CHAIN_ID = "1";

const netMs: number[] = [];

function sanitizeUrl(url: string): string {
  try {
    const u = new URL(url);
    if (u.searchParams.has("apikey")) u.searchParams.set("apikey", "***");
    return u.toString();
  } catch {
    return url.replace(/apikey=[^&]+/gi, "apikey=***");
  }
}

async function etherscanFetch(
  step: string,
  method: string,
  url: string,
  timeoutMs = ETHERSCAN_FETCH_TIMEOUT_MS,
): Promise<Response> {
  const start = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    const ms = Date.now() - start;
    netMs.push(ms);
    console.error(`[net] ${step} | etherscan.${method} ${sanitizeUrl(url)} | ${ms}ms | ok`);
    return res;
  } catch (err) {
    const ms = Date.now() - start;
    netMs.push(ms);
    const detail = err instanceof Error ? err.message : String(err);
    console.error(`[net] ${step} | etherscan.${method} ${sanitizeUrl(url)} | ${ms}ms | fail | ${detail}`);
    throw err;
  }
}

export function logEtherscanSummary(): void {
  const total = netMs.length;
  const ms = netMs.reduce((sum, n) => sum + n, 0);
  console.error(`[net] summary: ${total} call(s), ${ms}ms total wall time (calls may overlap)`);
}

export async function getBalanceWei(address: string, apiKey: string): Promise<bigint> {
  const url = new URL("https://api.etherscan.io/v2/api");
  url.searchParams.set("chainid", CHAIN_ID);
  url.searchParams.set("module", "account");
  url.searchParams.set("action", "balance");
  url.searchParams.set("address", address);
  url.searchParams.set("tag", "latest");
  url.searchParams.set("apikey", apiKey);

  const res = await etherscanFetch("1a_balance", "account.balance", url.toString());
  const json = z.object({ result: z.string() }).parse(await res.json());
  return BigInt(json.result);
}

export async function getTxList(address: string, apiKey: string): Promise<EtherscanTx[]> {
  const url = new URL("https://api.etherscan.io/v2/api");
  url.searchParams.set("chainid", CHAIN_ID);
  url.searchParams.set("module", "account");
  url.searchParams.set("action", "txlist");
  url.searchParams.set("address", address);
  url.searchParams.set("startblock", "0");
  url.searchParams.set("endblock", "99999999");
  url.searchParams.set("page", "1");
  url.searchParams.set("offset", String(TXLIST_OFFSET));
  url.searchParams.set("sort", "desc");
  url.searchParams.set("apikey", apiKey);

  const res = await etherscanFetch("1_txlist", "account.txlist", url.toString());
  const json = responseSchema.parse(await res.json());
  if (json.status !== "1" || typeof json.result === "string") {
    return [];
  }
  return json.result as EtherscanTx[];
}
