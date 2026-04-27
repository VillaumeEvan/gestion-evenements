import express from 'express'
import request from 'supertest'
import pgPromise from 'pg-promise'

jest.mock('../../db.js', () => ({
  __esModule: true,
  default: {
    one: jest.fn(),
    none: jest.fn(),
    manyOrNone: jest.fn(),
  },
}))

import db from '../../db.js'
import { router } from '../roleRequests.js'

const app = express()
app.use(express.json())
app.use(router)

const makeQRE = () => {
  const err = Object.create(pgPromise.errors.QueryResultError.prototype)
  err.message = 'No data returned from the query.'
  return err
}

beforeEach(() => jest.clearAllMocks())

// ─── GET /api/user/:userUuid/request ───

describe('GET /api/user/:userUuid/request', () => {
  it('retourne les requêtes de l\'utilisateur - 200', async () => {
    db.one.mockResolvedValueOnce({ user_uuid: 'u1' })
    db.manyOrNone
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
    const res = await request(app).get('/api/user/u1/request')
    expect(res.status).toBe(200)
    expect(res.body.data).toBeDefined()
  })

  it('utilisateur introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/user/unknown/request')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/user/u1/request')
    expect(res.status).toBe(500)
  })
})

// ─── GET /api/event/:eventId/request ───

describe('GET /api/event/:eventId/request', () => {
  it('retourne les requêtes de l\'event - 200', async () => {
    db.one.mockResolvedValueOnce({ event_id: 1 })
    db.manyOrNone
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
    const res = await request(app).get('/api/event/1/request')
    expect(res.status).toBe(200)
    expect(res.body.data).toBeDefined()
  })

  it('event introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/event/999/request')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/event/1/request')
    expect(res.status).toBe(500)
  })
})

// ─── GET /api/channel/:channelId/request ───

describe('GET /api/channel/:channelId/request', () => {
  it('retourne les requêtes du channel - 200', async () => {
    db.one.mockResolvedValueOnce({ channel_id: 1 })
    db.manyOrNone.mockResolvedValueOnce([{ request_id: 1 }])
    const res = await request(app).get('/api/channel/1/request')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
  })

  it('channel introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/channel/999/request')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/channel/1/request')
    expect(res.status).toBe(500)
  })
})

// ─── POST /api/event/:eventId/eventRequest/:requesterUuid ───

describe('POST /api/event/:eventId/eventRequest/:requesterUuid', () => {
  it('crée une demande d\'invitation event - 204', async () => {
    db.one.mockResolvedValueOnce({ user_uuid: 'req', user_role: 'manager' })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/api/event/1/eventRequest/req')
      .send({ receiver_uuid: 'rcv', user_role: 'member' })
    expect(res.status).toBe(204)
  })

  it('requester non manager - 422', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .post('/api/event/1/eventRequest/not-manager')
      .send({ receiver_uuid: 'rcv', user_role: 'member' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/not manager/)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/api/event/1/eventRequest/req')
      .send({ receiver_uuid: 'rcv', user_role: 'member' })
    expect(res.status).toBe(500)
  })
})

// ─── POST /api/channel/:channelId/requests/:requesterUuid ───

describe('POST /api/channel/:channelId/requests/:requesterUuid', () => {
  it('crée une demande d\'invitation channel - 204', async () => {
    db.one.mockResolvedValueOnce({ user_uuid: 'req', user_role: 'manager' })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/api/channel/1/requests/req')
      .send({ receiver_uuid: 'rcv', user_role: 'member' })
    expect(res.status).toBe(204)
  })

  it('requester non manager du channel - 422', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .post('/api/channel/1/requests/not-manager')
      .send({ receiver_uuid: 'rcv', user_role: 'member' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/not manager/)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/api/channel/1/requests/req')
      .send({ receiver_uuid: 'rcv', user_role: 'member' })
    expect(res.status).toBe(500)
  })
})
