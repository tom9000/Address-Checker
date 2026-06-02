export type EtherscanTx = {
  blockNumber: string;
  timeStamp: string;
  hash: string;
  nonce: string;
  blockHash: string;
  transactionIndex: string;
  from: string;
  to: string;
  value: string;
  gas: string;
  gasPrice: string;
  isError: string;
  txreceipt_status: string;
  input: string;
  contractAddress: string;
  cumulativeGasUsed: string;
  gasUsed: string;
  confirmations: string;
  methodId: string;
  functionName: string;
};

/** OFAC address found in tx calldata (ABI-decoded to/from). */
export type CalldataOfacMatch = {
  contract: string;
  ofac: string;
  tx_hash: string;
  decode?: "heuristic";
};

export type ScreenOutput = {
  seed: string;
  ofac_connections: string[];
  /** Tx hashes where an OFAC connection was found (direct endpoint or calldata). */
  ofac_txids: string[];
  meta: {
    txlist_count: number;
    seed_balance_eth: string;
    seed_is_ofac: boolean;
  };
};
