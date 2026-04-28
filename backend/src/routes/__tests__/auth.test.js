import express from 'express'
import request from 'supertest'

jest.mock('../../db.js', () => ({
  __esModule: true,
  default: { oneOrNone: jest.fn(), none: jest.fn() },
}))
jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed_pw'),
  compare: jest.fn(),
}))
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn().mockReturnValue('mock_token'),
}))

import db from '../../db.js'
import bcrypt from 'bcryptjs'
import authRouter from '../auth.js'

const app = express()
app.use(express.json())
app.use(authRouter)

beforeEach(() => jest.clearAllMocks())

describe('POST /register', () => {
  it('crée un utilisateur - 201', async () => {
    db.oneOrNone.mockResolvedValueOnce(null) // email non existant
    db.none.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/register')
      .send({ email: 'new@test.fr', password: 'pass123', name: 'Alice' })
    expect(res.status).toBe(201)
    expect(res.body.data).toHaveProperty('user_uuid')
  })

  it('email déjà utilisé - 400', async () => {
    db.oneOrNone.mockResolvedValueOnce({ user_uuid: 'existing' })
    const res = await request(app)
      .post('/register')
      .send({ email: 'exist@test.fr', password: 'pass', name: 'Bob' })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/déjà utilisé/)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/register')
      .send({ email: 'err@test.fr', password: 'pass', name: 'Err' })
    expect(res.status).toBe(500)
  })
})

describe('POST /login', () => {
  it('connexion réussie - 200', async () => {
    db.oneOrNone.mockResolvedValueOnce({ user_uuid: 'u1', user_email: 'u@t.fr', user_pwd: 'hashed', user_name: 'Alice' })
    bcrypt.compare.mockResolvedValueOnce(true)
    const res = await request(app)
      .post('/login')
      .send({ email: 'u@t.fr', password: 'pass123' })
    expect(res.status).toBe(200)
    expect(res.body.message).toMatch(/succès/)
  })

  it('utilisateur introuvable - 400', async () => {
    db.oneOrNone.mockResolvedValueOnce(null)
    const res = await request(app)
      .post('/login')
      .send({ email: 'unknown@t.fr', password: 'pass' })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/non trouvé/)
  })

  it('mauvais mot de passe - 400', async () => {
    db.oneOrNone.mockResolvedValueOnce({ user_uuid: 'u1', user_email: 'u@t.fr', user_pwd: 'hashed', user_name: 'Alice' })
    bcrypt.compare.mockResolvedValueOnce(false)
    const res = await request(app)
      .post('/login')
      .send({ email: 'u@t.fr', password: 'wrong' })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/Mauvais/)
  })

  it('erreur serveur - 500', async () => {
    db.oneOrNone.mockRejectedValueOnce(new Error('DB down'))
    const res = await request(app)
      .post('/login')
      .send({ email: 'u@t.fr', password: 'pass' })
    expect(res.status).toBe(500)
  })
})

describe('POST /logout', () => {
  it('déconnecte l\'utilisateur - 200', async () => {
    const res = await request(app).post('/logout')
    expect(res.status).toBe(200)
    expect(res.body.message).toMatch(/déconnecté/)
  })
})
