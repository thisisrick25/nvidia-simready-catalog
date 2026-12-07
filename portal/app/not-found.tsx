import Link from "next/link";

export default function NotFound() {
  return (
    <main className="spread" style={{ minHeight: "70vh", display: "grid", placeItems: "center" }}>
      <div className="spread-container" style={{ textAlign: "center" }}>
        <p className="kicker">404 — Page Not Found</p>
        <h1 className="headline-h2" style={{ marginTop: "var(--s-2)" }}>
          Record outside catalog index.
        </h1>
        <p className="lede" style={{ margin: "var(--s-4) auto 0" }}>
          The requested page does not exist in the SimReady Catalog Explorer.
        </p>
        <div style={{ marginTop: "var(--s-6)" }}>
          <Link href="/" className="seg-btn" aria-pressed="true" style={{ display: "inline-flex", textDecoration: "none" }}>
            ← Return to Overview
          </Link>
        </div>
      </div>
    </main>
  );
}