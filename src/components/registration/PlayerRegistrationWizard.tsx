import React, { useEffect, useMemo, useState } from 'react';
import { PageHero } from '../ui/Section';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useFranchises, useRegistrationLookups } from '../../hooks/useLeagueData';
import { OtpSignIn } from '../auth/OtpSignIn';
import { ApiError, catalogApi, registrationsApi, toUserMessage } from '../../api';
import type { GeoResolveDto, RegistrationDto } from '../../api';
import { triggerCelebration } from '../../utils/celebrate';
import { CheckCircle2, ArrowRight, ArrowLeft, ShieldCheck, Video, Sparkles, Download, AlertCircle } from 'lucide-react';

const STEPS = ['Mobile Verification', 'Personal Details', 'District & Catchment', 'Cricket Skills & Roles', 'Video & Kit', 'Declarations & Confirmation'];

const ROLES = [
  { value: 'batter', label: 'Batter' },
  { value: 'bowler', label: 'Bowler' },
  { value: 'all_rounder', label: 'All-Rounder' },
  { value: 'wicket_keeper', label: 'Wicketkeeper' },
] as const;
const BOWLING = [
  ['none', 'Does not bowl'], ['right_arm_fast', 'Right-arm fast'], ['right_arm_medium', 'Right-arm medium'],
  ['left_arm_fast', 'Left-arm fast'], ['left_arm_medium', 'Left-arm medium'], ['off_spin', 'Off spin'],
  ['leg_spin', 'Leg spin'], ['left_arm_orthodox', 'Left-arm orthodox'], ['left_arm_wrist_spin', 'Left-arm wrist spin'],
] as const;
const GENDERS = [['male', 'Male'], ['female', 'Female']] as const;

const inputCls =
  'w-full px-4 py-3 rounded-none bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)] placeholder-[var(--kreeda-text-muted)] text-sm sm:text-base focus:outline-none focus:border-accent';
const selectCls =
  'w-full px-4 py-3 rounded-none bg-[var(--kreeda-surface)] border border-black/10 dark:border-white/15 text-[var(--kreeda-text-primary)] text-sm sm:text-base focus:outline-none focus:border-accent';
const labelCls = 'block text-sm font-bold text-[var(--kreeda-text-primary)] mb-2';
const chip = (on: boolean) =>
  `py-3 px-3 rounded-none text-xs sm:text-sm font-bold transition border btn-tactile ${
    on ? 'bg-accent/20 border-accent text-accent-ink font-black' : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)]'
  }`;

const MOBILE_RE = /^[6-9]\d{9}$/;
const PIN_RE = /^[1-9]\d{5}$/;

function ageOn(dob: string): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age--;
  return age;
}

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

export const PlayerRegistrationWizard: React.FC = () => {
  const { navigateToTrackerWithId, showToast } = useApp();
  const { user } = useAuth();
  const { franchises } = useFranchises();
  const { season, states, districts, products, loading } = useRegistrationLookups();

  const [step, setStep] = useState(1);
  const [stepError, setStepError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<RegistrationDto | null>(null);

  // personal
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [ecName, setEcName] = useState('');
  const [ecMobile, setEcMobile] = useState('');
  const [ecRelation, setEcRelation] = useState('');
  const [gName, setGName] = useState('');
  const [gMobile, setGMobile] = useState('');
  const [gRelation, setGRelation] = useState('');
  // location
  const [stateId, setStateId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [mapping, setMapping] = useState<GeoResolveDto | null>(null);
  // cricket
  const [role, setRole] = useState<(typeof ROLES)[number]['value']>('all_rounder');
  const [batting, setBatting] = useState<'right_hand' | 'left_hand'>('right_hand');
  const [bowling, setBowling] = useState<string>('none');
  const [experience, setExperience] = useState('0');
  const [priorClub, setPriorClub] = useState('');
  const [skills, setSkills] = useState('');
  // extras
  const [videoUrl, setVideoUrl] = useState('');
  const [productId, setProductId] = useState('');
  const [size, setSize] = useState('');
  const [fulfilment, setFulfilment] = useState<'delivery' | 'collection'>('collection');
  const [agreed, setAgreed] = useState(false);

  const age = ageOn(dob);
  const isMinor = age !== null && age < 18;
  const stateDistricts = useMemo(() => districts.filter((d) => d.stateId === stateId), [districts, stateId]);
  const product = products.find((p) => p._id === productId);

  useEffect(() => {
    if (!stateId && states[0]) setStateId(states[0]._id);
  }, [states, stateId]);
  useEffect(() => {
    if (stateDistricts.length && !stateDistricts.some((d) => d._id === districtId)) setDistrictId(stateDistricts[0]._id);
  }, [stateDistricts, districtId]);
  useEffect(() => {
    if (!productId && products[0]) setProductId(products[0]._id);
  }, [products, productId]);

  // Live catchment lookup (GET /geo/resolve)
  useEffect(() => {
    if (!season || !districtId) {
      setMapping(null);
      return;
    }
    let alive = true;
    catalogApi
      .resolveDistrict(season._id, districtId)
      .then((m) => alive && setMapping(m))
      .catch(() => alive && setMapping(null));
    return () => {
      alive = false;
    };
  }, [season, districtId]);

  const mappedFranchise =
    mapping && mapping.status !== 'allocation_pending' && 'franchiseId' in mapping
      ? franchises.find((f) => f.apiId === mapping.franchiseId)
      : undefined;
  const districtName = districts.find((d) => d._id === districtId)?.name ?? '';

  const validate = (s: number): string => {
    if (s === 1 && !user) return 'Please verify your mobile number with the OTP to continue.';
    if (s === 2) {
      if (fullName.trim().length < 2) return 'Enter your full legal name.';
      if (age === null) return 'Enter your date of birth.';
      const min = season?.eligibility?.minAge;
      const max = season?.eligibility?.maxAge;
      if ((min && age < min) || (max && age > max)) return `Eligible age for this season is ${min ?? 0}–${max ?? 99} years.`;
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.';
      if (!ecName.trim() || !ecRelation.trim() || !MOBILE_RE.test(ecMobile)) return 'Emergency contact name, relationship and a valid 10-digit mobile are required.';
      if (isMinor && (!gName.trim() || !gRelation.trim() || !MOBILE_RE.test(gMobile))) return 'Players under 18 need guardian name, relationship and a valid mobile.';
    }
    if (s === 3) {
      if (!stateId || !districtId) return 'Select your state and district.';
      if (city.trim().length < 2) return 'Enter your city or town.';
      if (!PIN_RE.test(pincode)) return 'Enter a valid 6-digit pincode.';
    }
    if (s === 4 && (!/^\d+$/.test(experience) || Number(experience) > 50)) return 'Experience must be 0–50 years.';
    if (s === 5) {
      if (videoUrl && !/^https:\/\/\S+$/i.test(videoUrl)) return 'Video link must start with https://';
      if (product && !size) return 'Select a kit size.';
    }
    return '';
  };

  const next = () => {
    const err = validate(step);
    setStepError(err);
    if (!err) setStep((s) => Math.min(s + 1, STEPS.length));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!season) return;
    if (!agreed) {
      setStepError('You must accept the declarations to submit.');
      return;
    }
    for (let s = 1; s <= 5; s++) {
      const err = validate(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return;
      }
    }
    setStepError('');
    setSubmitting(true);
    try {
      const reg = await registrationsApi.create({
        seasonId: season._id,
        category: 'player',
        profile: {
          fullName: fullName.trim(),
          dateOfBirth: new Date(`${dob}T00:00:00.000Z`).toISOString(),
          gender,
          ...(email ? { email } : {}),
        },
        location: { stateId, districtId, city: city.trim(), pincode },
        emergencyContact: { name: ecName.trim(), mobile: `+91${ecMobile}`, relationship: ecRelation.trim() },
        player: {
          playingRole: role,
          battingStyle: batting,
          bowlingStyle: bowling,
          experienceYears: Number(experience),
          ...(priorClub ? { priorClub: priorClub.trim() } : {}),
          ...(skills ? { skills: skills.trim() } : {}),
          ...(videoUrl ? { videoLinks: [videoUrl] } : {}),
        },
        ...(isMinor ? { guardian: { name: gName.trim(), mobile: `+91${gMobile}`, relationship: gRelation.trim(), consentGiven: true } } : {}),
        ...(product ? { kit: { productId: product._id, size, fulfilmentMethod: fulfilment } } : {}),
        consents: { terms: true, privacy: true, refundPolicy: true },
      });
      setSubmitted(reg);
      showToast('success', 'Application Submitted', 'Your registration has been recorded.');
      triggerCelebration(90, 75);
    } catch (err) {
      setStepError(
        err instanceof ApiError && err.status === 409
          ? 'You already have a registration for this season. Open the tracker to view it.'
          : toUserMessage(err)
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const alloc = submitted.allocation;
    const team = franchises.find((f) => f.apiId === alloc?.franchiseId);
    return (
      <div className="w-full py-8 xs:py-12 px-3 xs:px-4 sm:px-8 max-w-3xl mx-auto">
        <div className="glass-card p-4 xs:p-8 border-2 border-success/50 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-success/20 border border-success/40 text-success flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="font-bebas text-3xl sm:text-4xl lg:text-5xl leading-[1.05] tracking-wide text-[var(--kreeda-text-primary)]">APPLICATION RECEIVED!</h2>
            <p className="text-sm text-[var(--kreeda-text-secondary)]">Your player application has been recorded for scrutiny.</p>
          </div>
          <div className="p-4 xs:p-6 bg-[var(--kreeda-surface)] border border-accent/30 space-y-4 text-sm">
            <div>
              <span className="text-xs uppercase font-bold text-[var(--kreeda-text-muted)]">Application Reference</span>
              <div className="font-bebas text-xl text-accent-ink tracking-wider break-all">{submitted._id}</div>
            </div>
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <div><span className="text-xs text-[var(--kreeda-text-muted)] block">Applicant</span><span className="font-bold text-[var(--kreeda-text-primary)]">{submitted.profile.fullName}</span></div>
              <div><span className="text-xs text-[var(--kreeda-text-muted)] block">District</span><span className="font-bold text-[var(--kreeda-text-primary)]">{districtName}</span></div>
              <div><span className="text-xs text-[var(--kreeda-text-muted)] block">Application status</span><span className="font-bold text-success uppercase">{submitted.status.application}</span></div>
              <div><span className="text-xs text-[var(--kreeda-text-muted)] block">Payment</span><span className="font-bold text-accent-ink uppercase">{submitted.status.payment}</span></div>
              <div className="xs:col-span-2"><span className="text-xs text-[var(--kreeda-text-muted)] block">Assigned franchise</span><span className="font-bold text-accent-ink">{team?.name ?? 'Allocation pending — the registration team will assign your franchise'}</span></div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={() => window.print()} className="flex-1 py-3 px-5 bg-black/5 dark:bg-white/10 text-[var(--kreeda-text-primary)] font-bold text-sm flex items-center justify-center gap-2 border border-black/10 dark:border-white/15 btn-tactile">
              <Download className="w-4 h-4 text-accent-ink" /><span>Print Acknowledgment Slip</span>
            </button>
            <button onClick={() => navigateToTrackerWithId(submitted._id)} className="flex-1 py-3 px-6 bg-accent text-[#070B14] font-bebas text-lg tracking-wider uppercase font-black flex items-center justify-center gap-2 btn-tactile">
              <span>Track Live Status</span><ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!loading && !season) {
    return (
      <div className="w-full py-14 px-4 max-w-2xl mx-auto">
        <div className="glass-card p-8 text-center space-y-3 border-2 border-accent/25">
          <AlertCircle className="w-10 h-10 text-accent-ink mx-auto" />
          <h2 className="font-bebas text-2xl text-[var(--kreeda-text-primary)]">REGISTRATIONS ARE NOT OPEN YET</h2>
          <p className="text-sm text-[var(--kreeda-text-secondary)]">Player registration opens with the season announcement. Please check back soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pt-0 pb-8 sm:pb-12 px-2.5 xs:px-4 sm:px-8 max-w-4xl mx-auto">
      <PageHero title="PLAYER REGISTRATION" description="Six short steps from your profile to a franchise trial invite." watermark="PLAYER" />
      <div className="h-6 sm:h-10" />
      <div className="glass-card p-3.5 xs:p-6 sm:p-10 space-y-6 sm:space-y-8 border-2 border-accent/25 shadow-2xl">
        <div>
          <span className="block h-1 w-12 bg-accent mb-3" aria-hidden="true" />
          <h2 className="font-bebas text-3xl sm:text-4xl lg:text-5xl leading-[1.05] tracking-wide text-[var(--kreeda-text-primary)]">PLAYER REGISTRATION &amp; TRIALS</h2>
          <p className="text-sm sm:text-base text-[var(--kreeda-text-secondary)] mt-1">
            {season ? `${season.name} — ` : ''}structured multi-step registration with automated district catchment mapping.
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--kreeda-text-primary)]">
            <span>Step {step} of {STEPS.length}: {STEPS[step - 1]}</span>
            <span className="text-accent-ink font-bebas text-base">{Math.round((step / STEPS.length) * 100)}%</span>
          </div>
          <div className="w-full h-2 bg-black/5 dark:bg-white/10 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-accent via-accent to-[#FFFFFF] transition-all duration-300" style={{ width: `${(step / STEPS.length) * 100}%` }} />
          </div>
        </div>

        <form onSubmit={submit} className="space-y-6" noValidate>
          {step === 1 && (
            <div className="space-y-5">
              <div className="p-4 bg-accent/10 border border-accent/30 text-sm text-[var(--kreeda-text-secondary)]">
                <span className="font-bold text-accent-ink">SMS Authentication: </span>
                <span>We send a one-time code to verify your mobile number. Your application is linked to this number.</span>
              </div>
              <OtpSignIn accountType="player" />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <Field label="Full Legal Name (as per Govt ID) *">
                <input className={inputCls} value={fullName} maxLength={120} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Tarun Teja Varma" autoComplete="name" />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Email Address">
                  <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="applicant@gmail.com" autoComplete="email" />
                </Field>
                <Field label="Date of Birth *">
                  <input type="date" className={inputCls} value={dob} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDob(e.target.value)} autoComplete="bday" />
                </Field>
              </div>
              <Field label="Gender *">
                <div className="grid grid-cols-2 gap-3">
                  {GENDERS.map(([v, l]) => (
                    <button key={v} type="button" onClick={() => setGender(v)} className={chip(gender === v)}>{l}</button>
                  ))}
                </div>
              </Field>
              <div className="p-4 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 space-y-3">
                <div className="text-xs font-bold text-accent-ink uppercase tracking-wider">Emergency Contact *</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input className={inputCls} value={ecName} maxLength={120} onChange={(e) => setEcName(e.target.value)} placeholder="Name" />
                  <input className={inputCls} value={ecRelation} maxLength={50} onChange={(e) => setEcRelation(e.target.value)} placeholder="Relationship" />
                  <input className={inputCls} value={ecMobile} inputMode="numeric" maxLength={10} onChange={(e) => setEcMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile (10 digits)" />
                </div>
              </div>
              {isMinor && (
                <div className="p-4 bg-accent/10 border border-accent/40 space-y-3">
                  <div className="text-xs font-bold text-accent-ink uppercase tracking-wider">Parent / Guardian (required under 18) *</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input className={inputCls} value={gName} maxLength={120} onChange={(e) => setGName(e.target.value)} placeholder="Guardian name" />
                    <input className={inputCls} value={gRelation} maxLength={50} onChange={(e) => setGRelation(e.target.value)} placeholder="Relationship" />
                    <input className={inputCls} value={gMobile} inputMode="numeric" maxLength={10} onChange={(e) => setGMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile (10 digits)" />
                  </div>
                  <p className="text-xs text-[var(--kreeda-text-secondary)]">By continuing you confirm the guardian has consented to this registration.</p>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="p-4 bg-accent/10 border border-accent/25 text-sm text-[var(--kreeda-text-secondary)]">
                <span className="font-bold text-accent-ink">Automated Catchment Engine: </span>
                <span>Select your native district to see your franchise and trial hub.</span>
              </div>
              <Field label="State of Permanent Residence *">
                <select className={selectCls} value={stateId} onChange={(e) => setStateId(e.target.value)}>
                  {states.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="Native / Permanent District *">
                <select className={selectCls} value={districtId} onChange={(e) => setDistrictId(e.target.value)}>
                  {stateDistricts.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="City / Town *">
                  <input className={inputCls} value={city} maxLength={100} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" />
                </Field>
                <Field label="Pincode *">
                  <input className={inputCls} value={pincode} inputMode="numeric" maxLength={6} onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))} autoComplete="postal-code" />
                </Field>
              </div>
              <div className="p-5 bg-[var(--kreeda-surface-elevated)] border-2 border-accent/40 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-accent-ink uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-accent-ink" /><span>Assigned Regional Franchise</span>
                </div>
                {mapping && mapping.status !== 'allocation_pending' ? (
                  <div className="flex items-center gap-3">
                    {mappedFranchise?.crestImage && <img src={mappedFranchise.crestImage} alt="" className="w-12 h-12 object-cover border border-white/20" />}
                    <div className="font-bebas text-2xl text-[var(--kreeda-text-primary)]">{mappedFranchise?.name ?? 'Franchise mapped'}</div>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--kreeda-text-secondary)]">
                    {mapping?.status === 'allocation_pending' ? 'Your district is not mapped yet — the registration team will allocate your franchise after review.' : 'Looking up your catchment…'}
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <Field label="Primary Cricket Role *">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ROLES.map((r) => <button key={r.value} type="button" onClick={() => setRole(r.value)} className={chip(role === r.value)}>{r.label}</button>)}
                </div>
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Batting Style *">
                  <select className={selectCls} value={batting} onChange={(e) => setBatting(e.target.value as 'right_hand' | 'left_hand')}>
                    <option value="right_hand">Right-hand bat</option><option value="left_hand">Left-hand bat</option>
                  </select>
                </Field>
                <Field label="Bowling Style *">
                  <select className={selectCls} value={bowling} onChange={(e) => setBowling(e.target.value)}>
                    {BOWLING.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Years of Experience *">
                  <input className={inputCls} value={experience} inputMode="numeric" maxLength={2} onChange={(e) => setExperience(e.target.value.replace(/\D/g, ''))} />
                </Field>
                <Field label="Previous Club / Academy">
                  <input className={inputCls} value={priorClub} maxLength={150} onChange={(e) => setPriorClub(e.target.value)} />
                </Field>
              </div>
              <Field label="Past Tournament Experience & Skills">
                <textarea rows={3} className={inputCls} value={skills} maxLength={1000} onChange={(e) => setSkills(e.target.value)} placeholder="District league, college cricket, academy, CricHeroes profile…" />
              </Field>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <Field label="YouTube / Google Drive Video Link (recommended)">
                <div className="relative">
                  <Video className="w-5 h-5 text-[var(--kreeda-text-muted)] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input type="url" className={`${inputCls} pl-12`} value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://youtube.com/watch?v=…" />
                </div>
              </Field>
              {product && (
                <div className="p-4 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 space-y-3">
                  <div className="text-xs font-bold text-accent-ink uppercase tracking-wider">Registration &amp; Kit Package</div>
                  <div className="text-sm text-[var(--kreeda-text-primary)] font-bold">{product.name} — ₹{(product.pricePaise / 100).toLocaleString('en-IN')} <span className="text-xs text-[var(--kreeda-text-muted)] font-normal">(incl. GST)</span></div>
                  <div className="text-xs text-[var(--kreeda-text-secondary)]">{product.inclusions.join(' · ')}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select className={selectCls} value={size} onChange={(e) => setSize(e.target.value)}>
                      <option value="">Kit size…</option>
                      {product.kitVariants.filter((v) => v.inStock ?? (v.stock ?? 0) > 0).map((v) => <option key={v.size} value={v.size}>{v.size}</option>)}
                    </select>
                    <select className={selectCls} value={fulfilment} onChange={(e) => setFulfilment(e.target.value as 'delivery' | 'collection')}>
                      {product.fulfilment.collection && <option value="collection">Collect at trial hub</option>}
                      {product.fulfilment.delivery && <option value="delivery">Home delivery</option>}
                    </select>
                  </div>
                  <p className="text-xs text-[var(--kreeda-text-muted)]">Payment confirms the package only — it does not guarantee squad selection.</p>
                </div>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <div className="p-5 bg-[var(--kreeda-surface-elevated)] border border-black/10 dark:border-white/10 space-y-3 text-sm">
                <div className="font-bebas text-lg text-[var(--kreeda-text-primary)] flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-accent-ink" /><span>SUMMARY OF ENROLLMENT</span></div>
                <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm text-[var(--kreeda-text-secondary)]">
                  <div>Name: <strong className="text-[var(--kreeda-text-primary)]">{fullName}</strong></div>
                  <div>Mobile: <strong className="text-[var(--kreeda-text-primary)]">{user?.mobile}</strong></div>
                  <div>District: <strong className="text-[var(--kreeda-text-primary)]">{districtName}</strong></div>
                  <div>Franchise: <strong className="text-accent-ink">{mappedFranchise?.name ?? 'To be allocated'}</strong></div>
                  <div>Role: <strong className="text-accent-ink">{ROLES.find((r) => r.value === role)?.label}</strong></div>
                  <div>Kit: <strong className="text-[var(--kreeda-text-primary)]">{product ? `${product.name} (${size})` : 'None'}</strong></div>
                </div>
              </div>
              <label className="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-[var(--kreeda-text-secondary)]">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1" />
                <span className="leading-relaxed">I declare that the information submitted is accurate. I accept the Terms, Privacy Policy and Refund Policy and agree to abide by the ICL T10 Anti-Corruption and Fair Play Code.</span>
              </label>
            </div>
          )}

          {stepError && <p role="alert" className="text-sm font-semibold text-danger">{stepError}</p>}

          <div className="flex items-center justify-between gap-2.5 pt-6 border-t border-black/10 dark:border-white/10">
            {step > 1 ? (
              <button type="button" onClick={() => { setStepError(''); setStep((s) => s - 1); }} className="py-2.5 sm:py-3 px-3.5 sm:px-5 bg-black/5 dark:bg-white/5 text-[var(--kreeda-text-primary)] font-bold text-xs sm:text-sm flex items-center gap-2 border border-black/10 dark:border-white/10 btn-tactile">
                <ArrowLeft className="w-4 h-4" /><span>Back</span>
              </button>
            ) : <div />}
            {step < STEPS.length ? (
              <button type="button" onClick={next} className="py-2.5 sm:py-3 px-4 sm:px-6 bg-accent text-[#070B14] font-bebas text-base sm:text-lg tracking-wider uppercase font-black flex items-center gap-2 btn-tactile">
                <span>Continue</span><ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            ) : (
              <button type="submit" disabled={submitting} className="py-2.5 sm:py-3 px-4 sm:px-8 bg-gradient-to-r from-success to-accent text-slate-950 font-bebas text-base sm:text-lg tracking-wider uppercase font-black flex items-center gap-2 shadow-lg shadow-success/25 btn-tactile disabled:opacity-60">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" /><span>{submitting ? 'Submitting…' : 'Submit Application'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
