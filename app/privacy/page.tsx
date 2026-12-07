"use client";

import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div>
      <div className="notice notice-warn">
        <strong>DRAFT — not approved.</strong> This privacy notice is a draft for review only.
        It has not been approved by the owner and is not the live privacy policy of any service.
      </div>
      <h1>Privacy (draft)</h1>
      <p className="muted">What this DEMO actually does with your data — nothing more.</p>

      <h2>What is collected</h2>
      <div className="card">
        <p>
          In DEMO mode, <strong>no wallet data is collected</strong>. No wallet address,
          balance, signature or seed phrase is sent to or stored by this site.
          There is <strong>no analytics in DEMO</strong> — no tracking of who visits
          or what they click.
        </p>
      </div>

      <h2>What is stored in your browser</h2>
      <div className="card">
        <p>
          Your watchlist, create-token drafts and settings are stored only in your
          own browser (localStorage), on your own device. They survive reload and
          restart because your browser keeps them — they are never sent to a server.
          You can clear them at any time from the Settings page.
        </p>
      </div>

      <h2>Uploads</h2>
      <div className="card">
        <p>
          Images uploaded in DEMO through the upload API are stored in the project’s
          local folder (<span className="mono">public/uploads</span>) on the machine
          running this preview. They are not published to any cloud storage or
          public hosting in DEMO.
        </p>
      </div>

      <h2>Contact</h2>
      <div className="card">
        <p>
          Contact: <strong>[to be configured]</strong> — no privacy contact is set
          up yet. The operator needs to add a real contact address before this
          notice can be published.
        </p>
      </div>

      <div className="notice">
        <strong>Before publication:</strong> this draft needs review and explicit
        approval from the owner, together with the configured contact above.
        Until then, this page stays marked as a draft.
      </div>
      <p><Link href="/">Back to Discover</Link></p>
    </div>
  );
}
