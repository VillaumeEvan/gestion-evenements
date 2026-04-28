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
import { router } from '../guestRegistration.js'

const app = express()
app.use(express.json())
app.use(router)

const makeQRE = () => {
  const err = Object.create(pgPromise.errors.QueryResultError.prototype)
  err.message = 'No data returned from the query.'
  return err
}

beforeEach(() => jest.clearAllMocks())

// ─────────────── POST /api/guest/ ───────────────

describe('POST /api/guest/', () => {
  it('crée un invité - 201', async () => {
    db.none
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/api/guest/')
      .send({ guest_email: 'test@example.com', guest_name: 'Alice', guest_surname: 'Test' })
    expect(res.status).toBe(201)
    expect(res.body.data).toHaveProperty('guest_uuid')
  })

  it('email déjà utilisé - 400', async () => {
    db.none.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .post('/api/guest/')
      .send({ guest_email: 'dup@example.com', guest_name: 'Alice', guest_surname: 'Test' })
    expect(res.status).toBe(400)
    expect(res.body.details).toMatch(/already exists/)
  })

  it('données manquantes (guest_name null) - 422', async () => {
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/api/guest/')
      .send({ guest_email: 'test@example.com', guest_name: null, guest_surname: 'Test' })
    expect(res.status).toBe(422)
  })

  it('erreur serveur non-QRE - 500', async () => {
    db.none.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/api/guest/')
      .send({ guest_email: 'test@example.com', guest_name: 'A', guest_surname: 'B' })
    expect(res.status).toBe(500)
  })
})

// ─────────────── GET /api/guest/:uuid ───────────────

describe('GET /api/guest/:uuid', () => {
  it('retourne le guest - 200', async () => {
    const guest = { guest_uuid: 'uuid-123', guest_email: 'a@b.com', guest_name: 'A', guest_surname: 'B' }
    db.one.mockResolvedValueOnce(guest)
    const res = await request(app).get('/api/guest/uuid-123')
    expect(res.status).toBe(200)
    expect(res.body.data.guest_uuid).toBe('uuid-123')
  })

  it('uuid inconnu - 400', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/guest/wrong-uuid')
    expect(res.status).toBe(400)
    expect(res.body.details).toMatch(/does not exists/)
  })

  it('erreur serveur non-QRE - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/guest/uuid-123')
    expect(res.status).toBe(500)
  })
})

// ─────────────── PUT /api/guest/:uuid ───────────────

describe('PUT /api/guest/:uuid', () => {
  it('met à jour le guest - 204', async () => {
    db.one.mockResolvedValueOnce({ guest_uuid: 'uuid-123' })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .put('/api/guest/uuid-123')
      .send({ guest_name: 'New', guest_surname: 'Name' })
    expect(res.status).toBe(204)
  })

  it('guest introuvable - 422', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .put('/api/guest/unknown')
      .send({ guest_name: 'X', guest_surname: 'Y' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/does not exists/)
  })

  it('erreur serveur non-QRE - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .put('/api/guest/uuid-123')
      .send({ guest_name: 'X', guest_surname: 'Y' })
    expect(res.status).toBe(500)
  })
})

// ─────────────── DELETE /api/guest/:uuid ───────────────

describe('DELETE /api/guest/:uuid', () => {
  it('supprime le guest - 204', async () => {
    db.one.mockResolvedValueOnce({ guest_uuid: 'uuid-123' })
    db.none
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
    const res = await request(app).delete('/api/guest/uuid-123')
    expect(res.status).toBe(204)
  })

  it('guest introuvable - 422', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).delete('/api/guest/unknown')
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/does not exists/)
  })

  it('erreur serveur non-QRE - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).delete('/api/guest/uuid-123')
    expect(res.status).toBe(500)
  })
})

// ─────────────── POST /api/event/:id/registration/:guestUuid ───────────────

describe('POST /api/event/:eventId/registration/:guestUuid', () => {
  it('crée une inscription - 201', async () => {
    db.one
      .mockResolvedValueOnce({ event_id: 1, guest_uuid: 'uuid-1' })
      .mockResolvedValueOnce({ registration_id: 42 })
    const res = await request(app)
      .post('/api/event/1/registration/uuid-1')
      .send({ registration_doc_path: 'doc.pdf', registration_message: 'ok' })
    expect(res.status).toBe(201)
    expect(res.body.data.registration_id).toBe(42)
  })

  it('event ou guest introuvable - 400', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .post('/api/event/99999/registration/uuid-1')
      .send({ registration_doc_path: 'doc.pdf', registration_message: 'ok' })
    expect(res.status).toBe(400)
    expect(res.body.details).toMatch(/does not exists/)
  })

  it('erreur serveur non-QRE - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/api/event/1/registration/uuid-1')
      .send({ registration_doc_path: 'doc.pdf', registration_message: 'ok' })
    expect(res.status).toBe(500)
  })

  it('erreur interne INSERT - 500', async () => {
    db.one
      .mockResolvedValueOnce({ event_id: 1, guest_uuid: 'uuid-1' })
      .mockRejectedValueOnce(new Error('INSERT failed'))
    const res = await request(app)
      .post('/api/event/1/registration/uuid-1')
      .send({ registration_doc_path: 'doc.pdf', registration_message: 'ok' })
    expect(res.status).toBe(500)
  })
})

// ─────────────── PUT /api/registration/:id ───────────────

describe('PUT /api/registration/:registrationId', () => {
  it('met à jour le statut - 204', async () => {
    db.one.mockResolvedValueOnce({ registration_id: 42 })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .put('/api/registration/42')
      .send({ registration_status: 'refused' })
    expect(res.status).toBe(204)
  })

  it('inscription introuvable - 400', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .put('/api/registration/999999')
      .send({ registration_status: 'confirmed' })
    expect(res.status).toBe(400)
    expect(res.body.details).toMatch(/does not exists/)
  })

  it('erreur serveur non-QRE - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .put('/api/registration/42')
      .send({ registration_status: 'confirmed' })
    expect(res.status).toBe(500)
  })

  it('erreur interne UPDATE - 500', async () => {
    db.one.mockResolvedValueOnce({ registration_id: 42 })
    db.none.mockRejectedValueOnce(new Error('UPDATE failed'))
    const res = await request(app)
      .put('/api/registration/42')
      .send({ registration_status: 'refused' })
    expect(res.status).toBe(500)
  })
})

// ─────────────── POST /api/registration/:id (participation) ───────────────

describe('POST /api/registration/:registrationId (participation)', () => {
  it('crée la participation - 204', async () => {
    db.one.mockResolvedValueOnce({ registration_id: 42 })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/api/registration/42')
      .send({ participation_rating: 5, participation_comment: 'super' })
    expect(res.status).toBe(204)
  })

  it('inscription introuvable - 400', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .post('/api/registration/999999')
      .send({ participation_rating: 1, participation_comment: 'non' })
    expect(res.status).toBe(400)
    expect(res.body.details).toMatch(/does not exists/)
  })

  it('erreur serveur non-QRE - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/api/registration/42')
      .send({ participation_rating: 5, participation_comment: 'ok' })
    expect(res.status).toBe(500)
  })

  it('erreur interne INSERT participation - 500', async () => {
    db.one.mockResolvedValueOnce({ registration_id: 42 })
    db.none.mockRejectedValueOnce(new Error('INSERT failed'))
    const res = await request(app)
      .post('/api/registration/42')
      .send({ participation_rating: 5, participation_comment: 'ok' })
    expect(res.status).toBe(500)
  })
})

// ─────────────── GET /api/event/:id/registration ───────────────

describe('GET /api/event/:eventId/registration', () => {
  it('retourne les inscriptions - 200', async () => {
    db.one.mockResolvedValueOnce({ event_id: 1 })
    db.manyOrNone.mockResolvedValueOnce([{ registration_id: 1 }, { registration_id: 2 }])
    const res = await request(app).get('/api/event/1/registration')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(2)
  })

  it('event introuvable - 400', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/event/99999/registration')
    expect(res.status).toBe(400)
    expect(res.body.details).toMatch(/does not exists/)
  })

  it('erreur serveur non-QRE - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/event/1/registration')
    expect(res.status).toBe(500)
  })

  it('erreur interne manyOrNone - 500', async () => {
    db.one.mockResolvedValueOnce({ event_id: 1 })
    db.manyOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/event/1/registration')
    expect(res.status).toBe(500)
  })
})

// ─────────────── GET /api/event/:id/participation ───────────────

describe('GET /api/event/:eventId/participation', () => {
  it('retourne les participations - 200', async () => {
    db.one.mockResolvedValueOnce({ event_id: 1 })
    db.manyOrNone.mockResolvedValueOnce([{ participation_rating: 5 }])
    const res = await request(app).get('/api/event/1/participation')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
  })

  it('event introuvable - 400', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/event/99999/participation')
    expect(res.status).toBe(400)
    expect(res.body.details).toMatch(/does not exists/)
  })

  it('erreur serveur non-QRE - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/event/1/participation')
    expect(res.status).toBe(500)
  })

  it('erreur interne manyOrNone - 500', async () => {
    db.one.mockResolvedValueOnce({ event_id: 1 })
    db.manyOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app).get('/api/event/1/participation')
    expect(res.status).toBe(500)
  })
})
