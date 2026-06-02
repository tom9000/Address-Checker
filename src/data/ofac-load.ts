import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

type OfacList = {
  set: Set<string>;
  names: Map<string, string>;
};

function parseOfacCsv(csv: string): OfacList {
  const set = new Set<string>();
  const names = new Map<string, string>();
  const lines = csv.trim().split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]?.trim();
    if (!line) continue;
    const comma = line.indexOf(",");
    if (comma < 0) continue;
    const address = line.slice(0, comma).trim().toLowerCase();
    let name = line.slice(comma + 1).trim();
    if (name.startsWith('"') && name.endsWith('"')) {
      name = name.slice(1, -1).replace(/""/g, '"');
    }
    if (!address.startsWith("0x")) continue;
    set.add(address);
    if (name) names.set(address, name);
  }
  return { set, names };
}

/** Static OFAC list from bundled `data/ofac-eth.csv`. */
export function loadOfacList(): OfacList {
  const csv = readFileSync(join(root, "data", "ofac-eth.csv"), "utf8");
  const parsed = parseOfacCsv(csv);
  if (parsed.set.size === 0) throw new Error("ofac-eth.csv is empty or invalid");
  return parsed;
}
