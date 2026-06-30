# Address Checker

CLI tool that screens a single Ethereum address against the OFAC list, using
Etherscan to pull transactions and balance. See `README.md` for usage.

## Cursor Cloud specific instructions

- Single Node.js/TypeScript service; no server, no build step. It runs as a CLI
  via `tsx` (`npm run screen <0xAddress>`).
- Standard commands live in `package.json` scripts: `npm run typecheck`,
  `npm test`, `npm run ci` (typecheck + tests), and `npm run screen <0xAddress>`.
- `npm run ci` (typecheck + vitest) runs fully offline and needs no secrets.
- Running the app (`npm run screen`) requires a real `ETHERSCAN_API_KEY`. Set it
  as a Cursor secret (injected as an env var) or in a local `.env`
  (`cp .env.example .env`). The CLI reads `process.env.ETHERSCAN_API_KEY`
  directly, so the injected secret works without a `.env` file.
- Without a valid key the CLI exits early with `Set ETHERSCAN_API_KEY in .env`;
  an invalid/placeholder key makes Etherscan return `Missing/Invalid API Key`.
- A successful `npm run screen` writes a timestamped `YYYYMMDD-HHMMSS-0xAddr.csv`
  to the repo root (gitignored via `/202*.csv`). Committed example outputs live
  in `test-output/`.
