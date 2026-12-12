const request = require('supertest');
const app = require('../app');
const db = require('./setup');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const registerAndGetToken = async (email) => {
  const res = await request(app).post('/api/auth/register').send({ name: 'Tester', email, password: 'secret123' });
  return res.body.token;
};

const sample = {
  companyName: 'Frigga Cloud Labs',
  jobRole: 'Software Developer Intern',
  jobType: 'Internship',
  location: 'Hyderabad',
  status: 'Applied',
  applicationDate: '2026-12-01',
  jobUrl: 'https://example.com/jobs/1',
};

describe('Applications API', () => {
  let token;
  let auth;
  beforeEach(async () => {
    token = await registerAndGetToken('a@example.com');
    auth = { Authorization: `Bearer ${token}` };
  });

  it('creates an application', async () => {
    const res = await request(app).post('/api/applications').set(auth).send(sample);
    expect(res.status).toBe(201);
    expect(res.body.application.companyName).toBe(sample.companyName);
    expect(res.body.application.userId).toBeDefined();
  });

  it('rejects invalid application data with 400', async () => {
    const res = await request(app).post('/api/applications').set(auth)
      .send({ companyName: '', status: 'Hired', jobUrl: 'not a url' });
    expect(res.status).toBe(400);
  });

  it('fetches, searches, filters and sorts applications', async () => {
    await request(app).post('/api/applications').set(auth).send(sample);
    await request(app).post('/api/applications').set(auth)
      .send({ ...sample, companyName: 'Acme', status: 'Interview', applicationDate: '2026-11-01' });

    const all = await request(app).get('/api/applications').set(auth);
    expect(all.status).toBe(200);
    expect(all.body.count).toBe(2);
    expect(all.body.applications[0].companyName).toBe('Frigga Cloud Labs'); // newest first

    const oldest = await request(app).get('/api/applications?sort=oldest').set(auth);
    expect(oldest.body.applications[0].companyName).toBe('Acme');

    const filtered = await request(app).get('/api/applications?status=Interview').set(auth);
    expect(filtered.body.count).toBe(1);

    const searched = await request(app).get('/api/applications?search=frigga').set(auth);
    expect(searched.body.count).toBe(1);
  });

  it('gets one application by id', async () => {
    const created = await request(app).post('/api/applications').set(auth).send(sample);
    const res = await request(app).get(`/api/applications/${created.body.application._id}`).set(auth);
    expect(res.status).toBe(200);
    expect(res.body.application.jobRole).toBe(sample.jobRole);
  });

  it('updates an application including interview rounds', async () => {
    const created = await request(app).post('/api/applications').set(auth).send(sample);
    const id = created.body.application._id;
    const res = await request(app).put(`/api/applications/${id}`).set(auth)
      .send({ status: 'Interview', interviews: [{ round: 'Technical round 1', notes: 'Asked about REST' }] });
    expect(res.status).toBe(200);
    expect(res.body.application.status).toBe('Interview');
    expect(res.body.application.interviews).toHaveLength(1);
  });

  it('deletes an application', async () => {
    const created = await request(app).post('/api/applications').set(auth).send(sample);
    const id = created.body.application._id;
    const del = await request(app).delete(`/api/applications/${id}`).set(auth);
    expect(del.status).toBe(200);
    const after = await request(app).get(`/api/applications/${id}`).set(auth);
    expect(after.status).toBe(404);
  });

  it('returns 400 for an invalid id and 404 for a missing record', async () => {
    const bad = await request(app).get('/api/applications/123').set(auth);
    expect(bad.status).toBe(400);
    const missing = await request(app).get('/api/applications/507f1f77bcf86cd799439011').set(auth);
    expect(missing.status).toBe(404);
  });

  it('blocks unauthenticated access with 401', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
    const stats = await request(app).get('/api/dashboard/stats');
    expect(stats.status).toBe(401);
  });

  it('prevents a user from reading, updating or deleting another user\'s application', async () => {
    const created = await request(app).post('/api/applications').set(auth).send(sample);
    const id = created.body.application._id;
    const otherAuth = { Authorization: `Bearer ${await registerAndGetToken('b@example.com')}` };

    expect((await request(app).get(`/api/applications/${id}`).set(otherAuth)).status).toBe(404);
    expect((await request(app).put(`/api/applications/${id}`).set(otherAuth).send({ status: 'Rejected' })).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${id}`).set(otherAuth)).status).toBe(404);
    const list = await request(app).get('/api/applications').set(otherAuth);
    expect(list.body.count).toBe(0);
  });

  it('ignores a userId sent in the body (cannot assign to another user)', async () => {
    const res = await request(app).post('/api/applications').set(auth)
      .send({ ...sample, userId: '507f1f77bcf86cd799439011' });
    expect(res.status).toBe(201);
    expect(res.body.application.userId).not.toBe('507f1f77bcf86cd799439011');
  });

  it('returns dashboard stats for the current user', async () => {
    await request(app).post('/api/applications').set(auth).send(sample);
    await request(app).post('/api/applications').set(auth).send({ ...sample, status: 'Selected' });
    const res = await request(app).get('/api/dashboard/stats').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.stats.total).toBe(2);
    expect(res.body.stats.applied).toBe(1);
    expect(res.body.stats.selected).toBe(1);
    expect(res.body.stats.monthly).toHaveLength(6);
    expect(res.body.stats.recent).toHaveLength(2);
  });
});
