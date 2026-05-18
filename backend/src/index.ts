import Fastify from 'fastify';
import cors from '@fastify/cors';
import './db.js';
import deploymentRoutes from './routes/deployments.js';

const app = Fastify({
  logger: true,
});

await app.register(cors, {
  origin: '*',
});

await app.register(deploymentRoutes);

app.get('/health', async () => {
  return { status: 'Ok' };
});

await app.listen({
  port: 3000,
  host: '0.0.0.0',
});
