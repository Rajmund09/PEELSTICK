import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildServer } from './index';

describe('Peel API', () => {
  it('returns healthy status from /health', async () => {
    const app = await buildServer();
    const res = await app.inject({ method: 'GET', url: '/health' });
    assert.equal(res.statusCode, 200);
    const body = res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.services.database, true);
    await app.close();
  });

  it('returns single-source taxonomy from /v1/taxonomy', async () => {
    const app = await buildServer();
    const res = await app.inject({ method: 'GET', url: '/v1/taxonomy' });
    assert.equal(res.statusCode, 200);
    const body = res.json();
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data.vibes));
    assert.ok(body.data.subjects.animal.includes('dog'));
    await app.close();
  });

  it('supports listing, creating, liking, and commenting on Wall posts', async () => {
    const app = await buildServer();

    const listRes = await app.inject({ method: 'GET', url: '/v1/wall/posts?filter=trending' });
    assert.equal(listRes.statusCode, 200);
    assert.ok(listRes.json().data.length >= 3);

    const createRes = await app.inject({
      method: 'POST',
      url: '/v1/wall/posts',
      payload: {
        authorHandle: 'test.maker',
        caption: 'Fresh peeled sticker!',
        enterDrop: true,
      },
    });
    assert.equal(createRes.statusCode, 201);
    const createdId = createRes.json().data.id;

    const likeRes = await app.inject({ method: 'POST', url: `/v1/wall/posts/${createdId}/like` });
    assert.equal(likeRes.statusCode, 200);
    assert.equal(likeRes.json().data.likeCount, 1);

    const commentRes = await app.inject({
      method: 'POST',
      url: `/v1/wall/posts/${createdId}/comments`,
      payload: { authorHandle: 'reviewer', content: 'Clean edges!' },
    });
    assert.equal(commentRes.statusCode, 201);

    const boardRes = await app.inject({ method: 'GET', url: '/v1/drops/current/leaderboard' });
    assert.equal(boardRes.statusCode, 200);
    assert.ok(boardRes.json().data[0].rank === 1);

    await app.close();
  });
});
