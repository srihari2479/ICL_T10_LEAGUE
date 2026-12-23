import { Link } from 'react-router-dom';

// Generated from the iclt10.in server-rendered markup. Edit freely: this is the page source now.

export const mainClass = "UCX3CW_page";
export const meta = { title: "Cricket League Sponsorship Packages | ICL T10", description: "Compare ICL T10 sponsorship tiers, explore brand placements across Telangana and Andhra Pradesh, and request the Season 1 sponsorship deck." };


const TIER_ROWS = ['League naming rights','Broadcast and big screen','LED and boundary boards','Jersey placement','Match-day activations','Digital and social content','Category exclusivity'];
// 2 = included, 1 = available as add-on, 0 = not part of the tier
const TIERS = [
  { name: 'Title Partner', line: 'Your name on the league', feat: true, v: [2,2,2,2,2,2,2] },
  { name: 'Powered By', line: 'Presenting the season', v: [0,2,2,2,2,2,1] },
  { name: 'Associate Partner', line: 'Seen all around the ground', v: [0,1,2,1,2,2,0] },
  { name: 'Official Category Partner', line: 'Own one product category', v: [0,1,1,0,1,2,2] },
];
const WAYS = [
  { icon: 'bi-trophy-fill', h: 'Sponsorship', p: 'League tiers from title to category partner.', to: '/sponsorship' },
  { icon: 'bi-shield-fill', h: 'Team Sponsorship', p: 'Back one of eight regional franchises.', to: '/team-sponsorship' },
  { icon: 'bi-camera-video-fill', h: 'Creator Campaigns', p: 'Content and campaigns with player creators.', to: '/creator-campaigns' },
  { icon: 'bi-broadcast', h: 'Media Partners', p: 'Broadcast, streaming and coverage rights.', to: '/media-partners' },
  { icon: 'bi-geo-alt-fill', h: 'Venue Partners', p: 'Hyderabad and Amaravati host grounds.', to: '/venues' },
];
const REACH = [
  { icon: 'bi-people-fill', h: 'Players, Creators and Their Families', p: 'Every district belongs to one of eight franchise hubs. Months before the first match, players and creators in Kadapa and Nizamabad discuss the league, compare teams and debate who will lift the trophy. Each registrant brings a family.' },
  { icon: 'bi-trophy-fill', h: 'Stadium Crowds Across Both States', p: 'Matches are planned under floodlights in Hyderabad, Amaravati, Warangal, Tirupati and Visakhapatnam. This is where fans meet your brand in person, on the boundary and on the big screen.' },
  { icon: 'bi-phone-fill', h: 'Creators and Telugu-Speaking Fans', p: 'Clips travel, and here the players are the creators. Highlights, reels and player stories reach their followers directly, making this a strong sponsorship opportunity for brands targeting the Telugu market.' },
];
const DEAL = [
  { h: 'A first call', p: 'We ask about your audience, your launch calendar and the regions that matter most to your sales team.' },
  { h: 'A proposal', p: 'You receive a package built from the placements that fit, with a price and the list of matches it covers.' },
  { h: 'A contract', p: 'Inclusions, dates and deliverables go in writing. Your artwork goes into production for the 25 February 2027 season opener.' },
];

export default function PartnershipsPage() {
  return (
    <>
      <section className="UCX3CW_hero pw-herosec" aria-labelledby="sponsorshipTitle"><div className="tat-container pw-hero"><div className="pw-hero__copy"><h1 id="sponsorshipTitle">Cricket League{' '}<br />Sponsorship Packages</h1><p>Four core tiers, one league, two states. Here is what each cricket sponsorship package includes, where your brand is seen and how a deal gets signed, so you can walk into the first call knowing exactly what to ask for.</p><ul className="sp-stats" aria-label="Season 1 at a glance"><li><strong>4</strong><span>core partner tiers</span></li><li><strong>8</strong><span>regional franchises</span></li><li><strong>2</strong><span>states, one league</span></li><li><strong>25 Feb</strong><span>season opener, 2027</span></li></ul><div className="UCX3CW_actions"><a className="tat-btn tat-btn--primary" href="#sponsor-form" data-form="sponsor">Request the Sponsorship Deck</a><a className="UCX3CW_outlineButton" href="#compare-tiers">Compare the Tiers</a></div></div>
          <p className="pw-hero__label">Choose how you want to partner</p>
        </div></section>
      <section className="pw-ways" aria-label="Ways to partner with ICL T10">
        <div className="tat-container">
          <ul className="pw-ways__grid">
            {WAYS.map((w) => (
              <li key={w.h}>
                <Link className="pw-card" to={w.to}>
                  <span className="pw-card__icon"><i className={'bi ' + w.icon} aria-hidden="true"></i></span>
                  <span className="pw-card__text"><strong>{w.h}</strong><small>{w.p}</small></span>
                  <span className="pw-card__go"><i className="bi bi-arrow-right" aria-hidden="true"></i></span>
                </Link>
              </li>
            ))}
            <li>
              <a className="pw-card pw-card--cta" href="#sponsor-form" data-form="sponsor">
                <span className="pw-card__icon"><i className="bi bi-chat-dots-fill" aria-hidden="true"></i></span>
                <span className="pw-card__text"><strong>Partner Enquiry</strong><small>Not sure where you fit? Tell us your goals.</small></span>
                <span className="pw-card__go"><i className="bi bi-arrow-right" aria-hidden="true"></i></span>
              </a>
            </li>
          </ul>
        </div>
      </section><section className="UCX3CW_compare sp-tiers" id="compare-tiers" aria-labelledby="compareTitle">
        <div className="tat-container">
          <h2 id="compareTitle">Compare the Four Sponsorship Tiers</h2>
          
          <div className="sp-tier-grid">
            {TIERS.map((t, ti) => {
              const n = t.v.filter((x) => x === 2).length;
              return (
                <article key={t.name} className={'sp-tier' + (t.feat ? ' is-feat' : '')} style={{ ['--i' as any]: ti }}>
                  {t.feat && <span className="sp-tier__flag">Widest visibility</span>}
                  <h3>{t.name}</h3>
                  <p className="sp-tier__line">{t.line}</p>
                  <div className="sp-tier__meter" aria-label={n + ' of 7 placements included'}>
                    <strong>{n}</strong><span>of 7 placements included</span>
                    <i style={{ ['--w' as any]: (n / 7 * 100) + '%' }}></i>
                  </div>
                  <ul>
                    {TIER_ROWS.map((r, ri) => (
                      <li key={r} className={'v' + t.v[ri]}>
                        <i className={'bi ' + (t.v[ri] === 2 ? 'bi-check-lg' : t.v[ri] === 1 ? 'bi-plus-lg' : 'bi-dash-lg')} aria-hidden="true"></i>
                        <span>{r}</span>
                        <em>{t.v[ri] === 2 ? 'Included' : t.v[ri] === 1 ? 'Add-on' : 'Not in tier'}</em>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
          <div className="sp-tier-foot">
            <p>Final inclusions are written into your contract.</p>
            <a className="tat-btn tat-btn--primary" href="#sponsor-form" data-form="sponsor">Request the Sponsorship Deck</a>
          </div>
        </div>
      </section><section className="UCX3CW_audience sp-reach" aria-labelledby="audienceTitle">
        <div className="tat-container">
          <h2 id="audienceTitle">Who Your Cricket Sponsorship Reaches</h2>
          <p className="UCX3CW_intro">Cricket league sponsorship with ICL T10 reaches people in widening circles across Telangana and Andhra Pradesh. It starts close to the ground.</p>
          <div className="sp-reach__grid">
            {REACH.map((r, k) => (
              <article key={r.h} style={{ ['--i' as any]: k }}>
                <span className="sp-reach__ring"><i className={'bi ' + r.icon} aria-hidden="true"></i></span>
                <h3>{r.h}</h3>
                <p>{r.p}</p>
              </article>
            ))}
          </div>
        </div>
      </section><section className="UCX3CW_process sp-deal" aria-labelledby="processTitle">
        <div className="tat-container">
          <h2 id="processTitle">How a Sponsorship Deal Comes Together</h2>
          <p className="UCX3CW_intro">Most conversations run in three steps. Brands that sign before the January 2027 player auction get the longest run of visibility, because auction coverage starts weeks before the first ball is bowled.</p>
          <ol className="sp-deal__list">
            {DEAL.map((d, k) => (
              <li key={d.h} style={{ ['--i' as any]: k }}><span className="sp-deal__n">{k + 1}</span><h3>{d.h}</h3><p>{d.p}</p></li>
            ))}
          </ol>
        </div>
      </section><section className="faq partner-faq" id="faq" aria-labelledby="sponsorshipFaqTitle"><div className="tat-container faq__grid"><div className="faq__intro"><div className="faq__help"><span className="faq__help-icon" aria-hidden="true"><i className="bi bi-chat-dots-fill"></i></span><h2 className="faq__title" id="sponsorshipFaqTitle"><span className="partner-faq__title-line">Sponsorship Package</span>{" "}<span className="partner-faq__title-line">FAQs</span></h2><p className="faq__contact">Didn’t find your answer? The ICL T10 team is an email away.</p><a className="faq__mail" href="mailto:operations@iclt10cricket.com"><i className="bi bi-envelope-fill" aria-hidden="true"></i><span>operations@iclt10cricket.com</span></a></div></div><div className="faq-list" data-faq="true"><div className="faq-item is-open"><h3 className="faq-item__heading"><button className="faq-item__question" type="button" id="spQ1" aria-expanded="true" aria-controls="spA1"><span>What Do the Sponsorship Tiers Include?</span>{" "}<span className="faq-item__icon" aria-hidden="true"></span></button></h3><div className="faq-item__panel" id="spA1" role="region" aria-labelledby="spQ1"><div className="faq-item__panel-inner"><p className="faq-item__answer">The Title Partner gets naming rights and the widest set of placements. Each tier below it gets a smaller set, shaped around your goals. The tier cards on this page show a typical mix.</p></div></div></div><div className="faq-item"><h3 className="faq-item__heading"><button className="faq-item__question" type="button" id="spQ2" aria-expanded="false" aria-controls="spA2"><span>Where Will My Brand Be Seen?</span>{" "}<span className="faq-item__icon" aria-hidden="true"></span></button></h3><div className="faq-item__panel" id="spA2" role="region" aria-labelledby="spQ2"><div className="faq-item__panel-inner"><p className="faq-item__answer">Placements can include broadcast and big screens, LED and boundary boards, jerseys, match-day activations, and digital and social content. The final mix is agreed in your contract.</p></div></div></div><div className="faq-item"><h3 className="faq-item__heading"><button className="faq-item__question" type="button" id="spQ3" aria-expanded="false" aria-controls="spA3"><span>What Is Title Sponsorship in a Cricket League?</span>{" "}<span className="faq-item__icon" aria-hidden="true"></span></button></h3><div className="faq-item__panel" id="spA3" role="region" aria-labelledby="spQ3"><div className="faq-item__panel-inner"><p className="faq-item__answer">Title sponsorship connects your brand with the league name and its leading sponsorship placements. Naming rights, exclusivity and other deliverables are set out in the signed agreement.</p></div></div></div><div className="faq-item"><h3 className="faq-item__heading"><button className="faq-item__question" type="button" id="spQ4" aria-expanded="false" aria-controls="spA4"><span>Can Sponsors Activate at District Trials?</span>{" "}<span className="faq-item__icon" aria-hidden="true"></span></button></h3><div className="faq-item__panel" id="spA4" role="region" aria-labelledby="spQ4"><div className="faq-item__panel-inner"><p className="faq-item__answer">District trial activations can be discussed as part of your package. The team will confirm the locations, permissions and available inventory in the proposal.</p></div></div></div><div className="faq-item"><h3 className="faq-item__heading"><button className="faq-item__question" type="button" id="spQ5" aria-expanded="false" aria-controls="spA5"><span>Can I Combine League and Team Sponsorship?</span>{" "}<span className="faq-item__icon" aria-hidden="true"></span></button></h3><div className="faq-item__panel" id="spA5" role="region" aria-labelledby="spQ5"><div className="faq-item__panel-inner"><p className="faq-item__answer">Yes. Discuss your preferred regions and audience with the partnerships team so they can propose a combination of league and team inventory, subject to availability.</p></div></div></div><div className="faq-item"><h3 className="faq-item__heading"><button className="faq-item__question" type="button" id="spQ6" aria-expanded="false" aria-controls="spA6"><span>Do You Provide a Report After the Season?</span>{" "}<span className="faq-item__icon" aria-hidden="true"></span></button></h3><div className="faq-item__panel" id="spA6" role="region" aria-labelledby="spQ6"><div className="faq-item__panel-inner"><p className="faq-item__answer">Reporting scope and delivery dates are agreed in the contract. Ask the team to include the placement and activation reporting your brand needs in the proposal.</p></div></div></div></div></div></section><section className="footer-cta footer-cta--split" id="sponsor-form" aria-labelledby="deckTitle"><div className="tat-container"><div className="cta-card"><div className="cta-card__main"><h2 className="footer-cta__title" id="deckTitle">Get the Sponsorship Deck</h2><p className="footer-cta__text">Tell us your category and a rough budget. The ICL T10 partnerships team sends the full deck and a draft package within two working days.</p><div className="footer-cta__actions"><a className="tat-btn tat-btn--primary" href="#sponsor-form" data-form="sponsor">Request the Sponsorship Deck</a>{" "}<a className="tat-btn tat-btn--navy" href="mailto:operations@iclt10cricket.com">Email us</a></div></div><ul className="cta-card__list" aria-label="ICL T10 contact details"><li><a className="cta-tile" href="mailto:operations@iclt10cricket.com"><i className="bi bi-envelope-fill" aria-hidden="true"></i><span><small>Email</small><strong>operations@iclt10cricket.com</strong></span></a></li><li><span className="cta-tile"><i className="bi bi-clock-fill" aria-hidden="true"></i><span><small>Reply time</small><strong>Within two working days</strong></span></span></li><li><a className="cta-tile" href="https://iclt10.in" target="_blank" rel="noopener noreferrer"><i className="bi bi-globe2" aria-hidden="true"></i><span><small>Website</small><strong>iclt10.in</strong></span></a></li></ul></div></div></section>
    </>
  );
}
