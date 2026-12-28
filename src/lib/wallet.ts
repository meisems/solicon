import { getWallets } from "@wallet-standard/app";

interface StandardAccount {
  address: string;
  chains: readonly string[];
}

interface StandardConnectFeature {
  connect: () => Promise<{ accounts: readonly StandardAccount[] }>;
}

interface StandardDisconnectFeature {
  disconnect: () => Promise<void>;
}

interface SolanaSignMessageFeature {
  signMessage: (
    ...inputs: Array<{ account: StandardAccount; message: Uint8Array }>
  ) => Promise<Array<{ signedMessage: Uint8Array; signature: Uint8Array }>>;
}

export interface DetectedSolanaWallet {
  name: string;
  icon?: string;
  connect: () => Promise<string>;
  disconnect?: () => Promise<void>;
  signMessage?: (message: Uint8Array) => Promise<Uint8Array>;
}

/** Detect Solana-compatible Wallet Standard browser extensions. */
export function discoverSolanaWallets(): DetectedSolanaWallet[] {
  try {
    const registry = getWallets();
    const wallets = registry.get();
    const found: DetectedSolanaWallet[] = [];

    for (const wallet of wallets) {
      const supportsSolana = wallet.chains.some((c) => c.startsWith("solana:"));
      const features = wallet.features as Record<string, unknown>;
      const connectFeature = features["standard:connect"] as
        | StandardConnectFeature
        | undefined;
      const disconnectFeature = features["standard:disconnect"] as
        | StandardDisconnectFeature
        | undefined;
      const signMessageFeature = features["solana:signMessage"] as
        | SolanaSignMessageFeature
        | undefined;

      if (!supportsSolana || !connectFeature || typeof connectFeature.connect !== "function") {
        continue;
      }

      let activeAccount: StandardAccount | null = null;

      found.push({
        name: wallet.name,
        icon: wallet.icon,
        connect: async () => {
          const result = await connectFeature.connect();
          const first = result.accounts.find((a) => a.chains.some((c) => c.startsWith("solana:")));
          if (!first?.address) {
            throw new Error(`${wallet.name} did not share a Solana account.`);
          }
          activeAccount = first;
          return first.address;
        },
        disconnect:
          disconnectFeature && typeof disconnectFeature.disconnect === "function"
            ? async () => {
                activeAccount = null;
                await disconnectFeature.disconnect();
              }
            : undefined,
        signMessage:
          signMessageFeature && typeof signMessageFeature.signMessage === "function"
            ? async (message: Uint8Array) => {
                if (!activeAccount) {
                  throw new Error("Connect your Solana wallet before signing.");
                }
                const [res] = await signMessageFeature.signMessage({
                  account: activeAccount,
                  message,
                });
                if (!res?.signature) {
                  throw new Error(`${wallet.name} did not return a signature.`);
                }
                return res.signature;
              }
            : undefined,
      });
    }

    return found;
  } catch {
    return [];
  }
}

/** Wallets can register after the page loads; call `fn` when one does. */
export function onWalletRegistered(fn: () => void): () => void {
  return getWallets().on("register", fn);
}

export function truncateAddress(address: string): string {
  if (address.length <= 10) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
