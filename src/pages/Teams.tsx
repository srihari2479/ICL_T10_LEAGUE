import { Link } from 'react-router-dom';
import { Crest, LeagueHead, SampleNote } from '../components/LeagueBits';
import { TEAMS } from '../data/league';

export const mainClass = 'lg-page';
export const meta = { title: 'Teams | ICL T10', description: 'The eight franchises of ICL T10 Season 1, from Hyderabad to Amaravati.' };

const lum = (h: string) => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };

export default function Teams() {
  return (
    <>
      <LeagueHead title="Teams" intro="Eight franchises. Two groups. One ₹1 crore prize pool." here="/teams" />
      <section className="lg-body">
        <div className="lg-wrap">
          <SampleNote>Team names and colours are provisional until franchise ownership is confirmed.</SampleNote>
          <div className="lg-teams">
            {TEAMS.map((t) => (
              <Link to="/franchise" className="lg-team" key={t.id} style={{ ['--c1' as string]: t.c1, ['--c2' as string]: t.c2, ['--ink' as string]: lum(t.c2) > 0.62 ? '#00123a' : '#fff' }}>
                <span className="lg-team__art"><Crest id={t.id} size={104} /></span>
                <h2>{t.name}</h2>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
