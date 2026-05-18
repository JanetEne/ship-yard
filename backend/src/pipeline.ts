import { spawn } from 'child_process';
import { mkdtemp, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { appendLog, updateStatus } from './helpers.js';

function runCommand(
  command: string,
  args: string[],
  deploymentId: string,
  cwd?: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const process = spawn(command, args, {
      cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    process.stdout.on('data', (data: Buffer) => {
      const lines = data.toString().split('\n').filter(Boolean);
      lines.forEach((line) => appendLog(deploymentId, line));
    });

    process.stderr.on('data', (data: Buffer) => {
      const lines = data.toString().split('\n').filter(Boolean);
      lines.forEach((line) => appendLog(deploymentId, line));
    });

    process.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with exit code ${code}`));
      }
    });
  });
}

function getAvailablePort(): number {
  return Math.floor(Math.random() * (9000 - 4000 + 1)) + 4000;
}

export async function runPipeline(deploymentId: string, gitUrl: string) {
  let tempDir: string | null = null;

  try {
    // Stage 1 — Clone
    appendLog(deploymentId, '🚀 Starting deployment...');
    updateStatus(deploymentId, 'building');

    tempDir = await mkdtemp(join(tmpdir(), 'brimble-'));
    appendLog(deploymentId, `📁 Cloning ${gitUrl}...`);

    await runCommand('git', ['clone', gitUrl, tempDir], deploymentId);
    appendLog(deploymentId, '✅ Clone complete');

    // Stage 2 — Build with Railpack
    appendLog(deploymentId, '🔨 Building image with Railpack...');
    const imageTag = `brimble-${deploymentId.slice(0, 8)}`;

    await runCommand(
      'railpack',
      ['build', '--name', imageTag, tempDir],
      deploymentId,
    );
    appendLog(deploymentId, `✅ Image built: ${imageTag}`);

    updateStatus(deploymentId, 'deploying', { image_tag: imageTag });

    const port = getAvailablePort();
    appendLog(deploymentId, `🐳 Starting container on port ${port}...`);

    await runCommand(
      'docker',
      [
        'run',
        '-d',
        '--name',
        `brimble-${deploymentId.slice(0, 8)}`,
        '--network',
        'brimble-network',
        '-p',
        `${port}:3000`,
        imageTag,
      ],
      deploymentId,
    );

    appendLog(deploymentId, '✅ Container running');

    appendLog(deploymentId, '🌐 Registering route with Caddy...');
    const subdomain = `${deploymentId.slice(0, 8)}.localhost`;

    await registerWithCaddy(subdomain, port);

    const url = `http://${subdomain}`;
    updateStatus(deploymentId, 'running', { port, url });
    appendLog(deploymentId, `✅ Deployment live at ${url}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    appendLog(deploymentId, `❌ Deployment failed: ${message}`);
    updateStatus(deploymentId, 'failed');
  } finally {
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true });
    }
  }
}

async function registerWithCaddy(subdomain: string, port: number) {
  const caddyConfig = {
    '@id': subdomain,
    match: [{ host: [subdomain] }],
    handle: [
      {
        handler: 'reverse_proxy',
        upstreams: [{ dial: `host.docker.internal:${port}` }],
      },
    ],
  };

  const response = await fetch(
    `http://caddy:2019/config/apps/http/servers/srv0/routes/${subdomain}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(caddyConfig),
    },
  );

  if (!response.ok) {
    throw new Error(`Caddy registration failed: ${response.statusText}`);
  }
}
