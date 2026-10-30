import { randomUUID } from 'node:crypto';
import { mkdir, appendFile, readFile } from 'node:fs/promises';
import path from 'node:path';

export { interests, validateLead } from '../shared/lead-validation.mjs';

export function createLeadStore(directory) {
  const file = path.join(directory, 'leads.jsonl');
  let queue = Promise.resolve();
  return {
    async save(lead) {
      const task = queue.then(async () => {
        await mkdir(directory, { recursive: true });
        let previous = '';
        try { previous = await readFile(file, 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
        const records = previous.trim() ? previous.trim().split('\n').map(line => JSON.parse(line)) : [];
        const existing = records.find(record => record.submissionId === lead.submissionId);
        if (existing) return { record: existing, created: false };
        const id = randomUUID();
        const record = { id, protocol: `MLP-${id.slice(0, 8).toUpperCase()}`, createdAt: new Date().toISOString(), ...lead };
        await appendFile(file, JSON.stringify(record) + '\n', { encoding: 'utf8', mode: 0o600 });
        return { record, created: true };
      });
      queue = task.catch(() => {});
      return task;
    },
  };
}

export function createRateLimiter({ maximum = 8, interval = 15 * 60 * 1000 } = {}) {
  const windows = new Map();
  return (key, now = Date.now()) => {
    for (const [k, value] of windows) if (now - value.start >= interval) windows.delete(k);
    let value = windows.get(key);
    if (!value) { value = { start: now, count: 0 }; windows.set(key, value); }
    value.count++;
    return value.count <= maximum;
  };
}
