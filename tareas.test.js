const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongoServer;
let token;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  // Registrar usuario
  await request(app)
    .post('/api/auth/register')
    .send({
      nombre: 'Admin',
      email: 'admin@test.com',
      password: '123456',
      rol: 'admin'
    });

  // Login para obtener token
  const res = await request(app)
    .post('/api/auth/login')
    .send({
      email: 'admin@test.com',
      password: '123456'
    });

  token = res.body.token;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Rutas protegidas - Tareas', () => {

  it('No debe permitir acceso sin token', async () => {
    const res = await request(app)
      .get('/api/tareas');

    expect(res.statusCode).toBe(401);
  });

  it('No debe permitir acceso con token inválido', async () => {
    const res = await request(app)
      .get('/api/tareas')
      .set('Authorization', 'Bearer token_falso');

    expect(res.statusCode).toBe(401);
  });

  it('Debe permitir acceso con token válido', async () => {
    const res = await request(app)
      .get('/api/tareas')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
  });

});