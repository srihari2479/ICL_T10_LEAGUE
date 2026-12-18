import { Info } from 'lucide-react';
import { Roadmap } from '../ui/Roadmap';
import { LEAGUE_TIERS, TEAM_PLACEMENTS, SPONSOR_PACKAGES, SPONSOR_ROADMAP, TARGET_NOTE, SPONSOR_FORMATS, BRAND_SECTORS, CAMPAIGN_WORKFLOW, MEASUREMENT_RULES, BRAND_SAFETY } from '../../data/leagueContent';
import React, { useState } from 'react';
import { PageHero } from '../ui/Section';
import { useApp } from '../../context/AppContext';
import { usePartners } from '../../hooks/useLeagueData';
import { engagementApi, toUserMessage } from '../../api';
import { Award, Handshake, ExternalLink, Download, CheckCircle2, X, Send } from 'lucide-react';

export const SponsorsView: React.FC = () => {
  const { theme, showToast } = useApp();
  const { items: partners } = usePartners();
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedTier, setSelectedTier] = useState('Official Franchise Co-Sponsor');
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [formError, setFormError] = useState('');

  const INTEREST_BY_TIER: Record<string, 'package' | 'custom' | 'league_partner' | 'media' | 'other'> = {
    'Official Franchise Co-Sponsor': 'custom',
    'Perimeter LED & Match Day Branding': 'package',
    'Digital Media & Broadcast Segment Sponsor': 'media',
    'Official Beverage / Refreshment Partner': 'other',
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!consent) {
      setFormError('Please agree to be contacted so we can respond to your enquiry.');
      return;
    }
    setInquirySubmitted(true);
    try {
      await engagementApi.enquiry({
        name: contactName.trim(),
        company: companyName.trim(),
        email: email.trim(),
        interest: INTEREST_BY_TIER[selectedTier] ?? 'other',
        message: `[${selectedTier}] ${enquiryMessage.trim()}`,
        consentToContact: true,
      });
      showToast('success', 'Enquiry Received', 'Our commercial relations team will contact you within 24 hours.');
      setInquiryModalOpen(false);
      setCompanyName('');
      setContactName('');
      setEmail('');
      setEnquiryMessage('');
      setConsent(false);
    } catch (err) {
      setFormError(toUserMessage(err));
    } finally {
      setInquirySubmitted(false);
    }
  };

  return (
    <div className="w-full pt-0 pb-10 sm:pb-14 px-4 sm:px-8 lg:px-12 xl:px-16 space-y-10">
      
      <PageHero title="OFFICIAL PARTNERS &amp; SPONSORS" description="Powering Telugu sporting infrastructure, player development funds, and regional broadcast excellence." watermark="PARTNERS" image="/assets/media_season1_launch.jpg" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">

        <button
          onClick={() => setInquiryModalOpen(true)}
          className="self-start md:self-auto py-2.5 sm:py-3 px-5 rounded-none bg-accent hover:brightness-110 text-white font-bold text-xs sm:text-sm tracking-wider uppercase flex items-center gap-2 btn-tactile"
        >
          <Handshake className="w-4 h-4 text-white" />
          <span>Sponsorship &amp; Branding Inquiries</span>
        </button>
      </div>

      {/* Title Sponsor Showcase Card */}
      {partners.filter((p) => p.tier === 'Title Partner').map((titlePartner) => (
        <div 
          key={titlePartner.id}
          className="glass-card p-5 xs:p-8 sm:p-10 border-2 border-accent/40 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl bg-[radial-gradient(ellipse_at_top_right,rgba(255,85,0,0.14),transparent_60%)]"
        >
          <div className="space-y-3 text-center md:text-left">
            <span className="px-4 py-1.5 rounded-none bg-accent/15 border border-accent/30 text-accent-ink font-bebas text-base uppercase tracking-widest inline-block font-bold">
              {titlePartner.tier}
            </span>
            <h2 className="font-bebas text-3xl sm:text-4xl lg:text-5xl leading-[1.05] tracking-wide text-[var(--kreeda-text-primary)]">
              {titlePartner.name}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] max-w-xl font-medium">
              {titlePartner.tagline}
            </p>
          </div>

          <div className="flex flex-col items-center gap-4 max-w-full min-w-0">
            {titlePartner.logoDarkUrl ? (
              <img 
                src={theme === 'dark' ? titlePartner.logoDarkUrl : (titlePartner.logoUrl || titlePartner.logoDarkUrl)} 
                alt={titlePartner.name} 
                className="h-16 sm:h-20 w-auto max-w-full sm:max-w-[300px] object-contain drop-shadow-md" 
              />
            ) : (
              <span className="text-4xl sm:text-5xl">{titlePartner.logo}</span>
            )}
            <a
              href={titlePartner.website}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-5 rounded-none bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-sm text-[var(--kreeda-text-primary)] font-bold flex items-center gap-2 border border-black/10 dark:border-white/10 transition btn-tactile"
            >
              <span>Visit Corporate Portal</span>
              <ExternalLink className="w-4 h-4 text-accent-ink" />
            </a>
          </div>
        </div>
      ))}

      {/* Grid of Other Official Tier Partners */}
      <div className="space-y-5">
        <div className="text-2xl font-bebas text-[var(--kreeda-text-primary)] tracking-wider uppercase">
          BROADCAST, TECHNOLOGY &amp; HEALTHCARE NETWORK
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {partners.filter((p) => p.tier !== 'Title Partner').map((partner) => {
            return (
              <div
                key={partner.id}
                className="glass-card-interactive p-4 xs:p-6 flex flex-col justify-between space-y-4 border-2 border-black/10 dark:border-white/10 border-t-4 border-t-accent transition-all duration-200 shadow-md hover:shadow-orange-glow"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                    {partner.logoDarkUrl ? (
                      <div className="h-16 flex items-center min-w-0 max-w-full">
                        <img 
                          src={theme === 'dark' ? partner.logoDarkUrl : (partner.logoUrl || partner.logoDarkUrl)} 
                          alt={partner.name} 
                          className="h-12 max-h-12 max-w-full w-auto object-contain drop-shadow-sm" 
                        />
                      </div>
                    ) : (
                      <span className="text-2xl sm:text-3xl">{partner.logo}</span>
                    )}

                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-none max-w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-accent-ink">
                      {partner.tier}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bebas text-lg sm:text-xl text-[var(--kreeda-text-primary)]">
                      {partner.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] mt-1 leading-relaxed">
                      {partner.tagline}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between">
                  <a
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm font-bold text-accent-ink hover:text-accent-ink flex items-center gap-1.5 transition font-bebas uppercase tracking-wider py-2"
                  >
                    <span>Official Website</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sponsorship Tiers */}
      <section className="space-y-5" aria-labelledby="sponsor-tiers-heading">
        <div className="keep-dark relative overflow-hidden border border-black/10 dark:border-white/10 bg-[#0A0F1D]">
          <img
            src="/assets/icl/banners/league-sponsorship-bg.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-60"
          />
          <div className="relative grid grid-cols-1 lg:grid-cols-2 items-center gap-6 p-5 sm:p-8">
            <div className="space-y-3 text-white">
              <div className="text-xs font-bold uppercase tracking-widest text-accent-ink">Season 1 Sponsorship</div>
              <h2 id="sponsor-tiers-heading" className="font-bebas text-3xl sm:text-5xl tracking-wide leading-none">
                EVERY TIER. ONE <span className="text-accent-ink">LEAGUE</span> STAGE.
              </h2>
              <p className="text-sm text-slate-200 max-w-lg leading-relaxed">
                From title rights to venue partnerships, every tier places your brand on jerseys, stadium boards and broadcast graphics across Andhra Pradesh and Telangana.
              </p>
            </div>
            <div className="hidden lg:flex justify-end">
              <img src="/assets/icl/branding/icl-t10-logo-color-dark.webp" alt="ICL T10" className="h-28 w-auto object-contain" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['Title Sponsor', 'Naming rights, chest jersey placement and the lead position on every broadcast graphic.'],
            ['Powered By & Presenting', 'Presenting rights on key properties plus stadium LED and sightscreen inventory.'],
            ['Associate Sponsor', 'Sleeve and back-of-shirt branding with matchday activation rights.'],
            ['Category & Media Partners', 'Exclusive category presence and co-branded content across league channels.'],
          ].map(([t, d], i) => (
            <div key={t} className="border border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)] p-4 border-t-4 border-t-accent">
              <div className="font-bebas text-3xl text-accent-ink leading-none">0{i + 1}</div>
              <div className="font-bebas text-xl tracking-wide text-[var(--kreeda-text-primary)] mt-1">{t}</div>
              <p className="text-xs text-[var(--kreeda-text-secondary)] leading-relaxed mt-1">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages, brand roadmap and targets (source: ICL T10 business plan) */}
      <section className="space-y-5" aria-labelledby="sponsor-packages-heading">
        <h2 id="sponsor-packages-heading" className="font-bebas text-3xl sm:text-4xl tracking-wide text-[var(--kreeda-text-primary)]">League tiers and team placements</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="panel p-5 sm:p-6 space-y-3">
            <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">League-wide tiers</h3>
            <p className="text-sm text-[var(--kreeda-text-secondary)]">Controlled centrally by ICL T10.</p>
            <ul className="flex flex-wrap gap-2">
              {LEAGUE_TIERS.map((t) => <li key={t} className="px-3 py-1.5 border border-[var(--kreeda-border-subtle)] text-sm font-semibold text-[var(--kreeda-text-primary)]">{t}</li>)}
            </ul>
          </div>
          <div className="panel p-5 sm:p-6 space-y-3">
            <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">Team sponsorship placements</h3>
            <p className="text-sm text-[var(--kreeda-text-secondary)]">Sold per franchise, with the revenue splits shown on the Franchise page.</p>
            <ul className="space-y-1.5 text-sm text-[var(--kreeda-text-secondary)]">
              {TEAM_PLACEMENTS.map((t) => <li key={t} className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 bg-accent flex-shrink-0" />{t}</li>)}
            </ul>
          </div>
        </div>

        <h2 className="font-bebas text-3xl sm:text-4xl tracking-wide text-[var(--kreeda-text-primary)] pt-4">Packages</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {SPONSOR_PACKAGES.map((p) => (
            <div key={p.title} className="panel p-5 space-y-1.5 border-t-4 border-t-accent">
              <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">{p.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{p.text}</p>
            </div>
          ))}
        </div>

        <h2 className="font-bebas text-3xl sm:text-4xl tracking-wide text-[var(--kreeda-text-primary)] pt-4">Campaign and sponsorship formats</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SPONSOR_FORMATS.map((f) => (
            <div key={f.title} className="panel p-5 space-y-1.5 border-t-4 border-t-accent">
              <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">{f.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{f.text}</p>
            </div>
          ))}
        </div>
        <ul className="flex flex-wrap gap-2">
          {BRAND_SECTORS.map((b) => <li key={b} className="px-3 py-1.5 border border-[var(--kreeda-border-subtle)] text-sm font-semibold text-[var(--kreeda-text-primary)]">{b}</li>)}
        </ul>

        <h2 className="font-bebas text-3xl sm:text-4xl tracking-wide text-[var(--kreeda-text-primary)] pt-4">How a campaign runs</h2>
        <Roadmap steps={CAMPAIGN_WORKFLOW} columns={3} />

        <h2 className="font-bebas text-3xl sm:text-4xl tracking-wide text-[var(--kreeda-text-primary)] pt-4">Measurement and brand safety</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MEASUREMENT_RULES.map((m) => <li key={m} className="panel p-5 flex items-start gap-3 text-sm text-[var(--kreeda-text-secondary)]"><span className="mt-1.5 w-2 h-2 bg-accent flex-shrink-0" />{m}</li>)}
        </ul>
        <div className="panel p-5 border-l-4 border-l-accent"><p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{BRAND_SAFETY}</p></div>

        <h2 className="font-bebas text-3xl sm:text-4xl tracking-wide text-[var(--kreeda-text-primary)] pt-4">Your participation roadmap</h2>
        <Roadmap steps={SPONSOR_ROADMAP} columns={3} />

        <div className="panel p-5 flex gap-3 items-start border-l-4 border-l-accent">
          <Info className="w-5 h-5 text-accent-ink flex-shrink-0 mt-0.5" />
          <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{TARGET_NOTE}</p>
        </div>
      </section>

      {/* Inventory showcase: three equal tiles, each asset centred on its own dark stage */}
      <div className="space-y-5">
        <h2 className="font-bebas text-3xl sm:text-4xl tracking-wide text-[var(--kreeda-text-primary)]">Stadium inventory and jersey placements</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { img: '/assets/icl/banners/stadium-floating.webp', title: 'Stadium and perimeter LED', text: 'Digital sightscreens, dugout boards and fan hospitality tents.', pad: 'p-6' },
            { img: '/assets/icl/team_sponsorship/hyderabad.webp', title: 'Chest and sleeve jersey rights', text: 'Primary apparel branding across all eight franchise kits.', pad: 'p-8' },
            { img: '/assets/player_trials_3d.webp', title: 'Official apparel and gear', text: 'Co-branded training tops, caps, bats, pads and matchday equipment.', pad: 'p-8' },
          ].map((c) => (
            <article key={c.title} className="group border border-[var(--kreeda-border)] overflow-hidden bg-[var(--kreeda-surface)] hover:border-accent transition-colors">
              <div className="arena grid-fx h-60 flex items-center justify-center">
                <img src={c.img} alt={c.title} loading="lazy" className={`h-full w-full object-contain ${c.pad} group-hover:scale-105 transition-transform duration-500`} />
              </div>
              <div className="p-5">
                <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">{c.title}</h3>
                <p className="mt-1 text-sm text-[var(--kreeda-text-secondary)] leading-relaxed">{c.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Download Commercial Deck Strip */}
      <div className="p-7 rounded-none bg-[var(--kreeda-surface)] border-2 border-black/10 dark:border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm dark:shadow-tactile">
        <div className="space-y-1.5 text-center md:text-left">
          <div className="text-2xl font-bebas text-[var(--kreeda-text-primary)] tracking-wide uppercase">
            ICL T10 SEASON 1 COMMERCIAL PROSPECTUS
          </div>
          <p className="text-sm text-[var(--kreeda-text-secondary)] max-w-2xl">
            Learn about on-ground LED perimeter boards, jersey branding, broadcast graphics, and stadium fan activations.
          </p>
        </div>

        <button
          onClick={() => alert('Official Commercial Prospectus PDF download started.')}
          className="py-3 px-6 rounded-none bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-[var(--kreeda-text-primary)] font-bold text-sm flex items-center gap-2.5 border border-black/10 dark:border-white/15 transition flex-shrink-0 btn-tactile"
        >
          <Download className="w-4 h-4 text-accent-ink" />
          <span>Download Partnership Deck (PDF)</span>
        </button>
      </div>

      {/* Sponsorship Inquiry Modal */}
      {inquiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="arena adaptive grid-fx modal-shell max-w-xl w-full p-6 sm:p-8 relative space-y-5">
            
            <button
              onClick={() => setInquiryModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-none text-[var(--kreeda-text-muted)] hover:text-[var(--kreeda-text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition btn-tactile"
            >
              <X className="w-6 h-6 text-accent-ink" />
            </button>

            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-accent-ink">
                Corporate Commercial Relations
              </span>
              <h2 className="font-bebas text-3xl sm:text-4xl lg:text-5xl leading-[1.05] tracking-wide text-[var(--kreeda-text-primary)]">
                PARTNER WITH ICL T10
              </h2>
              <p className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)]">
                Submit your commercial interest to collaborate with the league or regional franchises.
              </p>
            </div>

            <form onSubmit={handleInquirySubmit} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-[var(--kreeda-text-secondary)] mb-1.5 uppercase">
                  Company / Brand Name *
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Apex Infrastructures Ltd"
                  className="w-full px-4 py-3 rounded-none bg-[var(--kreeda-surface-elevated)] border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)] placeholder-[var(--kreeda-text-muted)] text-sm focus:outline-none focus:border-accent"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--kreeda-text-secondary)] mb-1.5 uppercase">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Suresh Kumar"
                    className="w-full px-4 py-3 rounded-none bg-[var(--kreeda-surface-elevated)] border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)] placeholder-[var(--kreeda-text-muted)] text-sm focus:outline-none focus:border-accent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--kreeda-text-secondary)] mb-1.5 uppercase">
                    Corporate Email *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="suresh@apexinfra.in"
                    className="w-full px-4 py-3 rounded-none bg-[var(--kreeda-surface-elevated)] border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)] placeholder-[var(--kreeda-text-muted)] text-sm focus:outline-none focus:border-accent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--kreeda-text-secondary)] mb-1.5 uppercase">
                  Sponsorship Tier Interest
                </label>
                <select
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(e.target.value)}
                  className="w-full px-4 py-3 rounded-none bg-[var(--kreeda-surface-elevated)] border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)] text-sm focus:outline-none focus:border-accent"
                >
                  <option value="Official Franchise Co-Sponsor">Official Franchise Co-Sponsor</option>
                  <option value="Perimeter LED & Match Day Branding">Perimeter LED &amp; Match Day Branding</option>
                  <option value="Digital Media & Broadcast Segment Sponsor">Digital Media &amp; Broadcast Segment Sponsor</option>
                  <option value="Official Beverage / Refreshment Partner">Official Beverage / Refreshment Partner</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--kreeda-text-secondary)] mb-1.5 uppercase">
                  Message *
                </label>
                <textarea
                  rows={3}
                  value={enquiryMessage}
                  onChange={(e) => setEnquiryMessage(e.target.value)}
                  maxLength={2900}
                  placeholder="Tell us about your brand and what you are looking for..."
                  className="w-full px-4 py-3 rounded-none bg-[var(--kreeda-surface-elevated)] border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)] placeholder-[var(--kreeda-text-muted)] text-sm focus:outline-none focus:border-accent"
                  required
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[var(--kreeda-text-secondary)] cursor-pointer">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
                <span>I agree to be contacted by ICL T10 about this enquiry.</span>
              </label>

              {formError && <p role="alert" className="text-sm font-semibold text-danger">{formError}</p>}

              <button
                type="submit"
                disabled={inquirySubmitted}
                className="w-full py-3.5 px-6 rounded-none bg-accent hover:brightness-110 text-white font-bebas text-lg tracking-wider uppercase font-black flex items-center justify-center gap-2.5 transition active:scale-95 btn-tactile"
              >
                {inquirySubmitted ? (
                  <CheckCircle2 className="w-5 h-5 text-white" />
                ) : (
                  <Send className="w-5 h-5 text-white" />
                )}
                <span>{inquirySubmitted ? 'Submitting Request...' : 'Submit Commercial Inquiry'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
