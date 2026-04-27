import express from 'express'
import request from 'supertest'

jest.mock('../../db.js', () => ({
  __esModule: true,
  default: {
    manyOrNone: jest.fn(),
    oneOrNone: jest.fn(),
    one: jest.fn(),
    none: jest.fn(),
    result: jest.fn(),
  },
}))

import db from '../../db.js'
import router from '../project.js'

const app = express()
app.use(express.json())
app.use(router)

beforeEach(() => jest.clearAllMocks())

describe('GET /all', () => {
  it('retourne tous les événements - 200', async () => {
    db.manyOrNone.mockResolvedValueOnce([{ event_id: 1, event_name: 'Conf' }])
    const res = await request(app).get('/all')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.count).toBe(1)
  })

  it('erreur serveur - 500', async () => {
    db.manyOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/all')
    expect(res.status).toBe(500)
  })
})

describe('GET /organizer/events', () => {
  it('email manquant - 400', async () => {
    const res = await request(app).get('/organizer/events')
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/Email manquant/)
  })

  it('utilisateur introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).get('/organizer/events?email=unknown@test.fr')
    expect(res.status).toBe(404)
  })

  it('retourne les events de l\'organisateur - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ user_uuid: 'u1', user_name: 'Alice', user_email: 'alice@test.fr' })
    db.manyOrNone.mockResolvedValueOnce([{ event_id: 1, event_name: 'Conf', user_role: 'owner' }])
    const res = await request(app).get('/organizer/events?email=alice@test.fr')
    expect(res.status).toBe(200)
    expect(res.body.count).toBe(1)
    expect(res.body.data[0].event_id).toBe(1)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/organizer/events?email=alice@test.fr')
    expect(res.status).toBe(500)
  })
})

describe('POST /', () => {
  it('crée un event - 201', async () => {
    db.one.mockResolvedValueOnce({ event_id: 42, event_name: 'Conf' })
    const res = await request(app)
      .post('/')
      .send({ name: 'Conf', date_start: '2026-06-01', date_end: '2026-06-02' })
    expect(res.status).toBe(201)
    expect(res.body.data.event_id).toBe(42)
  })

  it('name null - 422', async () => {
    const res = await request(app).post('/').send({ name: null })
    expect(res.status).toBe(422)
    expect(res.body.message).toMatch(/null/)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).post('/').send({ name: 'Conf' })
    expect(res.status).toBe(500)
  })
})

describe('PUT /:eventId', () => {
  it('met à jour un event - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ event_id: 1, event_name: 'Updated' })
    const res = await request(app).put('/1').send({ name: 'Updated' })
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('event introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).put('/999').send({ name: 'X' })
    expect(res.status).toBe(404)
  })

  it('date dans le passé - 422', async () => {
    const res = await request(app).put('/1').send({ date_start: '2000-01-01' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/inferior to current date/)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).put('/1').send({ name: 'Conf' })
    expect(res.status).toBe(500)
  })
})

describe('POST /:eventId/member', () => {
  it('ajoute un membre - 201', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ event_id: 1 })
      .mockResolvedValueOnce({ user_uuid: 'u1' })
      .mockResolvedValueOnce(null)
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app).post('/1/member').send({ userUuid: 'u1', role: 'member' })
    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
  })

  it('event introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).post('/999/member').send({ userUuid: 'u1', role: 'member' })
    expect(res.status).toBe(404)
  })

  it('utilisateur introuvable - 404', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ event_id: 1 })
      .mockResolvedValueOnce(null)
    const res = await request(app).post('/1/member').send({ userUuid: 'unknown', role: 'member' })
    expect(res.status).toBe(404)
  })

  it('utilisateur déjà membre - 400', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ event_id: 1 })
      .mockResolvedValueOnce({ user_uuid: 'u1' })
      .mockResolvedValueOnce({ event_id: 1, user_uuid: 'u1' })
    const res = await request(app).post('/1/member').send({ userUuid: 'u1', role: 'member' })
    expect(res.status).toBe(400)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).post('/1/member').send({ userUuid: 'u1', role: 'member' })
    expect(res.status).toBe(500)
  })
})

describe('GET /:projectId/channel', () => {
  it('retourne les channels du projet - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ event_id: 1 })
    db.manyOrNone.mockResolvedValueOnce([{ channel_id: 1 }, { channel_id: 2 }])
    const res = await request(app).get('/1/channel')
    expect(res.status).toBe(200)
    expect(res.body.count).toBe(2)
  })

  it('event introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).get('/999/channel')
    expect(res.status).toBe(404)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/1/channel')
    expect(res.status).toBe(500)
  })
})

describe('DELETE /:eventId/user', () => {
  it('retire un utilisateur de l\'event - 200', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ event_id: 1 })
      .mockResolvedValueOnce({ user_uuid: 'u1' })
      .mockResolvedValueOnce({ event_id: 1, user_uuid: 'u1' })
    db.result.mockResolvedValueOnce({ rowCount: 1 })
    const res = await request(app).delete('/1/user').send({ userUuid: 'u1' })
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('event introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).delete('/999/user').send({ userUuid: 'u1' })
    expect(res.status).toBe(404)
  })

  it('utilisateur introuvable - 404', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ event_id: 1 })
      .mockResolvedValueOnce(null)
    const res = await request(app).delete('/1/user').send({ userUuid: 'unknown' })
    expect(res.status).toBe(404)
  })

  it('utilisateur non membre - 400', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ event_id: 1 })
      .mockResolvedValueOnce({ user_uuid: 'u1' })
      .mockResolvedValueOnce(null)
    const res = await request(app).delete('/1/user').send({ userUuid: 'u1' })
    expect(res.status).toBe(400)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).delete('/1/user').send({ userUuid: 'u1' })
    expect(res.status).toBe(500)
  })
})

describe('DELETE /:eventId', () => {
  it('supprime un event - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ event_id: 1 })
    db.none
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
    db.result.mockResolvedValueOnce({ rowCount: 1 })
    const res = await request(app).delete('/1')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('event introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).delete('/999')
    expect(res.status).toBe(404)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).delete('/1')
    expect(res.status).toBe(500)
  })
})

describe('GET /:eventId', () => {
  it('retourne les infos d\'un event - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ event_id: 1, event_name: 'Conf' })
    const res = await request(app).get('/1')
    expect(res.status).toBe(200)
    expect(res.body.data.event_id).toBe(1)
  })

  it('event introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).get('/999')
    expect(res.status).toBe(404)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/1')
    expect(res.status).toBe(500)
  })
})
