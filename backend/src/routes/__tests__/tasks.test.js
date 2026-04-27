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
import { router } from '../tasks.js'

const app = express()
app.use(express.json())
app.use(router)

const makeQRE = () => {
  const err = Object.create(pgPromise.errors.QueryResultError.prototype)
  err.message = 'No data returned from the query.'
  return err
}

beforeEach(() => jest.clearAllMocks())

// ─────────────── GET /api/task/:taskId ───────────────

describe('GET /api/task/:taskId', () => {
  it('retourne la tâche - 200', async () => {
    db.one.mockResolvedValueOnce({ task_id: 1, task_name: 'Prep' })
    const res = await request(app).get('/api/task/1')
    expect(res.status).toBe(200)
    expect(res.body.data.task_id).toBe(1)
  })

  it('tâche introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/task/999999')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })
})

// ─────────────── GET /api/event/:eventId/task ───────────────

describe('GET /api/event/:eventId/task', () => {
  it('retourne les tâches de l\'événement - 200', async () => {
    db.one.mockResolvedValueOnce({ event_id: 1 })
    db.manyOrNone.mockResolvedValueOnce([{ task_id: 1 }, { task_id: 2 }])
    const res = await request(app).get('/api/event/1/task')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(2)
  })

  it('événement introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/event/999999/task')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })
})

// ─────────────── GET /api/channel/:channelId/task ───────────────

describe('GET /api/channel/:channelId/task', () => {
  it('retourne les tâches du channel - 200', async () => {
    db.one.mockResolvedValueOnce({ channel_id: 1 })
    db.manyOrNone.mockResolvedValueOnce([{ task_id: 10 }])
    const res = await request(app).get('/api/channel/1/task')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
  })

  it('channel introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/channel/9999/task')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })
})

// ─────────────── GET /api/user/:userUuid/task ───────────────

describe('GET /api/user/:userUuid/task', () => {
  it('retourne les tâches de l\'utilisateur - 200', async () => {
    db.one.mockResolvedValueOnce({ user_uuid: 'user-uuid-1' })
    db.manyOrNone.mockResolvedValueOnce([{ task_id: 5 }])
    const res = await request(app).get('/api/user/user-uuid-1/task')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
  })

  it('utilisateur introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/user/99999/task')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })
})

// ─────────────── GET /api/task/:taskId/assignedUser ───────────────

describe('GET /api/task/:taskId/assignedUser', () => {
  it('retourne les utilisateurs assignés - 200', async () => {
    db.one.mockResolvedValueOnce({ task_id: 1 })
    db.manyOrNone.mockResolvedValueOnce([{ user_uuid: 'u1' }, { user_uuid: 'u2' }])
    const res = await request(app).get('/api/task/1/assignedUser')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(2)
  })

  it('tâche introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).get('/api/task/9999/assignedUser')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })
})

// ─────────────── POST /api/channel/:channelId/task ───────────────

describe('POST /api/channel/:channelId/task', () => {
  it('crée une tâche - 201', async () => {
    db.one.mockResolvedValueOnce({ task_id: 42 })
    const res = await request(app)
      .post('/api/channel/1/task')
      .send({
        task_name: 'preparation',
        task_description: 'test',
        task_deadline: '2026-05-15',
        task_budget: 150,
      })
    expect(res.status).toBe(201)
    expect(res.body.data.task_id).toBe(42)
  })
})

// ─────────────── PUT /api/task/:taskId ───────────────

describe('PUT /api/task/:taskId', () => {
  it('met à jour la tâche - 204', async () => {
    db.one.mockResolvedValueOnce({ task_created_at: '2020-01-01' })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .put('/api/task/1')
      .send({ task_status: 'cancelled', task_budget: 500, task_description: 'maj', task_deadline: '2026-06-01' })
    expect(res.status).toBe(204)
  })

  it('deadline invalide (antérieure à la création) - 422', async () => {
    db.one.mockResolvedValueOnce({ task_created_at: '2030-01-01' })
    const res = await request(app)
      .put('/api/task/1')
      .send({ task_deadline: '2010-01-01' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/not conformed/)
  })

  it('tâche introuvable - 410', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .put('/api/task/999999')
      .send({ task_status: 'done' })
    expect(res.status).toBe(410)
  })
})

// ─────────────── DELETE /api/task/:taskId ───────────────

describe('DELETE /api/task/:taskId', () => {
  it('supprime la tâche - 204', async () => {
    db.one.mockResolvedValueOnce({ task_id: 1 })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app).delete('/api/task/1')
    expect(res.status).toBe(204)
  })

  it('tâche introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).delete('/api/task/999999')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })
})

// ─────────────── DELETE /api/task/:taskId/assignedUser/:userUuid ───────────────

describe('DELETE /api/task/:taskId/assignedUser/:userUuid', () => {
  it('désassigne l\'utilisateur - 204', async () => {
    db.one.mockResolvedValueOnce({ user_uuid: 'u1', task_id: 1 })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app).delete('/api/task/1/assignedUser/u1')
    expect(res.status).toBe(204)
  })

  it('assignation introuvable - 404', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app).delete('/api/task/1/assignedUser/u-unknown')
    expect(res.status).toBe(404)
    expect(res.body.details).toMatch(/does not exist/)
  })
})
