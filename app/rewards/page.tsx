"use client";

import Link from "next/link";
import { getScenario } from "@/lib/store";
import { useEffect, useState } from "react";
import type { Scenario } from "@/lib/types";

export default function RewardsPage() {
  const [scenario, setScenario] = useState<Scenario>("visitor");
  useEffect(() => {
    setScenario(getScenario());
    const on = () => setScenario(getScenario());
    window.addEventListener("ml-scenario", on);
    return () => window.removeEventListener("ml-scenario", on);
  }, []);

  return (
    <div>
      <h1>
        Points and rewards <span className="mode-chip">DEMO</span>
      </h1>

      <div className="empty card">
        <p><strong>No rewards program is configured.</strong></p>
        <p className="small">
          There is no points program, airdrop or rewards scheme running in this DEMO.
          No points, balances, APR or rewards are shown, because none exist to show.
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Your points (DEMO scenario: {scenario})</h2>
        <p><span className="stat-value">0</span> <span className="muted">points</span></p>
        <p className="small muted">
          0 is the honest figure: with no program configured, the DEMO scenario
          holder has earned no points. This is not a balance waiting to be claimed.
        </p>
      </div>

      <h2>What a program would need</h2>
      <div className="card">
        <p>Before any points or rewards could be shown, the operator would need to define, in writing:</p>
        <ul>
          <li>Operator-defined rules — what earns points and what does not.</li>
          <li>Eligibility — who can take part and who cannot.</li>
          <li>Calculation window — the dates over which activity counts.</li>
          <li>How points convert (or do not convert) into any reward, and when.</li>
        </ul>
        <p className="small muted">Until those are defined and published, this page stays at 0 and makes no promises.</p>
      </div>

      <p>
        <Link className="btn" href="/operator?tab=overview">Operator rewards setup</Link>{" "}
        <Link href="/">Back to Discover</Link>
      </p>
    </div>
  );
}
