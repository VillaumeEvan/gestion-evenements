import { describe, it, expect, vi, afterEach } from 'vitest'
import { saveOtp, verifyOtp } from './otp-store'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('verifyOtp', () => {
  it('returns true for correct code', () => {
    saveOtp('correct@example.com', '111111')
    expect(verifyOtp('correct@example.com', '111111')).toBe(true)
  })

  it('returns false for wrong code', () => {
    saveOtp('wrong@example.com', '111111')
    expect(verifyOtp('wrong@example.com', '999999')).toBe(false)
  })

  it('returns false for unknown email', () => {
    expect(verifyOtp('ghost@example.com', '123456')).toBe(false)
  })

  it('normalizes email to lowercase', () => {
    saveOtp('Upper@Example.COM', '222222')
    expect(verifyOtp('upper@example.com', '222222')).toBe(true)
  })

  it('trims whitespace from code', () => {
    saveOtp('trim@example.com', '333333')
    expect(verifyOtp('trim@example.com', '  333333  ')).toBe(true)
  })

  it('is single-use: second verify returns false', () => {
    saveOtp('once@example.com', '444444')
    expect(verifyOtp('once@example.com', '444444')).toBe(true)
    expect(verifyOtp('once@example.com', '444444')).toBe(false)
  })

  it('returns false for expired OTP', () => {
    const now = Date.now()
    saveOtp('expired@example.com', '555555')
    vi.spyOn(Date, 'now').mockReturnValue(now + 11 * 60 * 1000)
    expect(verifyOtp('expired@example.com', '555555')).toBe(false)
  })
})
