import express from 'express'
import request from 'supertest'
import pgPromise from 'pg-promise'

jest.mock('../../db.js', () => ({
  __esModule: true,
  default: {
    one: jest.fn(),
    none: jest.fn(),
    oneOrNone: jest.fn(),
  },
}))

import db from '../../db.js'
import router from '../role.js'

const app = express()
app.use(express.json())
app.use(router)

const makeQRE = () => {
  const err = Object.create(pgPromise.errors.QueryResultError.prototype)
  err.message = 'No data returned from the query.'
  return err
}

beforeEach(() => jest.clearAllMocks())

// ─── POST /api/event/:eventId/promotion/:receiverUuid ───

describe('POST /api/event/:eventId/promotion/:receiverUuid', () => {
  it('ajoute un membre à l\'event - 204', async () => {
    db.one.mockResolvedValueOnce({ user_uuid: 'req', user_role: 'owner' })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'member' })
    expect(res.status).toBe(204)
  })

  it('rôle invalide (owner) - 422', async () => {
    const res = await request(app)
      .post('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'owner' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/Unhautorised/)
  })

  it('requester non propriétaire - 422', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .post('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'not-owner', user_role: 'member' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/not owner/)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'member' })
    expect(res.status).toBe(500)
  })
})

// ─── POST /api/channel/:channelId/promotion/:receiverUuid ───

describe('POST /api/channel/:channelId/promotion/:receiverUuid', () => {
  it('ajoute un membre au channel - 204', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1, event_id: 10 })
      .mockResolvedValueOnce({ event_role: 'owner', channel_role: null })
      .mockResolvedValueOnce({ user_uuid: 'receiver' })
    db.none.mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'owner', user_role: 'member' })
    expect(res.status).toBe(204)
  })

  it('rôle invalide - 422', async () => {
    const res = await request(app)
      .post('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'admin' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/Unauthorized/)
  })

  it('channel introuvable - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app)
      .post('/api/channel/999/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'member' })
    expect(res.status).toBe(404)
  })

  it('requester sans droits - 422', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1, event_id: 10 })
      .mockResolvedValueOnce({ event_role: 'member', channel_role: 'member' })
    const res = await request(app)
      .post('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'member', user_role: 'member' })
    expect(res.status).toBe(422)
  })

  it('channel manager ne peut pas assigner manager - 422', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1, event_id: 10 })
      .mockResolvedValueOnce({ event_role: 'member', channel_role: 'manager' })
    const res = await request(app)
      .post('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'ch-manager', user_role: 'manager' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/owner can assign/)
  })

  it('receiver inexistant - 404', async () => {
    db.oneOrNone
      .mockResolvedValueOnce({ channel_id: 1, event_id: 10 })
      .mockResolvedValueOnce({ event_role: 'owner', channel_role: null })
      .mockResolvedValueOnce(null)
    const res = await request(app)
      .post('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'owner', user_role: 'member' })
    expect(res.status).toBe(404)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'member' })
    expect(res.status).toBe(500)
  })
})

// ─── PUT /api/event/:eventId/promotion/:receiverUuid ───

describe('PUT /api/event/:eventId/promotion/:receiverUuid', () => {
  it('modifie le rôle d\'un membre - 204', async () => {
    db.one.mockResolvedValueOnce({ user_uuid: 'req', user_role: 'owner' })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .put('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'manager' })
    expect(res.status).toBe(204)
  })

  it('rôle invalide - 422', async () => {
    const res = await request(app)
      .put('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'owner' })
    expect(res.status).toBe(422)
  })

  it('requester non owner ou receiver non membre - 422', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .put('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'not-owner', user_role: 'member' })
    expect(res.status).toBe(422)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .put('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'member' })
    expect(res.status).toBe(500)
  })
})

// ─── PUT /api/channel/:channelId/promotion/:receiverUuid ───

describe('PUT /api/channel/:channelId/promotion/:receiverUuid', () => {
  it('modifie le rôle dans un channel - 204', async () => {
    db.oneOrNone.mockResolvedValueOnce({
      event_role: 'owner',
      requester_channel_role: 'manager',
      receiver_channel_role: 'member',
    })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .put('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'owner', user_role: 'member' })
    expect(res.status).toBe(204)
  })

  it('rôle invalide - 422', async () => {
    const res = await request(app)
      .put('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'superadmin' })
    expect(res.status).toBe(422)
  })

  it('receiver non membre du channel - 404', async () => {
    db.oneOrNone.mockResolvedValueOnce({
      event_role: 'owner',
      requester_channel_role: 'manager',
      receiver_channel_role: null,
    })
    const res = await request(app)
      .put('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'owner', user_role: 'member' })
    expect(res.status).toBe(404)
  })

  it('requester sans droits - 422', async () => {
    db.oneOrNone.mockResolvedValueOnce({
      event_role: 'member',
      requester_channel_role: 'member',
      receiver_channel_role: 'member',
    })
    const res = await request(app)
      .put('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'member', user_role: 'member' })
    expect(res.status).toBe(422)
  })

  it('channel manager ne peut pas promouvoir manager - 422', async () => {
    db.oneOrNone.mockResolvedValueOnce({
      event_role: 'member',
      requester_channel_role: 'manager',
      receiver_channel_role: 'member',
    })
    const res = await request(app)
      .put('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'ch-mgr', user_role: 'manager' })
    expect(res.status).toBe(422)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .put('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'req', user_role: 'member' })
    expect(res.status).toBe(500)
  })
})

// ─── DELETE /api/event/:eventId/promotion/:receiverUuid ───

describe('DELETE /api/event/:eventId/promotion/:receiverUuid', () => {
  it('retire un membre de l\'event - 204', async () => {
    db.one.mockResolvedValueOnce({ user_uuid: 'req', user_role: 'owner' })
    db.none.mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined)
    const res = await request(app)
      .delete('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'req' })
    expect(res.status).toBe(204)
  })

  it('requester non propriétaire - 422', async () => {
    db.one.mockRejectedValueOnce(makeQRE())
    const res = await request(app)
      .delete('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'not-owner' })
    expect(res.status).toBe(422)
  })

  it('erreur serveur - 500', async () => {
    db.one.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .delete('/api/event/1/promotion/receiver')
      .send({ requester_uuid: 'req' })
    expect(res.status).toBe(500)
  })
})

// ─── DELETE /api/channel/:channelId/promotion/:receiverUuid ───

describe('DELETE /api/channel/:channelId/promotion/:receiverUuid', () => {
  it('retire un membre du channel - 204', async () => {
    db.oneOrNone.mockResolvedValueOnce({
      event_role: 'owner',
      requester_channel_role: 'manager',
      receiver_channel_role: 'member',
    })
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .delete('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'owner' })
    expect(res.status).toBe(204)
  })

  it('requester sans droits - 422', async () => {
    db.oneOrNone.mockResolvedValueOnce({
      event_role: 'member',
      requester_channel_role: 'member',
      receiver_channel_role: 'member',
    })
    const res = await request(app)
      .delete('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'member' })
    expect(res.status).toBe(422)
  })

  it('channel manager ne peut pas retirer manager - 422', async () => {
    db.oneOrNone.mockResolvedValueOnce({
      event_role: 'member',
      requester_channel_role: 'manager',
      receiver_channel_role: 'manager',
    })
    const res = await request(app)
      .delete('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'ch-mgr' })
    expect(res.status).toBe(422)
    expect(res.body.details).toMatch(/owner can remove/)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .delete('/api/channel/1/promotion/receiver')
      .send({ requester_uuid: 'req' })
    expect(res.status).toBe(500)
  })
})
