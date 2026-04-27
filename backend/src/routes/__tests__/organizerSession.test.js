import express from 'express'
import request from 'supertest'

jest.mock('../../db.js', () => ({
  __esModule: true,
  default: { oneOrNone: jest.fn(), manyOrNone: jest.fn() },
}))

import db from '../../db.js'
import router from '../organizerSession.js'

const app = express()
app.use(express.json())
app.use(router)

beforeEach(() => jest.clearAllMocks())

describe('GET /api/organizer/session', () => {
  it('email manquant - 400', async () => {
    const res = await request(app).get('/api/organizer/session')
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/Email manquant/)
  })

  it('utilisateur introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).get('/api/organizer/session?email=unknown@test.fr')
    expect(res.status).toBe(404)
    expect(res.body.message).toMatch(/introuvable/)
  })

  it('session sans eventId, rôle staff (member) - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ user_uuid: 'u1', user_name: 'Alice', user_email: 'alice@test.fr' })
    db.manyOrNone.mockResolvedValueOnce([{ channel_id: 1 }, { channel_id: 2 }])
    const res = await request(app).get('/api/organizer/session?email=alice@test.fr')
    expect(res.status).toBe(200)
    expect(res.body.data.role).toBe('staff')
    expect(res.body.data.accessibleChannelIds).toEqual([1, 2])
  })

  it('session avec eventId, rôle owner → event_manager - 200', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ user_uuid: 'u1', user_name: 'Alice', user_email: 'alice@test.fr' })
      .mockResolvedValueOnce({ user_role: 'owner' })
    db.manyOrNone.mockResolvedValueOnce([{ channel_id: 3 }])
    const res = await request(app).get('/api/organizer/session?email=alice@test.fr&eventId=1')
    expect(res.status).toBe(200)
    expect(res.body.data.role).toBe('event_manager')
    expect(res.body.data.accessibleChannelIds).toEqual([3])
  })

  it('session avec eventId, rôle manager → channel_chief - 200', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ user_uuid: 'u1', user_name: 'Alice', user_email: 'alice@test.fr' })
      .mockResolvedValueOnce({ user_role: 'manager' })
    db.manyOrNone.mockResolvedValueOnce([])
    const res = await request(app).get('/api/organizer/session?email=alice@test.fr&eventId=1')
    expect(res.status).toBe(200)
    expect(res.body.data.role).toBe('channel_chief')
  })

  it('eventId présent mais aucun rôle (défaut member → staff) - 200', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ user_uuid: 'u1', user_name: 'Alice', user_email: 'alice@test.fr' })
      .mockResolvedValueOnce(null)
    db.manyOrNone.mockResolvedValueOnce([])
    const res = await request(app).get('/api/organizer/session?email=alice@test.fr&eventId=1')
    expect(res.status).toBe(200)
    expect(res.body.data.role).toBe('staff')
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/organizer/session?email=alice@test.fr')
    expect(res.status).toBe(500)
  })
})
