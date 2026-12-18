import { http } from '../http';
import { session } from '../session';
import type { AuthResultDto, AuthUserDto, OtpRequestDto } from '../types';

export const authApi = {
  requestOtp: (mobile: string) => http.post<OtpRequestDto>('/auth/otp/request', { mobile }, { auth: false }),

  async verifyOtp(input: {
    mobile: string;
    otp: string;
    accountType?: 'player' | 'fan' | 'brand';
    name?: string;
    email?: string;
  }): Promise<AuthResultDto> {
    const res = await http.post<AuthResultDto>('/auth/otp/verify', input, { auth: false });
    session.set(res.token, res.user);
    return res;
  },

  me: () => http.get<AuthUserDto>('/auth/me'),

  async logout() {
    try {
      await http.post('/auth/logout'); // revokes tokens server-side
    } finally {
      session.clear();
    }
  },
};
