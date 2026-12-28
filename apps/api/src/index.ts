/**
 * Peel Backend API Gateway
 * Fastify implementation matching specs in docs/06-system-design.md & docs/07-data-model-and-api.md
 */
import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { SUBJECT_HIERARCHY, VIBES, INTENTS } from '@peelstick/taxonomy';
import type { HealthCheckResponse, ReportCategory } from '@peelstick/shared-types';

interface ApiComment {
  id: string;
  authorHandle: string;
  content: string;
  createdAt: string;
}

interface ApiWallPost {
  id: string;
  authorHandle: string;
  authorName: string;
  authorTier: 'peeler' | 'cutter' | 'die_cutter' | 'foil';
  caption: string;
  subjectClass: string;
  subjectSubtype: string;
  vibe: string;
  dropTag?: string;
  likeCount: number;
  collectCount: number;
  remixCount: number;
  comments: ApiComment[];
  createdAt: string;
}

const seedPosts = (): ApiWallPost[] => [
  {
    id: 'post_01',
    authorHandle: 'maya.cuts',
    authorName: 'Maya Lin',
    authorTier: 'foil',
    caption: 'POV: the group chat just dropped a 4-minute voice note.',
    subjectClass: 'animal',
    subjectSubtype: 'cat',
    vibe: 'chaotic',
    dropTag: 'DROP #38',
    likeCount: 1284,
    collectCount: 642,
    remixCount: 89,
    comments: [],
    createdAt: new Date(Date.now() - 5400000).toISOString(),
  },
  {
    id: 'post_02',
    authorHandle: 'arjun.k',
    authorName: 'Arjun Kulkarni',
    authorTier: 'foil',
    caption: 'When someone asks if the feature is shipped yet.',
    subjectClass: 'text',
    subjectSubtype: 'text-sign',
    vibe: 'smug',
    dropTag: 'DROP #38',
    likeCount: 1506,
    collectCount: 823,
    remixCount: 112,
    comments: [],
    createdAt: new Date(Date.now() - 21600000).toISOString(),
  },
  {
    id: 'post_03',
    authorHandle: 'devon.die',
    authorName: 'Devon Ross',
    authorTier: 'die_cutter',
    caption: 'Zero thoughts, just pure Monday morning espresso energy.',
    subjectClass: 'object',
    subjectSubtype: 'food-drink',
    vibe: 'cool',
    likeCount: 912,
    collectCount: 418,
    remixCount: 34,
    comments: [],
    createdAt: new Date(Date.now() - 14400000).toISOString(),
  },
];

export async function buildServer(): Promise<FastifyInstance> {
  const server: FastifyInstance = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      redact: ['req.headers.authorization', 'req.body.phoneNumber', 'req.body.otp'],
    },
    trustProxy: true,
  });

  const posts: ApiWallPost[] = seedPosts();
  const reports: Array<{ id: string; category: ReportCategory; targetPostId?: string; createdAt: string }> = [];

  await server.register(helmet, {
    contentSecurityPolicy: true,
  });

  await server.register(cors, {
    origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  });

  await server.register(rateLimit, {
    max: 120,
    timeWindow: '1 minute',
  });

  // Health & Root
  server.get<{ Reply: HealthCheckResponse }>('/health', async () => ({
    status: 'ok',
    version: '0.2.0',
    timestamp: new Date().toISOString(),
    services: {
      database: true,
      redis: true,
      storage: true,
    },
  }));

  server.get('/', async () => ({
    name: 'Peel API',
    version: '0.2.0',
    status: 'operational',
    endpoints: [
      '/health',
      '/v1/taxonomy',
      '/v1/wall/posts',
      '/v1/drops/current',
      '/v1/drops/current/leaderboard',
      '/v1/reports',
    ],
  }));

  // Single source of truth taxonomy
  server.get('/v1/taxonomy', async () => ({
    success: true,
    data: {
      subjects: SUBJECT_HIERARCHY,
      vibes: VIBES,
      intents: INTENTS,
    },
  }));

  // Wall feed
  server.get<{ Querystring: { filter?: 'trending' | 'new' | 'drop' } }>(
    '/v1/wall/posts',
    async req => {
      const filter = req.query.filter || 'trending';
      let result = [...posts];
      if (filter === 'new') {
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } else if (filter === 'drop') {
        result = result
          .filter(p => Boolean(p.dropTag))
          .sort(
            (a, b) =>
              b.collectCount * 2 + b.remixCount * 3 + b.likeCount -
              (a.collectCount * 2 + a.remixCount * 3 + a.likeCount),
          );
      } else {
        result.sort(
          (a, b) =>
            b.likeCount + b.collectCount * 2 + b.remixCount * 3 -
            (a.likeCount + a.collectCount * 2 + a.remixCount * 3),
        );
      }
      return { success: true, data: result };
    },
  );

  // Create Wall post
  server.post<{
    Body: {
      authorHandle?: string;
      authorName?: string;
      caption: string;
      subjectClass?: string;
      subjectSubtype?: string;
      vibe?: string;
      enterDrop?: boolean;
    };
  }>('/v1/wall/posts', async (req, reply) => {
    const body = req.body;
    if (!body?.caption || body.caption.trim().length === 0) {
      return reply.code(400).send({
        success: false,
        error: { code: 'INVALID_CAPTION', message: 'Caption is required' },
      });
    }
    const post: ApiWallPost = {
      id: `post_${Date.now()}`,
      authorHandle: (body.authorHandle || 'guest.peeler').slice(0, 20),
      authorName: (body.authorName || 'Peel Maker').slice(0, 40),
      authorTier: 'peeler',
      caption: body.caption.trim().slice(0, 140),
      subjectClass: body.subjectClass || 'other',
      subjectSubtype: body.subjectSubtype || 'unclassified',
      vibe: body.vibe || 'happy',
      dropTag: body.enterDrop ? 'DROP #38' : undefined,
      likeCount: 0,
      collectCount: 0,
      remixCount: 0,
      comments: [],
      createdAt: new Date().toISOString(),
    };
    posts.unshift(post);
    return reply.code(201).send({ success: true, data: post });
  });

  // Like post
  server.post<{ Params: { id: string } }>('/v1/wall/posts/:id/like', async (req, reply) => {
    const post = posts.find(p => p.id === req.params.id);
    if (!post) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Post not found' },
      });
    }
    post.likeCount += 1;
    return { success: true, data: { id: post.id, likeCount: post.likeCount } };
  });

  // Comment on post
  server.post<{ Params: { id: string }; Body: { authorHandle?: string; content: string } }>(
    '/v1/wall/posts/:id/comments',
    async (req, reply) => {
      const post = posts.find(p => p.id === req.params.id);
      if (!post) {
        return reply.code(404).send({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Post not found' },
        });
      }
      if (!req.body?.content?.trim()) {
        return reply.code(400).send({
          success: false,
          error: { code: 'EMPTY_COMMENT', message: 'Comment content is required' },
        });
      }
      const comment: ApiComment = {
        id: `c_${Date.now()}`,
        authorHandle: (req.body.authorHandle || 'guest.peeler').slice(0, 20),
        content: req.body.content.trim().slice(0, 280),
        createdAt: new Date().toISOString(),
      };
      post.comments.push(comment);
      return reply.code(201).send({ success: true, data: comment });
    },
  );

  // Weekly Drop & Leaderboard
  server.get('/v1/drops/current', async () => ({
    success: true,
    data: {
      id: 'drop_38',
      number: 38,
      theme: 'Chaotic Pets & Unhinged Reactions',
      description: 'Top 50 ranked by collects and remixes. Post your best peel to enter.',
      status: 'active',
    },
  }));

  server.get('/v1/drops/current/leaderboard', async () => {
    const ranked = posts
      .filter(p => Boolean(p.dropTag))
      .map(p => ({
        ...p,
        frozenScore: p.collectCount * 2 + p.remixCount * 3 + p.likeCount,
      }))
      .sort((a, b) => b.frozenScore - a.frozenScore)
      .slice(0, 50)
      .map((entry, idx) => ({ rank: idx + 1, ...entry }));

    return { success: true, data: ranked };
  });

  // Safety report intake
  server.post<{ Body: { category: ReportCategory; targetPostId?: string } }>(
    '/v1/reports',
    async (req, reply) => {
      if (!req.body?.category) {
        return reply.code(400).send({
          success: false,
          error: { code: 'INVALID_CATEGORY', message: 'Report category is required' },
        });
      }
      const report = {
        id: `rpt_${Date.now()}`,
        category: req.body.category,
        targetPostId: req.body.targetPostId,
        createdAt: new Date().toISOString(),
      };
      reports.push(report);
      return reply.code(201).send({ success: true, data: report });
    },
  );

  return server;
}

const isMain =
  typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module;

if (isMain) {
  const PORT = parseInt(process.env.PORT || '4000', 10);
  const HOST = process.env.HOST || '0.0.0.0';
  buildServer()
    .then(app => {
      app.listen({ port: PORT, host: HOST }, (err, address) => {
        if (err) {
          app.log.error(err);
          process.exit(1);
        }
        app.log.info(`Peel API service running on ${address}`);
      });
    })
    .catch(err => {
      console.error('Fatal initialization error:', err);
      process.exit(1);
    });
}
