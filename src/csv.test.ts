import { describe, expect, it } from "vitest";
import { outputToCsv } from "./csv.js";
import type { ScreenOutput } from "./types.js";

describe("outputToCsv", () => {
  it("writes address, eth_balance, ofac_connection, and txid columns", () => {
    const output: ScreenOutput = {
      seed: "0x0330070FD38Ec3bB94F58FA55D40368271E9e54A",
      ofac_connections: [
        "AMNOKGANG TECHNOLOGY DEVELOPMENT COMPANY:0x0330070FD38Ec3bB94F58FA55D40368271E9e54A",
      ],
      ofac_txids: ["0xabc123"],
      meta: { txlist_count: 4, seed_balance_eth: "0.109", seed_is_ofac: false },
    };
    const csv = outputToCsv(output);
    const [header, row] = csv.split("\n");
    expect(header).toBe("address,eth_balance,ofac_connection,txid(s)");
    expect(row).toBe(
      "0x0330070FD38Ec3bB94F58FA55D40368271E9e54A,0.109,AMNOKGANG TECHNOLOGY DEVELOPMENT COMPANY:0x0330070FD38Ec3bB94F58FA55D40368271E9e54A,0xabc123",
    );
  });

  it("leaves txid(s) blank when seed is OFAC", () => {
    const output: ScreenOutput = {
      seed: "0x08723392Ed15743cc38513C4925f5e6be5c17243",
      ofac_connections: ["LAZARUS GROUP:0x08723392Ed15743cc38513C4925f5e6be5c17243"],
      ofac_txids: ["0xtx1"],
      meta: { txlist_count: 1, seed_balance_eth: "1", seed_is_ofac: true },
    };
    const row = outputToCsv(output).split("\n")[1]!;
    expect(row).toBe(
      "0x08723392Ed15743cc38513C4925f5e6be5c17243,1,LAZARUS GROUP:0x08723392Ed15743cc38513C4925f5e6be5c17243,",
    );
  });

  it("writes n/a when there are no OFAC connections", () => {
    const output: ScreenOutput = {
      seed: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
      ofac_connections: [],
      ofac_txids: [],
      meta: { txlist_count: 200, seed_balance_eth: "5.67", seed_is_ofac: false },
    };
    const row = outputToCsv(output).split("\n")[1]!;
    expect(row).toBe("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045,5.67,n/a,n/a");
  });

  it("joins multiple OFAC hits and txids with pipe separator", () => {
    const output: ScreenOutput = {
      seed: "0x" + "3".repeat(40),
      ofac_connections: [
        "LAZARUS GROUP:0x08723392Ed15743cc38513C4925f5e6be5c17243",
        "SECOND:0x1111111111111111111111111111111111111111",
      ],
      ofac_txids: ["0xtx1", "0xtx2"],
      meta: { txlist_count: 0, seed_balance_eth: "0", seed_is_ofac: false },
    };
    const row = outputToCsv(output).split("\n")[1]!;
    expect(row).toContain(
      "LAZARUS GROUP:0x08723392Ed15743cc38513C4925f5e6be5c17243 | SECOND:0x1111111111111111111111111111111111111111",
    );
    expect(row).toContain("0xtx1 | 0xtx2");
  });
});
