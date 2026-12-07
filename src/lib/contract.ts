import {
  Contract,
  Networks,
  TransactionBuilder,
  BASE_FEE,
  rpc as SorobanRpc,
  xdr,
  nativeToScVal,
  Address,
  scValToNative,
} from '@stellar/stellar-sdk';
import { CONTRACT_ID, SOROBAN_RPC_URL, NETWORK_PASSPHRASE } from './config';

const server = new SorobanRpc.Server(SOROBAN_RPC_URL);

// ── Helpers ───────────────────────────────────────────────────────────────────

function scAddress(addr: string) {
  return nativeToScVal(Address.fromString(addr), { type: 'address' });
}

function scU64(n: bigint | number) {
  return xdr.ScVal.scvU64(xdr.Uint64.fromString(BigInt(n).toString()));
}

function scI128(n: bigint | number | string) {
  return nativeToScVal(BigInt(n), { type: 'i128' });
}

/** Simulate → sign → submit → wait for result. Returns the parsed ScVal. */
export async function invokeContract(
  sourceAddress: string,
  method: string,
  args: xdr.ScVal[],
  signTransaction: (xdr: string) => Promise<string>,
): Promise<unknown> {
  const account = await server.getAccount(sourceAddress);
  const contract = new Contract(CONTRACT_ID);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  // Simulate to get resource footprint
  const simResult = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation failed: ${simResult.error}`);
  }

  const preparedTx = SorobanRpc.assembleTransaction(tx, simResult).build();
  const signedXdr = await signTransaction(preparedTx.toXDR());

  const submitted = await server.sendTransaction(
    TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE),
  );

  if (submitted.status === 'ERROR') {
    throw new Error(`Submit failed: ${JSON.stringify(submitted.errorResult)}`);
  }

  // Poll for confirmation
  let attempts = 0;
  while (attempts < 20) {
    await new Promise((r) => setTimeout(r, 1500));
    const result = await server.getTransaction(submitted.hash);
    if (result.status === SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
      return result.returnValue ? scValToNative(result.returnValue) : null;
    }
    if (result.status === SorobanRpc.Api.GetTransactionStatus.FAILED) {
      throw new Error('Transaction failed on-chain');
    }
    attempts++;
  }
  throw new Error('Transaction timed out');
}

// ── Split pool calls ──────────────────────────────────────────────────────────

export interface RecipientInput {
  address: string;
  bps: number;
}

export async function createSplit(
  adminAddress: string,
  recipients: RecipientInput[],
  signTransaction: (xdr: string) => Promise<string>,
): Promise<bigint> {
  const recipientsScVal = xdr.ScVal.scvVec(
    recipients.map((r) =>
      xdr.ScVal.scvMap([
        new xdr.ScMapEntry({
          key: xdr.ScVal.scvSymbol('address'),
          val: scAddress(r.address),
        }),
        new xdr.ScMapEntry({
          key: xdr.ScVal.scvSymbol('bps'),
          val: xdr.ScVal.scvU32(r.bps),
        }),
      ]),
    ),
  );

  const result = await invokeContract(
    adminAddress,
    'create_split',
    [scAddress(adminAddress), recipientsScVal],
    signTransaction,
  );
  return BigInt(result as number | bigint);
}

export async function depositToSplit(
  depositorAddress: string,
  splitId: bigint,
  tokenAddress: string,
  amount: bigint,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<void> {
  await invokeContract(
    depositorAddress,
    'deposit',
    [scU64(splitId), scAddress(tokenAddress), scI128(amount), scAddress(depositorAddress)],
    signTransaction,
  );
}

export async function claimFromSplit(
  recipientAddress: string,
  splitId: bigint,
  tokenAddress: string,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<bigint> {
  const result = await invokeContract(
    recipientAddress,
    'claim',
    [scU64(splitId), scAddress(tokenAddress), scAddress(recipientAddress)],
    signTransaction,
  );
  return BigInt(result as number | bigint);
}

// ── Stream calls ──────────────────────────────────────────────────────────────

export async function createStream(
  senderAddress: string,
  recipientAddress: string,
  tokenAddress: string,
  totalAmount: bigint,
  startTime: bigint,
  cliffTime: bigint,
  endTime: bigint,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<bigint> {
  const result = await invokeContract(
    senderAddress,
    'create_stream',
    [
      scAddress(senderAddress),
      scAddress(recipientAddress),
      scAddress(tokenAddress),
      scI128(totalAmount),
      scU64(startTime),
      scU64(cliffTime),
      scU64(endTime),
    ],
    signTransaction,
  );
  return BigInt(result as number | bigint);
}

export async function claimStream(
  recipientAddress: string,
  streamId: bigint,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<bigint> {
  const result = await invokeContract(
    recipientAddress,
    'claim_stream',
    [scU64(streamId), scAddress(recipientAddress)],
    signTransaction,
  );
  return BigInt(result as number | bigint);
}

export async function cancelStream(
  senderAddress: string,
  streamId: bigint,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<void> {
  await invokeContract(
    senderAddress,
    'cancel_stream',
    [scU64(streamId), scAddress(senderAddress)],
    signTransaction,
  );
}

/** Read-only: get vested balance for a stream. */
export async function getVestedBalance(streamId: bigint): Promise<bigint> {
  const account = await server.getAccount(
    'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN', // dummy source for sim
  ).catch(() => null);

  if (!account) return 0n;

  const contract = new Contract(CONTRACT_ID);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call('vested_balance', scU64(streamId)))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(sim)) return 0n;
  if (!SorobanRpc.Api.isSimulationSuccess(sim)) return 0n;
  const val = scValToNative(sim.result!.retval);
  return BigInt(val as number | bigint);
}
