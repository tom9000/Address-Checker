import type { ScreenOutput } from "./types.js";

function escapeCsv(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** One seed row: address, eth_balance, ofac_connection, txid(s) with OFAC exposure. */
export function outputToCsv(output: ScreenOutput): string {
  const headers = ["address", "eth_balance", "ofac_connection", "txid(s)"];
  const ofacConnection =
    output.ofac_connections.length > 0 ? output.ofac_connections.join(" | ") : "n/a";
  const txid = output.meta.seed_is_ofac
    ? ""
    : output.ofac_txids.length > 0
      ? output.ofac_txids.join(" | ")
      : "n/a";
  const row = [output.seed, output.meta.seed_balance_eth ?? "", ofacConnection, txid];
  return [headers.map(escapeCsv).join(","), row.map(escapeCsv).join(",")].join("\n");
}
