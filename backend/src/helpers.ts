import db from './db.js';
import { randomUUID } from 'crypto';

export function appendLog(deployment_id: string, message: string) {
  db.prepare(
    `
    INSERT INTO deployment_logs (id, deployment_id, message, created_at)
    VALUES (?, ?, ?, ?)
  `,
  ).run(randomUUID(), deployment_id, message, new Date().toISOString());
}

export function updateStatus(
  id: string,
  status: string,
  extra: Record<string, unknown> = {},
) {
  const fields = Object.keys(extra)
    .map((k) => `${k} = ?`)
    .join(', ');
  const values = Object.values(extra);

  db.prepare(
    `
    UPDATE deployments 
    SET status = ?, ${fields ? fields + ',' : ''} updated_at = ?
    WHERE id = ?
  `,
  ).run(status, ...values, new Date().toISOString(), id);
}
