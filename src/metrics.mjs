// 指标：每条请求一行 jsonl + 一行控制台摘要。
import fs from 'node:fs';
import path from 'node:path';

const MAX_BYTES = 10 * 1024 * 1024;
function rotateIfBig(f) {
  try {
    if (fs.statSync(f).size < MAX_BYTES) return;
    try { if (fs.existsSync(f + '.1')) fs.renameSync(f + '.1', f + '.2'); } catch {}
    fs.renameSync(f, f + '.1');
  } catch {}
}

export function createMetrics(dir) {
  try { fs.mkdirSync(dir, { recursive: true }); } catch {}
  const file = path.join(dir, 'metrics.jsonl');
  return {
    write(rec) {
      rotateIfBig(file);
      try { fs.appendFile(file, JSON.stringify(rec) + '\n', () => {}); } catch {}
      const { t, op, inBytes, outBytes, ms, hits, shaped, status, up } = rec;
      console.log([t, op, 'in=' + inBytes, 'out=' + outBytes, 'ms=' + ms, 'hits=' + hits, shaped ? 'shaped' : '-', 'st=' + status, up].join(' '));
    },
    file,
  };
}
