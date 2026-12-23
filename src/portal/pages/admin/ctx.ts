import { createContext, useContext } from 'react';

export interface Me { id: string; email: string; name: string; role: 'admin' | 'main_admin'; adminType?: string }
export interface Stats { enquiries: Record<string, Record<string, number>>; players?: Record<string, number> }
export interface AdminCtx { me: Me; stats: Stats | null; reloadStats: () => void }
export const AdminContext = createContext<AdminCtx | null>(null);
export const useAdmin = () => { const c = useContext(AdminContext); if (!c) throw new Error('outside admin'); return c; };

export const ADMIN_TYPES: { value: string; label: string }[] = [
  { value: 'player_ops', label: 'Player operations' }, { value: 'franchise', label: 'Franchise' }, { value: 'sponsorship', label: 'Sponsorship' },
  { value: 'auction', label: 'Auction' }, { value: 'tournament', label: 'Tournament operations' }, { value: 'media', label: 'Media' },
  { value: 'finance', label: 'Finance' }, { value: 'support', label: 'Support' },
];
export const typeLabel = (t?: string) => ADMIN_TYPES.find((a) => a.value === t)?.label ?? 'Admin';
export const roleLabel = (m: Pick<Me, 'role' | 'adminType'>) => (m.role === 'main_admin' ? 'Main admin' : typeLabel(m.adminType));

export const can = {
  enquiries: (m: Me) => m.role === 'main_admin' || ['franchise', 'sponsorship', 'support'].includes(m.adminType ?? ''),
  players: (m: Me) => m.role === 'main_admin' || m.adminType === 'player_ops',
  franchises: (m: Me) => m.role === 'main_admin' || m.adminType === 'franchise',
  deals: (m: Me) => m.role === 'main_admin' || m.adminType === 'sponsorship',
  admins: (m: Me) => m.role === 'main_admin',
};
