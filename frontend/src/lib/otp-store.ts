const otpStore = new Map<string, { code: string; expiresAt: number }>();

export function saveOtp(email: string, code: string) {
  // Normalize email to lowercase for consistency
  const normalizedEmail = email.toLowerCase().trim();
  otpStore.set(normalizedEmail, {
    code: code.trim(),
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
  });
}

export function verifyOtp(email: string, code: string): boolean {
  // Normalize email and code
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedCode = code.trim();
  
  const entry = otpStore.get(normalizedEmail);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    otpStore.delete(normalizedEmail);
    return false;
  }
  // Compare trimmed codes
  if (entry.code !== normalizedCode) {
    console.log(`OTP mismatch: expected "${entry.code}", got "${normalizedCode}"`);
    return false;
  }
  otpStore.delete(normalizedEmail);
  return true;
}