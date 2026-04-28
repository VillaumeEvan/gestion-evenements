import express from 'express'
import request from 'supertest'

jest.mock('../../db.js', () => ({
  __esModule: true,
  default: { oneOrNone: jest.fn(), manyOrNone: jest.fn(), one: jest.fn(), none: jest.fn() },
}))

import db from '../../db.js'
import { router } from '../activity.js'

const app = express()
app.use(express.json())
app.use(router)

beforeEach(() => jest.clearAllMocks())

describe('GET /api/event/:eventId/activity', () => {
  it('retourne les activités - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ event_id: 1 })
    db.manyOrNone.mockResolvedValueOnce([{ activity_id: 1, activity_name: 'Keynote' }])
    const res = await request(app).get('/api/event/1/activity')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toHaveLength(1)
  })

  it('event introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).get('/api/event/999/activity')
    expect(res.status).toBe(404)
    expect(res.body.message).toMatch(/n'existe pas/)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/event/1/activity')
    expect(res.status).toBe(500)
  })
})

describe('GET /api/activity/:activityId', () => {
  it('retourne une activité - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ activity_id: 1, activity_name: 'Keynote' })
    const res = await request(app).get('/api/activity/1')
    expect(res.status).toBe(200)
    expect(res.body.data.activity_id).toBe(1)
  })

  it('activité introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).get('/api/activity/999')
    expect(res.status).toBe(404)
    expect(res.body.message).toMatch(/non trouvée/)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/activity/1')
    expect(res.status).toBe(500)
  })
})

describe('POST /api/event/:eventId/activity', () => {
  it('crée une activité - 201', async () => {
    db.oneOrNone.mockResolvedValueOnce({ event_id: 1 })
    db.one.mockResolvedValueOnce({ activity_id: 42, activity_name: 'Atelier' })
    const res = await request(app)
      .post('/api/event/1/activity')
      .send({ activity_name: 'Atelier', activity_description: 'desc' })
    expect(res.status).toBe(201)
    expect(res.body.data.activity_id).toBe(42)
  })

  it('activity_name manquant - 422', async () => {
    const res = await request(app)
      .post('/api/event/1/activity')
      .send({ activity_name: '   ' })
    expect(res.status).toBe(422)
    expect(res.body.message).toMatch(/obligatoire/)
  })

  it('event introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app)
      .post('/api/event/999/activity')
      .send({ activity_name: 'Atelier' })
    expect(res.status).toBe(404)
    expect(res.body.message).toMatch(/n'existe pas/)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/api/event/1/activity')
      .send({ activity_name: 'Atelier' })
    expect(res.status).toBe(500)
  })
})

describe('PUT /api/activity/:activityId', () => {
  it('met à jour une activité - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ activity_id: 1, activity_name: 'Keynote Updated' })
    const res = await request(app)
      .put('/api/activity/1')
      .send({ activity_name: 'Keynote Updated' })
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('activité introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app)
      .put('/api/activity/999')
      .send({ activity_name: 'X' })
    expect(res.status).toBe(404)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).put('/api/activity/1').send({})
    expect(res.status).toBe(500)
  })
})

describe('DELETE /api/activity/:activityId', () => {
  it('supprime une activité - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ activity_id: 1 })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app).delete('/api/activity/1')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('activité introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app).delete('/api/activity/999')
    expect(res.status).toBe(404)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).delete('/api/activity/1')
    expect(res.status).toBe(500)
  })
})
