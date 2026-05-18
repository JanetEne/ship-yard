import type { Deployment } from '../interface/deployment';

const BASE_URL = 'http://localhost:3000';

export async function getDeployments(): Promise<Deployment[]> {
  const res = await fetch(`${BASE_URL}/deployments`);
  return res.json();
}

export async function getDeployment(id: string): Promise<Deployment> {
  const res = await fetch(`${BASE_URL}/deployments/${id}`);
  return res.json();
}

export async function createDeployment(git_url: string): Promise<Deployment> {
  const res = await fetch(`${BASE_URL}/deployments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ git_url }),
  });
  return res.json();
}
