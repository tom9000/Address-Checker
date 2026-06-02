# Address Checker

Screen one Ethereum address using Etherscan for connected addresses with OFAC exposure.

## Run

```bash
npm install
cp .env.example .env   # ETHERSCAN_API_KEY required
npm run screen 0x2f4Ef4A3D08A727e799De2756390d620eA3a7a14
npm test
npm run ci
```

**Suggested addresses to test:**

0x08723392Ed15743cc38513C4925f5e6be5c17243 (OFAC - Lazarus Group)  
0xC8D94b10A60c0D405463Db2e08e386380e831192 (OFAC Transacted With - Lazarus Group)  
0x0330070FD38Ec3bB94F58FA55D40368271E9e54A (OFAC - Amnokgang)  
0x7B0b9F208f617de8DFc0001f037E92968535F755 (OFAC Transacted With - Armando de Jesus)  
0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 (Vitalik.eth)

Example output from these addresses is included: [test-output](test-output/) 

## What It Does

1. **Load OFAC list** — from `data/ofac-eth.csv`
2. **Fetch transaction list** — 200 most recent txs from Etherscan
3. **Scan txs** — direct `from`/`to` endpoints on the OFAC list
4. **Scan calldata** — walk calldata 32-byte words and match embedded addresses against OFAC list
5. **Write output** — timestamped `.csv`

Pipeline: [/src/sequence.ts](/src/sequence.ts)

## Output

**CSV** — row: `address`, `eth_balance`, `ofac_connection`, `txid(s)`

- **ofac_connection** (column 3): `Name:0xAddress` for each OFAC hit (direct tx `from`/`to` or calldata)
- **txid(s)** (column 4): transaction hash(es) where an OFAC connection was found, (`n/a` if none)

## Config `/src/config.ts`


| Setting         | Default |
| --------------- | ------- |
| `TXLIST_OFFSET` | 200     |


