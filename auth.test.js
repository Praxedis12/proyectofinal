const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Auth API', () => {

  it('Debe registrar un usuario', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Luis',
        email: 'luis@test.com',
        password: '123456',
        rol: 'admin'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.mensaje).toBe('Usuario registrado correctamente');
  });

  it('No debe registrar usuario con email repetido', async () => {

    await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Luis',
        email: 'repetido@test.com',
        password: '123456',
        rol: 'admin'
      });

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Luis',
        email: 'repetido@test.com',
        password: '123456',
        rol: 'admin'
      });

    expect(res.statusCode).toBe(400);
  });

  it('Debe hacer login y devolver token', async () => {

    await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Luis2',
        email: 'luis2@test.com',
        password: '123456',
        rol: 'admin'
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'luis2@test.com',
        password: '123456'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('No debe permitir login con contraseña incorrecta', async () => {

    await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Luis3',
        email: 'luis3@test.com',
        password: '123456',
        rol: 'admin'
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'luis3@test.com',
        password: 'incorrecta'
      });

    expect(res.statusCode).toBe(401);
  });

});