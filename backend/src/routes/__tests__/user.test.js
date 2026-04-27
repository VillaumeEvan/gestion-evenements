import express from 'express'
import request from 'supertest'

jest.mock('../../db.js', () => ({
  __esModule: true,
  default: { manyOrNone: jest.fn(), oneOrNone: jest.fn() },
}))

import db from '../../db.js'
import userRouter from '../user.js'

const app = express()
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
