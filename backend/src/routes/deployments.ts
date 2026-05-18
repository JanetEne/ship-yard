import type { FastifyInstance } from 'fastify';
import db from '../db.js';
import { randomUUID } from 'crypto';
import { runPipeline } from '../pipeline.js';

export default async function deploymentRoutes(app: FastifyInstance) {
  // Get all deployments
  app.get('/deployments', async () => {
    const deployments = db
      .prepare('SELECT * FROM deployments ORDER BY created_at DESC')
      .all();
    return deployments;
  });

  // Get single deployment
  app.get('/deployments/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const deployment = db
      .prepare('SELECT * FROM deployments WHERE id = ?')
      .get(id);

    if (!deployment) {
      return reply.status(404).send({ error: 'Deployment not found' });
    }

    return deployment;
  });

  // Create a deployment
  app.post('/deployments', async (request, reply) => {
    const { git_url } = request.body as { git_url: string };

    if (!git_url) {
      return reply.status(400).send({ error: 'Git url is required' });
    }

    const id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(
      `
      INSERT INTO deployments (id, git_url, status, created_at, updated_at)
      VALUES (?, ?, 'pending', ?, ?)
    `,
    ).run(id, git_url, now, now);

    const deployment = db
      .prepare('SELECT * FROM deployments WHERE id = ?')
      .get(id);

    // Kick off pipeline in background (no await — intentional)
    runPipeline(id, git_url);

    return reply.status(201).send(deployment);
  });

  // Stream logs over SSE
  app.get('/deployments/:id/logs', async (request, reply) => {
    const { id } = request.params as { id: string };

    const deployment = db
      .prepare('SELECT * FROM deployments WHERE id = ?')
      .get(id);
    if (!deployment) {
      return reply.status(404).send({ error: 'Deployment not found' });
    }

    // Set SSE headers
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });

    // Send all existing logs immediately
    const existingLogs = db
      .prepare(
        'SELECT * FROM deployment_logs WHERE deployment_id = ? ORDER BY created_at ASC',
      )
      .all(id) as { message: string }[];

    existingLogs.forEach((log) => {
      reply.raw.write(`data: ${JSON.stringify({ message: log.message })}\n\n`);
    });

    // Poll for new logs every second
    const interval = setInterval(() => {
      const dep = db
        .prepare('SELECT * FROM deployments WHERE id = ?')
        .get(id) as { status: string } | undefined;

      const newLogs = db
        .prepare(
          `
      SELECT * FROM deployment_logs 
      WHERE deployment_id = ? 
      AND created_at > ?
      ORDER BY created_at ASC
    `,
        )
        .all(id, lastChecked) as { message: string }[];

      newLogs.forEach((log) => {
        reply.raw.write(
          `data: ${JSON.stringify({ message: log.message })}\n\n`,
        );
      });

      if (newLogs.length > 0) {
        lastChecked = new Date().toISOString();
      }

      // Close connection when deployment reaches terminal state
      if (dep?.status === 'running' || dep?.status === 'failed') {
        reply.raw.write(
          `data: ${JSON.stringify({ message: '🏁 Stream complete' })}\n\n`,
        );
        clearInterval(interval);
        reply.raw.end();
      }
    }, 1000);

    let lastChecked = new Date().toISOString();

    // Clean up if client disconnects
    request.raw.on('close', () => {
      clearInterval(interval);
    });
  });
}
