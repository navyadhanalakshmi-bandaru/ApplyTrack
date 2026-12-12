const request = require('supertest');
const app = require('../app');
const db = require('./setup');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const user = { name: 'Navya', email: 'navya@example.com', password: 'secret123' };

describe('Auth API', () => {
  it('registers a new user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.user.password).toBeUndefined();
  });

  it('rejects duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
  });

  it('rejects invalid registration data with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('logs in with correct credentials', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/login').send({ email: user.email, password: user.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('rejects wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/login').send({ email: user.email, password: 'wrongpass' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('rejects unknown email with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'secret123' });
    expect(res.status).toBe(401);
  });

  it('GET /me returns the current user with a valid token', async () => {
    const reg = await request(app).post('/api/auth/register').send(user);
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${reg.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe(user.name);
  });

  it('GET /me without a token returns 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /me with a fake token returns 401', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not.a.token');
    expect(res.status).toBe(401);
  });

  it('updates profile name and changes password with current password', async () => {
    const reg = await request(app).post('/api/auth/register').send(user);
    const auth = { Authorization: `Bearer ${reg.body.token}` };
    const bad = await request(app).put('/api/users/profile').set(auth).send({ password: 'newpass123', currentPassword: 'wrong' });
    expect(bad.status).toBe(400);
    const ok = await request(app).put('/api/users/profile').set(auth)
      .send({ name: 'Navya D', password: 'newpass123', currentPassword: user.password });
    expect(ok.status).toBe(200);
    expect(ok.body.user.name).toBe('Navya D');
    const login = await request(app).post('/api/auth/login').send({ email: user.email, password: 'newpass123' });
    expect(login.status).toBe(200);
  });
});
