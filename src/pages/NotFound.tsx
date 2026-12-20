// Generated from the iclt10.in server-rendered markup. Edit freely: this is the page source now.

export const mainClass = "tat-not-found";
export const mainStyle = { minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 20px", textAlign: "center", background: "#011238", color: "#ffffff" } as const;
export const meta = { title: "Page Not Found | ICL T10", description: "The page you are looking for does not exist or has been moved. Explore the ICL T10 cricket league using the links below." };

export default function NotFoundPage() {
  return (
    <>
      <div className="tat-container" style={{ maxWidth: "680px" }}><p style={{ fontFamily: "var(--tat-font-heading, Anton, sans-serif)", fontSize: "clamp(72px, 15vw, 120px)", lineHeight: "1", color: "#ff5500", margin: "0 0 16px 0", letterSpacing: "2px" }}>404</p><h1 style={{ fontFamily: "var(--tat-font-heading, Anton, sans-serif)", fontSize: "clamp(28px, 5vw, 42px)", margin: "0 0 20px 0", textTransform: "uppercase", letterSpacing: "1px" }}>Page Not Found</h1><p style={{ fontSize: "16px", lineHeight: "1.6", color: "#A0AEC0", margin: "0 0 32px 0" }}>{"We could not find the page you were looking for. It may have been moved, renamed, or does not exist. Use the links below to explore ICL T10:"}</p><div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" }}><a className="tat-btn tat-btn--primary" href="/">Home (Season 1)</a><a className="tat-btn tat-btn--outline" href="/players">{"Players"}</a><a className="tat-btn tat-btn--outline" href="/franchise">Franchises</a><a className="tat-btn tat-btn--outline" href="/partnerships">Partnerships</a><a className="tat-btn tat-btn--outline" href="/about">About ICL T10</a></div></div>
    </>
  );
}
