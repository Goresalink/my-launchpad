"use client";

import Link from "next/link";

export default function GetStartedPage() {
  return (
    <div>
      <h1>
        Get started <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">A plain-language guide. Nothing on this page connects a wallet or moves funds.</p>

      <h2>What is a launchpad?</h2>
      <div className="card">
        <p>
          A launchpad is a place where anyone can create a new token and let other
          people buy it while it is still early. The token starts on a price curve:
          as more people buy, the price rises along a fixed curve, and the money
          paid in is collected as a reserve.
        </p>
        <p>
          When the reserve reaches the token’s graduation target — for new launches
          here, the recommended target is 6.5 WETH of net quote reserve — the token
          “graduates”. Graduation moves the collected reserve into a real liquidity
          pool, so the token can then be traded like any other token in that pool.
        </p>
        <p>
          After graduation, the people who provided liquidity earn trading fees from
          the pool, and the token’s creator may receive a share of the fees, as set
          out on the token’s page. None of this is an investment promise: testnet
          tokens in this DEMO have no real value.
        </p>
      </div>

      <h2>Steps to connect a wallet (in live testnet mode)</h2>
      <div className="card">
        <ol>
          <li>Install a wallet app or browser extension that supports GIWA Sepolia.</li>
          <li>Open this site, choose “Connect wallet”, and pick your wallet.</li>
          <li>Approve the connection in your wallet. The site never asks for your seed phrase or private key — never share those with anyone.</li>
          <li>Switch your wallet to the GIWA Sepolia network (chain ID 91342) if it asks.</li>
          <li>Once connected, you can try the trade panel. In this DEMO preview, no wallet is connected and every action is a local simulation.</li>
        </ol>
      </div>

      <h2>Network</h2>
      <div className="card">
        <dl className="kv">
          <dt>Network</dt><dd>GIWA Sepolia</dd>
          <dt>Chain ID</dt><dd className="mono">91342</dd>
          <dt>Mode</dt><dd>Testnet — test tokens only, no real value</dd>
        </dl>
      </div>

      <h2>Gas vs the quote asset (WETH)</h2>
      <div className="card">
        <p>
          Two different things are paid for in a trade. <strong>Gas</strong> is the small
          fee paid to the network to run a transaction; it is paid in the network’s
          native gas token. <strong>WETH</strong> is the quote asset: it is the token
          you pay with when you buy a launchpad token, and the token you receive
          when you sell. The price of a launchpad token is quoted in WETH, while
          gas is a separate, usually much smaller, network cost.
        </p>
      </div>

      <h2>Funding help</h2>
      <div className="card">
        <p>
          <strong>Faucet: setup required in DEMO.</strong> A testnet faucet gives out
          free test tokens for trying things out, but no faucet link is configured
          for this DEMO preview, so none is shown here. The operator needs to
          configure a faucet link before this section can point anywhere. No faucet
          URL is invented here.
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Try the DEMO first</h2>
        <p>
          Before connecting anything, explore the sample data. The scenario selector
          on the Discover page lets you preview the site as a visitor, a token
          holder, a creator, a fee recipient or an operator — it only changes what
          the DEMO shows you, never anything on-chain.
        </p>
        <Link className="btn btn-primary" href="/">Try the DEMO first — Discover</Link>
      </div>
      <p><Link href="/">Back to Discover</Link></p>
    </div>
  );
}
