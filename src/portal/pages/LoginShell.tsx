import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export default function LoginShell({ headline, blurb, children, facts = true }: { headline: string; blurb: string; children: ReactNode; facts?: boolean }) {
  return (
    <div className="pt-login">
      <aside className="pt-login__art">
        <Link to="/" aria-label="ICL T10 home"><img src="/images/logo/icl-logo.webp" alt="ICL T10" width="150" height="84" /></Link>
        <div><h1>{headline}</h1><p>{blurb}</p></div>
        {facts ? (
          <div className="pt-login__facts">
            <span><b>25 Feb - 7 Mar 2027</b>Season 1</span>
            <span><b>8 franchises</b>Telangana and Andhra Pradesh</span>
            <span><b>₹1 crore</b>Prize pool</span>
          </div>
        ) : <span />}
      </aside>
      <main className="pt-login__panel" id="main"><div className="pt-login__box">{children}</div></main>
    </div>
  );
}
