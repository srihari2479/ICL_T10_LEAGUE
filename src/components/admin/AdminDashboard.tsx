import React, { useState } from 'react';
import { PageHero } from '../ui/Section';
import { useApp, AdminRole } from '../../context/AppContext';
import { FRANCHISES_DATA } from '../../data/franchisesData';
import { GateScannerModal } from './GateScannerModal';
import {
  ShieldCheck,
  Users,
  Ticket,
  Flame,
  Search,
  QrCode,
} from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const { 
    adminRole, 
    setAdminRole, 
    playerApplications, 
    updatePlayerStatus, 
    influencerApplications, 
    updateInfluencerStatus, 
    ticketBookings,
    selectedFranchiseFilter,
    setSelectedFranchiseFilter,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'PLAYERS' | 'INFLUENCERS' | 'TICKETS'>('PLAYERS');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleRoleChange = (role: AdminRole) => {
    setAdminRole(role);
    showToast('info', 'Active Admin Role Switched', `Logged in as: ${role.replace('_', ' ')}`);
  };

  const filteredPlayers = playerApplications.filter((app) => {
    const matchesFranchise = selectedFranchiseFilter === 'all' || app.assignedFranchiseId === selectedFranchiseFilter;
    const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
    const matchesSearch = app.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          app.applicationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          app.district.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFranchise && matchesStatus && matchesSearch;
  });

  const totalTicketRevenue = ticketBookings.reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <div className="w-full pt-0 pb-10 sm:pb-14 px-4 sm:px-8 lg:px-12 xl:px-16 space-y-8">
      <PageHero title="LEAGUE ADMINISTRATION" description="Registrations, verification, tickets and gate operations in one console." watermark="CONSOLE" image="/assets/media_integrity_protocol.jpg" />

      {/* Role Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-end gap-5 pb-5 border-b border-black/10 dark:border-white/10">
        
        {/* Role Switcher Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] font-bold">Active Role:</span>
          {(['SUPER_ADMIN', 'FRANCHISE_MANAGER', 'VERIFICATION_OFFICER'] as AdminRole[]).map((role) => (
            <button
              key={role}
              onClick={() => handleRoleChange(role)}
              className={`px-3 sm:px-4 py-1.5 rounded-none text-xs sm:text-sm font-bold transition-all border btn-tactile ${
                adminRole === role
                  ? 'bg-accent text-white font-black border-transparent'
                  : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)]'
              }`}
            >
              {role === 'SUPER_ADMIN' ? 'Super Admin' : role === 'FRANCHISE_MANAGER' ? 'Franchise Manager' : 'Scrutiny Officer'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="glass-card p-4 space-y-1 border-2 border-accent/30 shadow-sm dark:shadow-tactile rounded-none">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-ink">Player Apps</span>
            <Users className="w-4 h-4 text-accent-ink" />
          </div>
          <div className="font-bebas text-2xl sm:text-3xl text-[var(--kreeda-text-primary)]">
            {playerApplications.length}
          </div>
          <div className="text-[11px] text-[var(--kreeda-text-muted)]">Across 54 Districts</div>
        </div>

        <div className="glass-card p-4 space-y-1 border-2 border-accent/30 shadow-sm dark:shadow-tactile rounded-none">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-ink">Creators</span>
            <Flame className="w-4 h-4 text-accent-ink" />
          </div>
          <div className="font-bebas text-2xl sm:text-3xl text-[var(--kreeda-text-primary)]">
            {influencerApplications.length}
          </div>
          <div className="text-[11px] text-[var(--kreeda-text-muted)]">Regional Influencers</div>
        </div>

        <div className="glass-card p-4 space-y-1 border-2 border-success/30 shadow-sm dark:shadow-tactile rounded-none">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-success dark:text-success">Tickets Issued</span>
            <Ticket className="w-4 h-4 text-success dark:text-success" />
          </div>
          <div className="font-bebas text-2xl sm:text-3xl text-[var(--kreeda-text-primary)]">
            {ticketBookings.length}
          </div>
          <div className="text-[11px] text-[var(--kreeda-text-muted)]">₹{totalTicketRevenue.toLocaleString()} Total Revenue</div>
        </div>

        <div className="glass-card p-5 space-y-1.5 border-2 border-black/10 dark:border-white/10 shadow-sm dark:shadow-tactile">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--kreeda-text-primary)]">Turnstile Scanner</span>
            <QrCode className="w-4 h-4 text-accent-ink" />
          </div>
          <button
            onClick={() => setIsScannerOpen(true)}
            className="w-full py-2 px-3 rounded-none bg-accent text-white font-bebas text-base uppercase tracking-wider font-black transition mt-1.5 btn-tactile"
          >
            Launch Scanner
          </button>
        </div>
      </div>

      {/* Tabs Switcher: Players vs Influencers vs Tickets */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex flex-wrap items-center gap-2 p-1.5 w-full sm:w-auto rounded-none bg-[var(--kreeda-surface)] border border-black/10 dark:border-white/10 shadow-sm">
          <button
            onClick={() => setActiveTab('PLAYERS')}
            className={`flex-1 sm:flex-none px-3 xs:px-4 py-2.5 rounded-none text-xs sm:text-sm font-bold transition btn-tactile ${
              activeTab === 'PLAYERS'
                ? 'bg-accent text-white font-black'
                : 'text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)]'
            }`}
          >
            Player Applications ({playerApplications.length})
          </button>

          <button
            onClick={() => setActiveTab('INFLUENCERS')}
            className={`flex-1 sm:flex-none px-3 xs:px-4 py-2.5 rounded-none text-xs sm:text-sm font-bold transition btn-tactile ${
              activeTab === 'INFLUENCERS'
                ? 'bg-accent text-white font-black'
                : 'text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)]'
            }`}
          >
            Creator Applications ({influencerApplications.length})
          </button>

          <button
            onClick={() => setActiveTab('TICKETS')}
            className={`flex-1 sm:flex-none px-3 xs:px-4 py-2.5 rounded-none text-xs sm:text-sm font-bold transition btn-tactile ${
              activeTab === 'TICKETS'
                ? 'bg-accent text-white font-black'
                : 'text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)]'
            }`}
          >
            Issued Tickets ({ticketBookings.length})
          </button>
        </div>

        {/* Franchise Filter (if Super Admin or Manager) */}
        {activeTab === 'PLAYERS' && (
          <div className="flex flex-wrap items-center gap-2.5 text-sm w-full sm:w-auto">
            <span className="text-slate-400 font-medium">Franchise Filter:</span>
            <select
              value={selectedFranchiseFilter}
              onChange={(e) => setSelectedFranchiseFilter(e.target.value)}
              className="flex-1 min-w-0 sm:flex-none px-4 py-2 rounded-none bg-[var(--kreeda-surface)] border border-black/10 dark:border-white/15 text-[var(--kreeda-text-primary)] text-sm focus:outline-none focus:border-accent"
            >
              <option value="all">All 8 Franchises</option>
              {FRANCHISES_DATA.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Search & Status Filter Strip */}
      <div className="glass-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border border-black/10 dark:border-white/10 shadow-sm dark:shadow-tactile">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="w-5 h-5 text-[var(--kreeda-text-muted)] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by candidate name, application ID, or district..."
            className="w-full pl-12 pr-4 py-2.5 rounded-none bg-[var(--kreeda-surface)] border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)] placeholder-[var(--kreeda-text-muted)] text-sm focus:outline-none focus:border-accent"
          />
        </div>

        {activeTab === 'PLAYERS' && (
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {['ALL', 'UNDER_REVIEW', 'VERIFIED', 'TRIAL_SCHEDULED', 'SHORTLISTED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-2 rounded-none text-xs font-bold transition ${
                  statusFilter === st
                    ? 'bg-accent text-[#070B14] font-black'
                    : 'text-slate-300 hover:text-white bg-white/5'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TABLE 1: Players Management */}
      {activeTab === 'PLAYERS' && (
        <div className="glass-card overflow-hidden border-2 border-accent/20 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-white/[0.04] border-b border-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider">
                  <th className="p-4">App ID</th>
                  <th className="p-4">Applicant Name</th>
                  <th className="p-4">District &amp; State</th>
                  <th className="p-4">Assigned Franchise</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {filteredPlayers.map((app) => (
                  <tr key={app.applicationId} className="hover:bg-white/[0.03] transition">
                    <td className="p-4 font-mono font-bold text-accent-ink whitespace-nowrap">
                      {app.applicationId}
                    </td>
                    <td className="p-4 font-bold text-white whitespace-nowrap">
                      {app.fullName}
                      <span className="block text-xs text-slate-400 font-normal">{app.mobile}</span>
                    </td>
                    <td className="p-4 whitespace-nowrap font-medium">
                      {app.district}
                      <span className="block text-xs text-slate-400">{app.state}</span>
                    </td>
                    <td className="p-4 font-bold text-accent-ink whitespace-nowrap">
                      {app.assignedFranchiseName}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-none bg-white/5 border border-white/10 text-xs font-semibold">
                        {app.primaryRole}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-none text-xs font-black uppercase font-bebas tracking-wider ${
                        app.status === 'SHORTLISTED' ? 'bg-accent/20 text-accent-ink border border-accent/30' :
                        app.status === 'TRIAL_SCHEDULED' ? 'bg-accent/20 text-accent-ink border border-accent/40' :
                        app.status === 'VERIFIED' ? 'bg-success/20 text-success border border-success/30' :
                        'bg-slate-500/20 text-[var(--kreeda-text-muted)]'
                      }`}>
                        {app.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap space-x-1.5">
                      {app.status !== 'TRIAL_SCHEDULED' && (
                        <button
                          onClick={() => updatePlayerStatus(app.applicationId, 'TRIAL_SCHEDULED')}
                          className="px-3 py-1.5 rounded-none bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-ink text-xs font-bold transition btn-tactile"
                        >
                          Schedule Trial
                        </button>
                      )}
                      {app.status !== 'SHORTLISTED' && (
                        <button
                          onClick={() => updatePlayerStatus(app.applicationId, 'SHORTLISTED')}
                          className="px-3 py-1.5 rounded-none bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-ink text-xs font-bold transition btn-tactile"
                        >
                          Shortlist
                        </button>
                      )}
                      {app.status !== 'REJECTED' && (
                        <button
                          onClick={() => updatePlayerStatus(app.applicationId, 'REJECTED')}
                          className="px-3 py-1.5 rounded-none bg-danger/15 hover:bg-danger/25 border border-danger/30 text-danger text-xs font-bold transition btn-tactile"
                        >
                          Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TABLE 2: Creator Applications */}
      {activeTab === 'INFLUENCERS' && (
        <div className="glass-card overflow-hidden border-2 border-accent/20 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-white/[0.04] border-b border-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider">
                  <th className="p-4">App ID</th>
                  <th className="p-4">Creator Name</th>
                  <th className="p-4">Platform &amp; Handle</th>
                  <th className="p-4">Reach</th>
                  <th className="p-4">Niche</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {influencerApplications.map((inf) => (
                  <tr key={inf.applicationId} className="hover:bg-white/[0.03] transition">
                    <td className="p-4 font-mono font-bold text-accent-ink whitespace-nowrap">
                      {inf.applicationId}
                    </td>
                    <td className="p-4 font-bold text-white whitespace-nowrap">
                      {inf.fullName}
                      <span className="block text-xs text-slate-400 font-normal">{inf.mobile}</span>
                    </td>
                    <td className="p-4 whitespace-nowrap font-medium">
                      <span className="font-bold text-accent-ink">{inf.primaryPlatform}</span>
                      <span className="block text-xs text-slate-400">{inf.platformHandle}</span>
                    </td>
                    <td className="p-4 font-black text-accent-ink whitespace-nowrap">
                      {inf.followerCount}
                    </td>
                    <td className="p-4 whitespace-nowrap text-slate-300">
                      {inf.contentNiche}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-none text-xs font-black uppercase font-bebas tracking-wider ${
                        inf.status === 'SELECTED' ? 'bg-accent/25 text-accent-ink border border-accent/40' :
                        inf.status === 'VERIFIED' ? 'bg-success/20 text-success border border-success/30' :
                        'bg-slate-500/20 text-slate-300'
                      }`}>
                        {inf.status}
                      </span>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap space-x-1.5">
                      {inf.status !== 'SELECTED' && (
                        <button
                          onClick={() => updateInfluencerStatus(inf.applicationId, 'SELECTED')}
                          className="px-3 py-1.5 rounded-none bg-accent text-[#070B14] text-xs font-black uppercase font-bebas tracking-wider transition btn-tactile"
                        >
                          Accredit
                        </button>
                      )}
                      {inf.status !== 'REJECTED' && (
                        <button
                          onClick={() => updateInfluencerStatus(inf.applicationId, 'REJECTED')}
                          className="px-3 py-1.5 rounded-none bg-danger/15 hover:bg-danger/25 border border-danger/30 text-danger text-xs font-bold transition btn-tactile"
                        >
                          Decline
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TABLE 3: Tickets Sold & Gate Scans */}
      {activeTab === 'TICKETS' && (
        <div className="glass-card overflow-hidden border-2 border-accent/20 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-white/[0.04] border-b border-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider">
                  <th className="p-4">Booking ID</th>
                  <th className="p-4">Match</th>
                  <th className="p-4">Fan Name</th>
                  <th className="p-4">Stand &amp; Seats</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Turnstile Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {ticketBookings.map((tkt) => (
                  <tr key={tkt.bookingId} className="hover:bg-white/[0.03] transition">
                    <td className="p-4 font-mono font-bold text-accent-ink whitespace-nowrap">
                      {tkt.bookingId}
                    </td>
                    <td className="p-4 font-bold text-white whitespace-nowrap">
                      {tkt.team1Short} vs {tkt.team2Short}
                      <span className="block text-xs text-slate-400 font-normal">{tkt.venue}</span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {tkt.fanName}
                      <span className="block text-xs text-slate-400 font-normal">{tkt.fanMobile}</span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="font-bold text-accent-ink">{tkt.standName}</span>
                      <span className="block text-xs text-slate-300">{tkt.seats.join(', ')}</span>
                    </td>
                    <td className="p-4 font-bebas text-xl text-white whitespace-nowrap">
                      ₹{tkt.totalAmount}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-none text-xs font-black uppercase font-bebas tracking-wider ${
                        tkt.status === 'VALID' ? 'bg-success/20 text-success border border-success/30' :
                        tkt.status === 'SCANNED_ENTERED' ? 'bg-accent/20 text-accent-ink border border-accent/30' :
                        'bg-danger/20 text-danger'
                      }`}>
                        {tkt.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Turnstile QR Gate Scanner Modal */}
      <GateScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />

    </div>
  );
};
