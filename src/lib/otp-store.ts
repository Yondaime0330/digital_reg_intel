// lib/otp-store.ts
export type OtpData = { otp: string; expiresAt: number };

export const otpStore: Record<string, OtpData> = {};
