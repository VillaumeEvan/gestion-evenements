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
import router from '../channel.js'

const app = express()
app.use(express.json())
app.use(router)

beforeEach(() => jest.clearAllMocks())

describe('GET /:channelId/user', () => {
  it('retourne les membres du channel - 200', async () => {
    db.manyOrNone.mockResolvedValueOnce([{ user_uuid: 'u1', user_name: 'Alice' }])
    const res = await request(app).get('/1/user')
    expect(res.status).toBe(200)
    expect(res.body.members_count).toBe(1)
  })

  it('erreur serveur - 500', async () => {
    db.manyOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/1/user')
    expect(res.status).toBe(500)
  })
})

describe('GET /', () => {
  it('retourne tous les channels - 200', async () => {
    db.manyOrNone.mockResolvedValueOnce([{ channel_id: 1, channel_name: 'Logistique' }])
    const res = await request(app).get('/')
    expect(res.status).toBe(200)
    expect(res.body.count).toBe(1)
  })

  it('erreur serveur - 500', async () => {
    db.manyOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/')
    expect(res.status).toBe(500)
  })
})

describe('POST /:channelId/user', () => {
  it('ajoute un utilisateur - 201', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1 })
      .mockResolvedValueOnce({ user_uuid: 'u1' })
      .mockResolvedValueOnce(null)
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/1/user')
      .send({ userUuid: 'u1', role: 'member' })
    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
  })

  it('channel introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app)
      .post('/999/user')
      .send({ userUuid: 'u1', role: 'member' })
    expect(res.status).toBe(404)
    expect(res.body.message).toMatch(/n'existe pas/)
  })

  it('utilisateur introuvable - 404', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1 })
      .mockResolvedValueOnce(null)
    const res = await request(app)
      .post('/1/user')
      .send({ userUuid: 'unknown', role: 'member' })
    expect(res.status).toBe(404)
    expect(res.body.message).toMatch(/n'existe pas/)
  })

  it('utilisateur déjà membre - 400', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1 })
      .mockResolvedValueOnce({ user_uuid: 'u1' })
      .mockResolvedValueOnce({ channel_id: 1, user_uuid: 'u1' })
    const res = await request(app)
      .post('/1/user')
      .send({ userUuid: 'u1', role: 'member' })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/déjà/)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/1/user')
      .send({ userUuid: 'u1', role: 'member' })
    expect(res.status).toBe(500)
  })
})

describe('POST /', () => {
  it('crée un channel - 201', async () => {
    db.one.mockResolvedValueOnce({ channel_id: 42, channel_name: 'Logistique' })
    const res = await request(app)
      .post('/')
      .send({ name: 'Logistique', eventId: 1 })
    expect(res.status).toBe(201)
    expect(res.body.data.channel_id).toBe(42)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/')
      .send({ name: 'Logistique', eventId: 1 })
    expect(res.status).toBe(500)
  })
})

describe('DELETE /:channelId/user/:userUuid', () => {
  it('retire un utilisateur - 200', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1 })
      .mockResolvedValueOnce({ user_uuid: 'u1' })
      .mockResolvedValueOnce({ channel_id: 1, user_uuid: 'u1' })
    db.result.mockResolvedValueOnce({ rowCount: 1 })
    const res = await request(app).delete('/1/user/u1')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('channel introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).delete('/999/user/u1')
    expect(res.status).toBe(404)
  })

  it('utilisateur introuvable - 404', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1 })
      .mockResolvedValueOnce(null)
    const res = await request(app).delete('/1/user/unknown')
    expect(res.status).toBe(404)
  })

  it('utilisateur non membre - 400', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1 })
      .mockResolvedValueOnce({ user_uuid: 'u1' })
      .mockResolvedValueOnce(null)
    const res = await request(app).delete('/1/user/u1')
    expect(res.status).toBe(400)
  })

  it('rowCount zéro - 404', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1 })
      .mockResolvedValueOnce({ user_uuid: 'u1' })
      .mockResolvedValueOnce({ channel_id: 1, user_uuid: 'u1' })
    db.result.mockResolvedValueOnce({ rowCount: 0 })
    const res = await request(app).delete('/1/user/u1')
    expect(res.status).toBe(404)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).delete('/1/user/u1')
    expect(res.status).toBe(500)
  })
})

describe('DELETE /:channelId', () => {
  it('supprime un channel - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ channel_id: 1 })
    db.none.mockResolvedValueOnce(undefined)
    db.result.mockResolvedValueOnce({ rowCount: 1 })
    const res = await request(app).delete('/1')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('channel introuvable - 404', async () => {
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
