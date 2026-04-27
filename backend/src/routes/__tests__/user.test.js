import express from 'express'
import request from 'supertest'

jest.mock('../../db.js', () => ({
  __esModule: true,
  default: { manyOrNone: jest.fn(), oneOrNone: jest.fn() },
}))

import db from '../../db.js'
import userRouter from '../user.js'

const app = express()
app.use(express.json())
app.use(userRouter)

beforeEach(() => jest.clearAllMocks())

describe('GET /', () => {
  it('retourne tous les utilisateurs - 200', async () => {
    db.manyOrNone.mockResolvedValueOnce([{ user_uuid: 'u1', user_name: 'Alice' }])
    const res = await request(app).get('/')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toHaveLength(1)
  })

  it('erreur serveur - 500', async () => {
    db.manyOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/')
    expect(res.status).toBe(500)
  })
})

describe('GET /:userId/channel', () => {
  it('retourne les channels d\'un utilisateur - 200', async () => {
    db.manyOrNone.mockResolvedValueOnce([{ channel_id: 1, channel_name: 'Logistique' }])
    const res = await request(app).get('/user-uuid-1/channel')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toHaveLength(1)
  })

  it('erreur serveur - 500', async () => {
    db.manyOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/user-uuid-1/channel')
    expect(res.status).toBe(500)
  })
})

describe('GET /:userId/event', () => {
  it('retourne les events d\'un utilisateur - 200', async () => {
    db.manyOrNone.mockResolvedValueOnce([{ event_id: 1, event_name: 'Conf' }])
    const res = await request(app).get('/user-uuid-1/event')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.count).toBe(1)
  })

  it('erreur serveur - 500', async () => {
    db.manyOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/user-uuid-1/event')
    expect(res.status).toBe(500)
  })
})

describe('POST /:userId', () => {
  it('retourne les détails d\'un utilisateur - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ user_uuid: 'u1', user_name: 'Alice' })
    const res = await request(app).post('/u1').send({})
    expect(res.status).toBe(200)
    expect(res.body.user.user_uuid).toBe('u1')
  })

  it('utilisateur introuvable - 400', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).post('/unknown').send({})
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/non trouvé/)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).post('/u1').send({})
    expect(res.status).toBe(500)
  })
})
