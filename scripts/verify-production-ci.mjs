import { setTimeout as delay } from 'node:timers/promises';

if (process.env.VERCEL_ENV !== 'preview') {
  const { VERCEL_ENV, VERCEL_GIT_COMMIT_SHA: sha, VERCEL_GIT_COMMIT_REF: branch } = process.env;
  if (VERCEL_ENV !== 'production' || branch !== 'main' || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(sha ?? '')) {
    throw new Error('Production requires Vercel Git metadata for a main branch commit.');
  }
  await verifyPush(sha);
}

async function verifyPush(sha) {
  const repo = 'averissystemsltd/mecoventures';
  const endpoint = new URL(`https://api.github.com/repos/${repo}/actions/workflows/ci.yml/runs`);
  endpoint.search = new URLSearchParams({ branch: 'main', event: 'push', head_sha: sha, per_page: '1' });
  const deadline = Date.now() + 15 * 60_000;
  while (Date.now() < deadline) {
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'mariners-production' },
      signal: AbortSignal.timeout(10000)
    }).catch(() => null);
    const run = response?.ok ? (await response.json()).workflow_runs?.[0] : null;
    if (run?.head_sha === sha && run.head_branch === 'main' && run.event === 'push' && run.status === 'completed') {
      if (run.conclusion !== 'success') throw new Error(`CI ${run.conclusion}: ${run.html_url}`);
      process.stdout.write(`GitHub Actions passed: ${run.html_url}\n`);
      return;
    }
    process.stdout.write(`Waiting for CI on ${sha} (GitHub ${response?.status ?? 'unreachable'})\n`);
    await delay(30000);
  }
  throw new Error(`Could not verify successful GitHub Actions checks for ${sha}. Release blocked.`);
}
