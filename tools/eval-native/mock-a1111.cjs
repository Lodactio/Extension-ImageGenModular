const http = require('http');
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const log = [];
http.createServer((req, res) => {
  let body = ''; req.on('data', c => body += c); req.on('end', () => {
    const p = req.url.split('?')[0];
    if (req.method === 'POST' && p === '/sdapi/v1/txt2img') require('fs').appendFileSync(__dirname + '/txt2img.log', body + '\n');
    const json = (o) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    switch (p) {
      case '/sdapi/v1/options': return json({ sd_model_checkpoint: 'mock.safetensors' });
      case '/sdapi/v1/samplers': return json([{ name: 'Euler a' }, { name: 'DPM++ 2M' }]);
      case '/sdapi/v1/schedulers': return json([{ name: 'karras', label: 'Karras' }]);
      case '/sdapi/v1/sd-models': return json([{ title: 'mock.safetensors', model_name: 'mock' }]);
      case '/sdapi/v1/upscalers': return json([{ name: 'Latent' }]);
      case '/sdapi/v1/latent-upscale-modes': return json([]);
      case '/sdapi/v1/sd-vae': return json([]);
      case '/sdapi/v1/sd-modules': return json([]);
      case '/sdapi/v1/progress': return json({ progress: 0, state: { job_count: 0 } });
      case '/sdapi/v1/txt2img': return json({ images: [PNG], info: '{}' });
      default: res.writeHead(404); res.end('{}');
    }
  });
}).listen(7861, '127.0.0.1');
