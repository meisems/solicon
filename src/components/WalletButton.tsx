import { useEffect, useRef, useState } from "react";
import {
  discoverSolanaWallets,
  truncateAddress,
  type DetectedSolanaWallet,
} from "../lib/wallet";

interface WalletButtonProps {
  address: string | null;
  walletName: string | null;
  onConnect: (address: string, name: string) => void;
  onDisconnect: () => void;
}

export function WalletButton({
  address,
  walletName,
  onConnect,
  onDisconnect,
}: WalletButtonProps) {
  const [open, setOpen] = useState(false);
  const [wallets, setWallets] = useState<DetectedSolanaWallet[]>([]);
  const [activeWallet, setActiveWallet] = useState<DetectedSolanaWallet | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setWallets(discoverSolanaWallets());
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function handleSelect(wallet: DetectedSolanaWallet) {
    setBusy(true);
    setError(null);
    try {
      const addr = await wallet.connect();
      setActiveWallet(wallet);
      onConnect(addr, wallet.name);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wallet connection cancelled.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDisconnect() {
    try {
      await activeWallet?.disconnect?.();
    } catch {
      /* ignore disconnect errors from extensions */
    }
    setActiveWallet(null);
    onDisconnect();
    setOpen(false);
  }

  return (
    <div className="wallet-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`wallet-btn ${address ? "is-connected" : ""}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="wallet-dot" aria-hidden="true" />
        {address ? truncateAddress(address) : "Wallet"}
      </button>

      {open && (
        <div className="wallet-popover" role="dialog" aria-label="Solana wallet connection">
          {address ? (
            <>
              <p className="wallet-popover-title">Connected · {walletName || "Solana"}</p>
              <p className="wallet-address-full">{address}</p>
              <p className="wallet-popover-note" style={{ marginBottom: "0.7rem" }}>
                Display-only connection in v1. Solicon never requests signatures or private keys.
              </p>
              <button type="button" className="btn-secondary btn-compact" onClick={handleDisconnect}>
                Disconnect
              </button>
            </>
          ) : (
            <>
              <p className="wallet-popover-title">Solana Wallet Standard</p>
              {wallets.length > 0 ? (
                <div className="wallet-list">
                  {wallets.map((w) => (
                    <button
                      key={w.name}
                      type="button"
                      className="wallet-option"
                      disabled={busy}
                      onClick={() => handleSelect(w)}
                    >
                      <span>{w.name}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="wallet-popover-note">
                  No Solana wallet extension detected in this browser. Install Phantom, Solflare, or
                  Backpack to connect — or continue browsing Dictionary, Encyclopedia, and Decoder
                  without a wallet.
                </p>
              )}
              {error && <p className="wallet-error">{error}</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
