import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { buildBackendUrl, fetchBackendJson } from './backend'

describe('buildBackendUrl', () => {
  describe('client side (window defined)', () => {
    it('returns relative path with leading slash', () => {
      expect(buildBackendUrl('/api/health')).toBe('/api/health')
    })

    it('prepends slash when missing', () => {
      expect(buildBackendUrl('api/health')).toBe('/api/health')
    })

    it('returns empty string for empty path', () => {
      expect(buildBackendUrl('')).toBe('')
    })
  })

  describe('server side (window undefined)', () => {
    beforeEach(() => {
      vi.stubGlobal('window', undefined)
    })

    afterEach(() => {
      vi.unstubAllGlobals()
      delete process.env.BACKEND_URL
    })

    it('uses default backend URL', () => {
      expect(buildBackendUrl('/api/health')).toBe('http://localhost:8081/api/health')
    })

    it('uses BACKEND_URL env var when set', () => {
      process.env.BACKEND_URL = 'https://myserver:9000'
      expect(buildBackendUrl('/api/test')).toBe('https://myserver:9000/api/test')
    })

    it('prepends slash to path without one', () => {
      expect(buildBackendUrl('api/test')).toBe('http://localhost:8081/api/test')
    })
  })
})

describe('fetchBackendJson', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns parsed JSON on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: () => Promise.resolve('{"data":"test"}'),
    }))
    const result = await fetchBackendJson('/api/test')
    expect(result).toEqual({ data: 'test' })
  })

  it('returns null for empty response body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: () => Promise.resolve(''),
    }))
    const result = await fetchBackendJson('/api/test')
    expect(result).toBeNull()
  })

  it('throws with message from response body on error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: () => Promise.resolve('{"message":"Non autorisé"}'),
    }))
    await expect(fetchBackendJson('/api/test')).rejects.toThrow('Non autorisé')
  })

  it('throws HTTP status when no message in error response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: () => Promise.resolve(''),
    }))
    await expect(fetchBackendJson('/api/test')).rejects.toThrow('HTTP 500')
  })

  it('passes credentials include by default', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      text: () => Promise.resolve('null'),
    })
    vi.stubGlobal('fetch', mockFetch)
    await fetchBackendJson('/api/test')
    expect(mockFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ credentials: 'include' })
    )
  })
})
