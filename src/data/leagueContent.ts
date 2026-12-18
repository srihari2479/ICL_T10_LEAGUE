/**
 * Master league content. Source: "ICL T10 Complete Franchise, Influencer & Sponsor Business Plan".
 * Figures marked as targets are planning targets, not verified results or guarantees.
 */

export const SEASON_ONE = {
  opening: '25 Feb 2027',
  final: '7 Mar 2027',
  window: '25 Feb – 7 Mar 2027',
  franchises: 8,
  leagueMatches: 28,
  playoffs: 3,
  totalMatches: 31,
  squad: 16,
};

export interface Milestone { when: string; title: string; text: string }

export const LEAGUE_ROADMAP: Milestone[] = [
  { when: '25 Dec 2026', title: 'Press announcement', text: 'ICL T10 is announced with the format, franchise model and registration windows.' },
  { when: '26 Dec 2026 – 24 Jan 2027', title: 'Pre-auction build-up', text: 'Player and influencer registration, verification, franchise onboarding and sponsor outreach.' },
  { when: '25 – 30 Jan 2027', title: 'Auction', text: 'Franchises build their squads: two icon players, ten influencer players and four civilian players each.' },
  { when: '31 Jan – 10 Feb 2027', title: 'Team activation', text: 'Team identity, jerseys, regional campaigns and local sponsor activations go live.' },
  { when: '11 – 24 Feb 2027', title: 'Pre-season', text: 'Training camps, media days, ticket sales and fan engagement build to opening day.' },
  { when: '25 Feb – 7 Mar 2027', title: 'Tournament', text: '28 league matches, two semi-finals and the final across the Telugu states.' },
  { when: 'After 7 Mar 2027', title: 'Post-season', text: 'Season review, sponsor reporting, creator highlights and planning for Season 2.' },
];

export const LEAGUE_FACTS: { label: string; value: string }[] = [
  { label: 'Format', value: 'T10 hard tennis-ball cricket, ten overs a side' },
  { label: 'Franchises', value: '8 regional teams: 4 Telangana, 4 Andhra Pradesh' },
  { label: 'League stage', value: 'Single round-robin, 28 matches' },
  { label: 'Playoffs', value: 'Top 4 qualify: 1 v 4 and 2 v 3, then the final' },
  { label: 'Total matches', value: '31 (28 league, 2 semi-finals, 1 final)' },
  { label: 'Points', value: 'Win 2, loss 0, no result 1 each; net run rate breaks ties' },
  { label: 'Squad', value: '16 players per franchise, plus one female brand icon' },
  { label: 'Prize pool', value: '₹1 crore, governed by the official tournament rules' },
];

export interface RosterSlot { count: number; title: string; rule: string }
export const ROSTER_MODEL: RosterSlot[] = [
  { count: 2, title: 'Icon players', rule: 'Male creators with 1M+ followers on YouTube or Instagram. They are Captain and Vice-Captain.' },
  { count: 10, title: 'Influencer players', rule: 'Creators with 50K+ followers who also play competitive cricket.' },
  { count: 4, title: 'Civilian players', rule: 'Emerging cricketers aged 18–24. Selected on cricketing merit only, with no follower requirement.' },
  { count: 1, title: 'Female brand icon', rule: 'A woman creator or sports personality who represents the franchise. She sits outside the 16-player squad.' },
];

export const CIVILIAN_RULES = [
  'Age 18 to 24',
  'Not in the under-19 category',
  'Not a current Ranji Trophy player',
  'Selected on merit; no follower count needed',
];

/* ---------- Players & creators ---------- */
export const PLAYER_PATHWAYS = [
  { title: 'Influencer player', badge: '50K+ followers', text: 'You create content and play serious cricket. Compete for one of ten influencer places in every franchise.' },
  { title: 'Icon player', badge: '1M+ followers', text: 'Lead a franchise as Captain or Vice-Captain, and anchor its brand campaigns.' },
  { title: 'Civilian player', badge: 'Age 18–24', text: 'Four places in every franchise go to cricketers chosen on ability alone. No follower count. No celebrity tag.' },
];

export const PLAYER_ROADMAP: Milestone[] = [
  { when: 'Step 1', title: 'Register', text: 'Create your profile and choose your pathway: influencer, icon or civilian.' },
  { when: 'Step 2', title: 'Get verified', text: 'Identity, age and follower checks. Track the status any time with your application ID.' },
  { when: 'Step 3', title: 'District trials', text: 'Show your cricket in your district hub. Civilian places are decided here on merit.' },
  { when: 'Step 4', title: 'Auction', text: 'Franchises pick their squads between 25 and 30 January 2027.' },
  { when: 'Step 5', title: 'Join your team', text: 'Receive your team identity, kit and campaign calendar during activation and pre-season.' },
  { when: 'Step 6', title: 'Play and grow', text: 'Play on a broadcast stage, take brand collaborations and build your personal brand.' },
];

export const PLAYER_BENEFITS = [
  { title: 'Team identity', text: 'Play for a regional franchise your audience can support.' },
  { title: 'Competitive platform', text: 'A professionally run T10 league with broadcast and streaming reach.' },
  { title: 'Audience discovery', text: 'Reach the fans of your team, your district and the wider league.' },
  { title: 'Personal brand', text: 'Professional profile, match highlights and shareable creator assets.' },
  { title: 'Brand collaborations', text: 'A campaign marketplace where sponsors and franchises brief creators.' },
  { title: 'Creator network', text: 'Work alongside creators and cricketers from both Telugu states.' },
];

export const PLAYER_GROWTH: Milestone[] = [
  { when: 'Season 1', title: 'Establish', text: 'Join a franchise, play the tournament and publish your first league content.' },
  { when: 'Between seasons', title: 'Monetise', text: 'Take approved brand collaborations through the marketplace with contracts and payments in one place.' },
  { when: 'Season 2 onward', title: 'Scale', text: 'Use growth analytics and your media library to move up from influencer to icon.' },
];

export const CREATOR_DASHBOARD = ['Profile', 'Team and tournament', 'Campaign marketplace', 'Contracts and payments', 'Growth analytics', 'Media library', 'Support'];

/* ---------- Franchises ---------- */
export interface Hub { team: string; state: 'AP' | 'TG'; zone: string; districts: string[] }
export const HUBS: Hub[] = [
  { team: 'Vizag Strikers', state: 'AP', zone: 'North Coast Zone', districts: ['Visakhapatnam', 'Anakapalli', 'ASR', 'Vizianagaram', 'Parvathipuram Manyam', 'Srikakulam'] },
  { team: 'Amaravathi Warriors', state: 'AP', zone: 'Central Delta Zone', districts: ['Guntur', 'Bapatla', 'Palnadu', 'NTR', 'Krishna', 'Eluru', 'W. Godavari', 'E. Godavari', 'Konaseema'] },
  { team: 'Kadapa Kings', state: 'AP', zone: 'Rayalaseema Heartland', districts: ['YSR Kadapa', 'Annamayya', 'Kurnool', 'Nandyal', 'Sri Sathya Sai', 'Anantapuramu'] },
  { team: 'Tirupati Titans', state: 'AP', zone: 'Southern Border Zone', districts: ['Tirupati', 'Chittoor', 'Nellore', 'Prakasam'] },
  { team: 'Deccan Capitals', state: 'TG', zone: 'Capital Core & West', districts: ['Hyderabad', 'Medchal-Malkajgiri', 'Rangareddy', 'Sangareddy', 'Vikarabad', 'Medak'] },
  { team: 'Warangal Panthers', state: 'TG', zone: 'Eastern Regional Belt', districts: ['Hanamkonda', 'Warangal', 'Jangaon', 'Mahabubabad', 'Mulugu', 'Jayashankar Bhupalpally', 'Khammam', 'Bhadradri Kothagudem'] },
  { team: 'Nizamabad Lions', state: 'TG', zone: 'Northern Border Grid', districts: ['Nizamabad', 'Kamareddy', 'Nirmal', 'Adilabad', 'Komaram Bheem Asifabad', 'Mancherial', 'Jagtial'] },
  { team: 'Mahabubnagar Royals', state: 'TG', zone: 'Southern Plains Grid', districts: ['Mahabubnagar', 'Narayanpet', 'J. Gadwal', 'Wanaparthy', 'Nagarkurnool', 'Suryapet', 'Nalgonda', 'Yadadri Bhuvanagiri'] },
];

export const FRANCHISE_RECEIVES = [
  'Team identity pack',
  'Auction participation',
  'Central media and broadcast access',
  'Team sponsorship inventory',
  'Influencer roster access for approved campaigns',
  'Franchise dashboard',
  'League sponsor introductions',
];

export const TERRITORY_LAYERS = [
  { title: 'Hub city anchors', text: '10–15 anchor accounts in your hub city.' },
  { title: 'Mapped districts', text: 'Every franchise owns a defined set of districts.' },
  { title: 'Business networks', text: 'Local brands, retailers and chambers around your region.' },
  { title: 'Influencer network', text: 'Creators from your territory feed your roster and campaigns.' },
  { title: 'Community activation', text: 'Fan meets, school and club events, district match days.' },
];

export interface Split { title: string; when: string; parts: { who: string; pct: number }[] }
export const REVENUE_SPLITS: Split[] = [
  { title: 'Team sponsorship, franchise sold', when: 'League inventory sold by the franchise', parts: [{ who: 'Franchise', pct: 80 }, { who: 'ICL', pct: 20 }] },
  { title: 'Team sponsorship, creator sourced', when: 'A named influencer sources and delivers the deal', parts: [{ who: 'Franchise', pct: 60 }, { who: 'ICL', pct: 20 }, { who: 'Influencer', pct: 20 }] },
  { title: 'Creator brand collaborations', when: 'Example on ₹10,00,000: ₹4L / ₹4L / ₹2L', parts: [{ who: 'Influencers', pct: 40 }, { who: 'Franchise', pct: 40 }, { who: 'ICL', pct: 20 }] },
];

export const FRANCHISE_ROADMAP: Milestone[] = [
  { when: 'Step 1', title: 'Enquire', text: 'Share your region of interest and your organisation. The ICL team replies with the franchise handbook.' },
  { when: 'Step 2', title: 'Review and agree', text: 'Territory, commercial terms and obligations are confirmed in a signed franchise agreement.' },
  { when: 'Step 3', title: 'Auction', text: 'Build your 16-player squad in the auction, 25–30 January 2027.' },
  { when: 'Step 4', title: 'Activate your region', text: 'Launch your identity, sign local brands and build your hub-city and district network.' },
  { when: 'Step 5', title: 'Play and sell', text: 'Run match days, sponsorship and creator campaigns through the franchise dashboard.' },
  { when: 'Step 6', title: 'Grow', text: 'Expand your brand network and territory programme for Season 2.' },
];

export const FRANCHISE_DISCLAIMER =
  'The ₹40 lakh figure is a planning benchmark. Final commercial terms are set in the signed franchise agreement. ICL T10 does not guarantee returns or ROI, and revenue scenarios are illustrations, not promises. The ₹40 lakh includes a ₹6 lakh player auction wallet; it is not an extra cost. District catchments are planning proposals, and territorial exclusivity and sponsor rights are fixed only in the signed agreement. Final auction rules are issued in the official regulations.';

/* ---------- Brands & sponsors ---------- */
export const LEAGUE_TIERS = ['Title Partner', 'Powered By', 'Associate Partner', 'Official Category Partner', 'Broadcast and Streaming', 'Digital and Technology', 'Kit and Equipment', 'Hospitality and Venue'];

export const TEAM_PLACEMENTS = ['Jersey front, back, sleeve and chest', 'Trouser', 'Dugout, boundary and LED boards', 'Team social media', 'Fan meets and local activations'];

export const SPONSOR_PACKAGES = [
  { title: 'Starter Pilot', text: 'Test creator-led marketing with a single campaign.' },
  { title: 'Regional Creator Pack', text: 'A set of creators in one franchise region.' },
  { title: 'Franchise Partner', text: 'Own a franchise’s team sponsorship inventory.' },
  { title: 'League Partner', text: 'League-wide visibility across all eight teams.' },
  { title: 'Integrated Campaign', text: 'League, team and creator content planned as one campaign.' },
];

export const SPONSOR_ROADMAP: Milestone[] = [
  { when: 'Step 1', title: 'Discover', text: 'Explore tiers, regions and creator categories.' },
  { when: 'Step 2', title: 'Brief', text: 'Share your goal, budget and audience.' },
  { when: 'Step 3', title: 'Plan', text: 'Get a recommended package and creator or team shortlist.' },
  { when: 'Step 4', title: 'Contract', text: 'Agree deliverables and terms.' },
  { when: 'Step 5', title: 'Pay', text: 'Secure payment through the sponsor portal.' },
  { when: 'Step 6', title: 'Track', text: 'Follow delivery and results in your dashboard.' },
];

export const TARGET_NOTE =
  'Reach figures are targets, not verified results: a 200+ creator network and 20,000+ registrations are the goals for Season 1. Each franchise region aims for 20–30 active brands and about 50 campaign opportunities.';

export const SEASON_FAQ: { q: string; a: string }[] = [
  { q: 'What is ICL T10?', a: 'A creator-led T10 cricket league with eight regional franchises across Telangana and Andhra Pradesh.' },
  { q: 'When is Season 1?', a: 'The tournament runs from 25 February to 7 March 2027. The auction is on 25–30 January 2027.' },
  { q: 'How many matches are there?', a: '31 in total: 28 league matches, two semi-finals and the final.' },
  { q: 'Who plays in a team?', a: 'Each 16-player squad has two icon players, ten influencer players and four civilian players. A female brand icon represents the franchise outside the squad.' },
  { q: 'Do I need followers to play?', a: 'Not for the four civilian places. They go to cricketers aged 18–24 on merit alone.' },
  { q: 'How are league points awarded?', a: 'A win earns 2 points, a loss 0, and a no result 1 each. Net run rate breaks ties. The top four reach the playoffs.' },
  { q: 'How big is the prize pool?', a: '₹1 crore. Awards follow the official tournament rules.' },
  { q: 'How do sponsors take part?', a: 'Through league tiers, team sponsorship or creator campaigns. Start from the Sponsors page.' },
  { q: 'Is a franchise return guaranteed?', a: 'No. Revenue splits are defined, but returns and ROI are not guaranteed.' },
  { q: 'What is the ball and who runs the logistics?', a: 'ICL T10 is played with a hard tennis ball. ICL T10 plans team travel, hotel stay, local transport, kits, food and tournament operations, under the signed agreement.' },
  { q: 'Is the ₹1 lakh participation cheque guaranteed?', a: 'No. It has been discussed for eligible, contracted influencers and icon players and is subject to approval, budget and a signed player agreement.' },
  { q: 'How do I track my application?', a: 'Use the Track Application page with your application ID.' },
];


/* ---------- Added from the 11-module project brief ---------- */
export const TAGLINE = 'The game. The creators. The region.';
export const ECOSYSTEM_LINE = 'Cricket × Creators × Brands × Regions';
export const CTA_LINE = 'Invest. Own. Play. Partner. Grow.';

export const PILLARS = [
  { title: 'Influencer-powered cricket', text: 'Digital creators and influencer players are part of both the playing squad and the content ecosystem.' },
  { title: 'Regional representation', text: 'Eight franchises connect the league with cities, districts and local fan communities.' },
  { title: 'Brand platform', text: 'Team partnerships, creator campaigns, match-day visibility and regional activations.' },
  { title: 'Entertainment beyond matches', text: 'Short-form content, interviews, behind-the-scenes material, highlights and fan interactions.' },
];

export const STAKEHOLDERS = [
  { title: 'Franchise owners', text: 'Own and develop a regional team identity, build local commercial relationships and access franchise-side revenue opportunities.' },
  { title: 'Influencers and players', text: 'A structured T10 league with team association, content opportunities, visibility and potential brand collaborations.' },
  { title: 'Sponsors and brands', text: 'Reach regional audiences through team sponsorships, creator campaigns, digital content and on-ground activations.' },
  { title: 'Fans and communities', text: 'Support a local team, engage with creators, attend or follow matches and join regional fan activities.' },
  { title: 'Regional businesses', text: 'Sponsorship, creator promotion and local activation through the franchise ecosystem.' },
];

export const EVENT_DAYS: { day: string; title: string; text: string }[] = [
  { day: 'Day 1', title: 'Opening', text: 'Team check-ins, rules briefing and tournament introduction.' },
  { day: 'Days 2–8', title: 'League stage', text: 'Four matches a day: 28 league matches across seven days.' },
  { day: 'Day 9', title: 'Semi-finals and final', text: 'Two semi-finals, then the grand final and trophy presentation, as per the final running order.' },
  { day: 'Day 10', title: 'Closing', text: 'Player and influencer interviews, media interactions and the closing ceremony.' },
];

export const MATCH_SESSIONS = [
  { time: '9:00 AM – 1:00 PM', title: 'Morning session', text: '2 matches' },
  { time: '1:00 PM – 2:30 PM', title: 'Break', text: 'Interval; final schedule to be confirmed' },
  { time: '2:30 PM – 8:30 PM', title: 'Day and night session', text: '2 matches' },
];

export const SCHEDULE_NOTE = 'Two reserve days are planned within the wider event window for weather or operational contingencies. The match-by-match fixture list and reserve-day allocation will be issued separately.';

export const ICL_PROVIDES = [
  { title: 'Team and player travel', text: 'To and from the venue, per the official travel plan.' },
  { title: 'Accommodation', text: 'Hotel stay at a planned 4-star to 5-star standard, subject to final arrangements.' },
  { title: 'Local transport', text: 'Between hotel, venue and approved event locations.' },
  { title: 'Kits and gear', text: 'Official jerseys, kits and playing gear under the league kit plan.' },
  { title: 'Food and beverages', text: 'Meals and drinks through the tournament under the catering plan.' },
  { title: 'Ground and match operations', text: 'Grounds, umpires, scorers, officials and equipment.' },
  { title: 'Broadcast and media', text: 'Live streaming, production and league-level promotion as contracted.' },
  { title: 'Event delivery', text: 'Tournament management, ceremonies, player support and central coordination.' },
];
export const ICL_COST_NOTE = 'Under the current proposal, planned team travel, stay, local transport, kits, food and central tournament costs are borne by ICL T10, not by franchise owners, subject to the signed agreement. Any extra expense outside the approved plan must be agreed in writing first.';

export const OWNER_FOCUS = [
  'Represent and develop the regional franchise and its team identity',
  'Build the local fan community and regional awareness',
  'Develop local sponsor and business relationships within league commercial rights',
  'Coordinate team communications, appearances and activations with ICL T10',
  'Support player and creator engagement within league rules and brand standards',
];

export const INVESTMENT = {
  total: '₹40 lakh',
  wallet: '₹6 lakh',
  note: 'The ₹6 lakh player auction wallet is part of the ₹40 lakh total franchise investment, not additional to it. Wallet use, bidding limits and unspent-wallet treatment will be set in the official auction regulations.',
};

export const REVENUE_STREAMS = [
  { title: 'Team sponsorships', text: 'Title, principal, associate and category sponsors.' },
  { title: 'Jersey and kit branding', text: 'Front, back, sleeve and other approved apparel placements.' },
  { title: 'Regional brand campaigns', text: 'Creator-led campaigns for local and regional businesses.' },
  { title: 'Ticketing and fan experiences', text: 'Tickets, fan zones, match-day experiences and approved hospitality.' },
  { title: 'Merchandise', text: 'Team jerseys, caps, fan kits and authorised merchandise.' },
  { title: 'Local business collaborations', text: 'Real estate, hospitals, education, retail, automotive, hospitality and more.' },
  { title: 'On-ground activations', text: 'Mall, college, retail outlet, community and town-level activations.' },
  { title: 'Digital content and media rights', text: 'Approved team content, videos, highlights and digital inventory.' },
  { title: 'Influencer collaborations', text: 'Team, player and creator content and collaboration packages.' },
  { title: 'Special appearances', text: 'Brand launches, store visits, CSR events and approved appearances.' },
];

export const OWNER_PRIORITIES = [
  'Build a local commercial network. Target 20–30 active regional brand relationships; this is a planning ambition, not a guarantee.',
  'Identify businesses in real estate, healthcare, education, retail, automotive, hospitality, finance, technology, FMCG and fitness.',
  'Build a sponsor pipeline with clear packages, deliverables, rates, content rights and reporting.',
  'Confirm with ICL T10 which assets are franchise-controlled, league-controlled or shared before selling any inventory.',
];

export const REVENUE_TREATMENT =
  'Revenue is shared as set out below: 80/20 for franchise-sold team sponsorship, with the other splits for creator-sourced deals and creator collaborations. Under the current model there is no team travel, hotel, kit or tournament operating-cost allocation to the franchise. The signed franchise agreement governs exact rights and receipts. Any forecast is illustrative, never a guaranteed return.';

export const PLAYER_BENEFIT_GROUPS = [
  { title: 'Play', text: 'A structured regional T10 league with an official team identity.' },
  { title: 'Be seen', text: 'Match highlights, interviews, press activity, social content and behind-the-scenes coverage.' },
  { title: 'Create', text: 'Short-form videos, match-day content, team stories and creator collaborations.' },
  { title: 'Connect', text: 'Network with influencers, regional creators, brands, franchise owners and partners.' },
  { title: 'Collaborate', text: 'Potential paid campaigns, product integrations, appearances and hosting assignments.' },
  { title: 'League support', text: 'Tournament travel, hotel, local transport, kits, food and event support are planned to be borne by ICL T10.' },
];

export const CHEQUE_NOTE =
  'A ₹1 lakh participation cheque has been discussed for eligible, contracted influencers and icon players. It is proposed, not a universal guaranteed payment, and is subject to eligibility, final approval, budget and a signed player agreement. Campaign income, reach and follower growth are not guaranteed.';

export const VERIFICATION_RULES = [
  'Follower thresholds are checked on the public platform profile at a set verification date',
  'Accepted platforms, authenticity checks and handling of duplicate or inactive accounts are published in the rules',
  'Age proof, availability, conduct, image rights and obligations are covered in the player agreement',
  'Civilian eligibility exclusions (under-19 category and Ranji players) are checked before final selection',
];

export const SPONSOR_FORMATS = [
  { title: 'League and team sponsorship', text: 'Title, presenting, principal, associate and official category partnerships.' },
  { title: 'Jersey and kit branding', text: 'Approved logo placements on jerseys, training kits and event apparel.' },
  { title: 'Creator campaigns', text: 'Reels, Shorts, Stories, YouTube integrations, product demos, reviews and interviews.' },
  { title: 'Regional activations', text: 'Store visits, mall and college events, fan zones, sampling and local launches.' },
  { title: 'Match-day visibility', text: 'Ground branding, backdrops, interview zones, digital graphics and approved placements.' },
  { title: 'Hospitality and appearances', text: 'Brand hosting, player and creator appearances and partner experiences.' },
];

export const BRAND_SECTORS = ['Fintech and finance', 'E-commerce and retail', 'Health and fitness', 'Education and EdTech', 'Automobile and mobility', 'FMCG, food and beverage', 'Travel and hospitality', 'Consumer electronics', 'Lifestyle and fashion', 'Real estate', 'Healthcare', 'Technology'];

export const CAMPAIGN_WORKFLOW: Milestone[] = [
  { when: 'Step 1', title: 'Brief', text: 'Submit your objective, audience, geography and campaign format.' },
  { when: 'Step 2', title: 'Shortlist', text: 'ICL T10 shares suitable creator and team profiles with proposed deliverables.' },
  { when: 'Step 3', title: 'Confirm', text: 'Agree creators, scope, schedule, usage rights and commercial terms.' },
  { when: 'Step 4', title: 'Approve', text: 'Scripts, concepts and drafts are reviewed under the agreed workflow.' },
  { when: 'Step 5', title: 'Publish', text: 'Creators publish approved content and live URLs are recorded.' },
  { when: 'Step 6', title: 'Report', text: 'A post-campaign report covers available platform metrics and trackable outcomes.' },
];

export const MEASUREMENT_RULES = [
  'Platform-specific views, reach, impressions and engagement are reported where available. Followers are never treated as unique reach.',
  'UTM links, coupon codes, QR codes, lead forms and advertiser CRM integrations track clicks, leads and conversions where technically possible.',
  'Metric names, reporting windows, data sources and limits are defined before launch.',
  'Guaranteed deliverables, such as the number of posts, are kept separate from non-guaranteed outcomes such as views, sales or conversions.',
];

export const BRAND_SAFETY =
  'Campaigns include written deliverables, approval rights, paid-promotion disclosures, category checks, content usage rights, cancellation terms and payment milestones.';
