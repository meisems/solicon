import { useEffect, useRef, useState } from "react";
import {
  discoverSolanaWallets,
  onWalletRegistered,
  truncateAddress,
  type DetectedSolanaWallet,
} from "../lib/wallet";

interface WalletButtonProps {
  address: string | null;
  walletName: string | null;
  onConnect: (address: string, name: string, wallet: DetectedSolanaWallet) => void;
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
    const refresh = () => setWallets(discoverSolanaWallets());
    refresh();
    const stopListening = onWalletRegistered(refresh);
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation(); // Close this, not the menu around it.
      setOpen(false);
      wrapRef.current?.querySelector("button")?.focus();
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey, true);
    return () => {
      stopListening();
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  async function handleSelect(wallet: DetectedSolanaWallet) {
    setBusy(true);
    setError(null);
    try {
      const addr = await wallet.connect();
      setActiveWallet(wallet);
      onConnect(addr, wallet.name, wallet);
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
        {address ? truncateAddress(address) : "Connect wallet"}
      </button>

      {open && (
        <div className="wallet-popover" role="dialog" aria-label="Solana wallet connection">
          {address ? (
            <>
              <p className="wallet-popover-title">Connected · {walletName || "Solana"}</p>
              <p className="wallet-address-full">{address}</p>
              <p className="wallet-popover-note" style={{ marginBottom: "0.7rem" }}>
                Connected locally. Solicon only asks for a signature if you approve a community submission as a $SOLICON holder.
              </p>
              <button type="button" className="btn-secondary btn-compact" onClick={handleDisconnect}>
                Disconnect
              </button>
            </>
          ) : (
            <>
              <p className="wallet-popover-title">Choose a Solana wallet</p>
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
                  No Solana wallet found in this browser. You do not need one: everything here works without it.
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
