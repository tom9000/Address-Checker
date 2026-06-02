/** Most recent normal txs from Etherscan txlist. */
export const TXLIST_OFFSET = 200;

/** Etherscan can be slow on busy addresses; txlist often needs >12s. */
export const ETHERSCAN_FETCH_TIMEOUT_MS = 30_000;
