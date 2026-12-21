import { getWallets } from "@wallet-standard/app";

interface StandardConnectFeature {
  connect: () => Promise<{ accounts: readonly { address: string }[] }>;
}

interface StandardDisconnectFeature {
  disconnect: () => Promise<void>;
}

export interface DetectedSolanaWallet {
  name: string;
  icon?: string;
  connect: () => Promise<string>;
  disconnect?: () => Promise<void>;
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

      if (!supportsSolana || !connectFeature || typeof connectFeature.connect !== "function") {
        continue;
      }

      found.push({
        name: wallet.name,
        icon: wallet.icon,
        connect: async () => {
          const result = await connectFeature.connect();
          const first = result.accounts[0];
          if (!first?.address) {
            throw new Error(`No account returned by ${wallet.name}.`);
          }
          return first.address;
        },
        disconnect:
          disconnectFeature && typeof disconnectFeature.disconnect === "function"
            ? () => disconnectFeature.disconnect()
            : undefined,
      });
    }

    return found;
  } catch {
    return [];
  }
}

export function truncateAddress(address: string): string {
  if (address.length <= 10) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}
