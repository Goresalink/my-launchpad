// Injected-wallet connection for TESTNET mode (Stage 2).
// Uses the browser's injected EIP-1193 provider (MetaMask, BitKeep, etc.)
// via viem. No WalletConnect project ID is configured yet, so WalletConnect
// stays unavailable with the reason shown. Never asks for a seed phrase or
// private key; never stores secrets. Read-only connection + network switch.

"use client";

import { useEffect, useState } from "react";
import { createWalletClient, custom, type Address } from "viem";
import { giwaSepoliaChain, GIWA_SEPOLIA_CHAIN_ID } from "@/lib/live";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on?: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
      isMetaMask?: boolean;
    };
  }
}

export interface WalletState {
  connected: boolean;
  address: Address | null;
  chainId: number | null;
  onGiwaSepolia: boolean;
  error: string | null;
}

const GIWA_CHAIN_HEX = `0x${GIWA_SEPOLIA_CHAIN_ID.toString(16)}`;

export function useInjectedWallet(): {
  wallet: WalletState;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchToGiwaSepolia: () => Promise<void>;
} {
  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    address: null,
    chainId: null,
    onGiwaSepolia: false,
    error: null,
  });

  async function refresh() {
    const eth = window.ethereum;
    if (!eth) return;
    try {
      const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
      const chainHex = (await eth.request({ method: "eth_chainId" })) as string;
      const chainId = Number.parseInt(chainHex, 16);
      setWallet({
        connected: accounts.length > 0,
        address: accounts.length > 0 ? (accounts[0] as Address) : null,
        chainId,
        onGiwaSepolia: chainId === GIWA_SEPOLIA_CHAIN_ID,
        error: null,
      });
    } catch (error) {
      setWallet((w) => ({ ...w, error: error instanceof Error ? error.message : String(error) }));
    }
  }

  useEffect(() => {
    refresh();
    const eth = window.ethereum;
    if (!eth?.on) return;
    const onAccounts = () => refresh();
    const onChain = () => refresh();
    eth.on("accountsChanged", onAccounts);
    eth.on("chainChanged", onChain);
    return () => {
      eth.removeListener?.("accountsChanged", onAccounts);
      eth.removeListener?.("chainChanged", onChain);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function connect() {
    const eth = window.ethereum;
    if (!eth) {
      setWallet((w) => ({
        ...w,
        error: "No injected wallet found in this browser. Open this page in a wallet browser (MetaMask, BitKeep, or another EIP-1193 wallet) or install one.",
      }));
      return;
    }
    try {
      const client = createWalletClient({ chain: giwaSepoliaChain, transport: custom(eth) });
      const [address] = await client.requestAddresses();
      const chainId = await client.getChainId();
      setWallet({
        connected: true,
        address,
        chainId,
        onGiwaSepolia: chainId === GIWA_SEPOLIA_CHAIN_ID,
        error: null,
      });
    } catch (error) {
      setWallet((w) => ({
        ...w,
        error: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function switchToGiwaSepolia() {
    const eth = window.ethereum;
    if (!eth) return;
    try {
      await eth.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: GIWA_CHAIN_HEX }],
      });
      await refresh();
    } catch (error) {
      const code = (error as { code?: number })?.code;
      if (code === 4902) {
        // Chain not added yet — add GIWA Sepolia, then switch.
        try {
          await eth.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: GIWA_CHAIN_HEX,
                chainName: "GIWA Sepolia",
                nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
                rpcUrls: ["https://sepolia-rpc.giwa.io"],
                blockExplorerUrls: ["https://sepolia-explorer.giwa.io"],
              },
            ],
          });
          await refresh();
        } catch (addError) {
          setWallet((w) => ({
            ...w,
            error: addError instanceof Error ? addError.message : String(addError),
          }));
        }
      } else {
        setWallet((w) => ({ ...w, error: error instanceof Error ? error.message : String(error) }));
      }
    }
  }

  function disconnect() {
    // Injected providers have no programmatic disconnect; clear local state.
    setWallet({ connected: false, address: null, chainId: null, onGiwaSepolia: false, error: null });
  }

  return { wallet, connect, disconnect, switchToGiwaSepolia };
}

export function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
