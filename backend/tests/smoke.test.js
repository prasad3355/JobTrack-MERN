/**
 * Lightweight backend API smoke & regression test.
 * Requires the backend server to be running (defaults to http://localhost:5000).
 * Creates a single temporary record, verifies CRUD/validation/filtering/stats,
 * and deletes only that temporary record in a finally block.
 */

const assert = require('assert');

const API_ORIGIN = process.env.API_ORIGIN || 'http://localhost:5000';
const JOBS_URL = `${API_ORIGIN}/api/jobs`;

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { status: res.status, body };
}

async function run() {
  const health = await request(`${API_ORIGIN}/api/health`);
  assert.strictEqual(health.status, 200, 'GET /api/health should return 200');
  assert.strictEqual(health.body?.status, 'ok', 'Health status should be ok');

  const initialJobs = await request(JOBS_URL);
  const initialStats = await request(`${JOBS_URL}/stats`);
  assert.strictEqual(initialJobs.status, 200, 'GET /api/jobs should return 200');
  assert.ok(Array.isArray(initialJobs.body), 'GET /api/jobs should return an array');
  assert.strictEqual(initialStats.status, 200, 'GET /api/jobs/stats should return 200');

  const missingCompany = await request(JOBS_URL, {
    method: 'POST',
    body: JSON.stringify({ role: 'Intern' }),
  });
  assert.strictEqual(missingCompany.status, 400, 'Missing company should return 400');

  const invalidUrl = await request(JOBS_URL, {
    method: 'POST',
    body: JSON.stringify({
      company: 'Smoke Test Co',
      role: 'Intern',
      jobUrl: 'ftp://invalid.example.com',
    }),
  });
  assert.strictEqual(invalidUrl.status, 400, 'Non-http(s) jobUrl should return 400');

  const invalidStatus = await request(JOBS_URL, {
    method: 'POST',
    body: JSON.stringify({
      company: 'Smoke Test Co',
      role: 'Intern',
      status: 'InvalidStatus',
    }),
  });
  assert.strictEqual(invalidStatus.status, 400, 'Invalid status enum should return 400');

  const invalidId = await request(`${JOBS_URL}/invalid-id`);
  assert.strictEqual(invalidId.status, 400, 'Malformed ObjectId should return 400');

  const notFound = await request(`${JOBS_URL}/000000000000000000000000`);
  assert.strictEqual(notFound.status, 404, 'Non-existent ObjectId should return 404');

  let tempId = null;
  try {
    const created = await request(JOBS_URL, {
      method: 'POST',
      body: JSON.stringify({
        company: 'Smoke Test Co',
        role: 'Backend Intern',
        status: 'Interview',
        priority: 'High',
        location: 'Remote',
        jobUrl: 'https://example.com/smoke-test',
        appliedDate: '2026-12-24',
        interviewDate: '2026-12-30',
        notes: 'Automated smoke test record',
      }),
    });
    assert.strictEqual(created.status, 201, 'POST /api/jobs should return 201');
    tempId = created.body._id;
    assert.ok(tempId, 'Created job should include _id');

    const fetched = await request(`${JOBS_URL}/${tempId}`);
    assert.strictEqual(fetched.status, 200, 'GET /api/jobs/:id should return 200');
    assert.strictEqual(fetched.body.company, 'Smoke Test Co');

    const filtered = await request(
      `${JOBS_URL}?status=Interview&priority=High&search=Smoke%20Test&sort=interview`
    );
    assert.strictEqual(filtered.status, 200);
    assert.ok(
      filtered.body.some((job) => job._id === tempId),
      'Filtered/sorted query should include created job'
    );

    const midStats = await request(`${JOBS_URL}/stats`);
    assert.strictEqual(midStats.body.Total, initialStats.body.Total + 1);
    assert.strictEqual(midStats.body.Interview, initialStats.body.Interview + 1);

    const updated = await request(`${JOBS_URL}/${tempId}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'Selected', notes: 'Updated smoke note' }),
    });
    assert.strictEqual(updated.status, 200, 'PUT /api/jobs/:id should return 200');
    assert.strictEqual(updated.body.status, 'Selected');
    assert.strictEqual(updated.body.notes, 'Updated smoke note');
  } finally {
    if (tempId) {
      const deleted = await request(`${JOBS_URL}/${tempId}`, { method: 'DELETE' });
      assert.strictEqual(deleted.status, 200, 'DELETE /api/jobs/:id should return 200');
    }
  }

  const finalStats = await request(`${JOBS_URL}/stats`);
  assert.strictEqual(
    finalStats.body.Total,
    initialStats.body.Total,
    'Stats total should return to initial value after cleanup'
  );

  console.log('All JobTrack backend API smoke tests passed.');
}

run().catch((err) => {
  console.error('Smoke test failed:', err.message);
  process.exit(1);
});
