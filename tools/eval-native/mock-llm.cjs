const http = require('http'); const fs = require('fs');
http.createServer((req, res) => {
  let body = ''; req.on('data', c => body += c); req.on('end', () => {
    const p = req.url.split('?')[0];
    fs.appendFileSync(__dirname + '/llm.log', JSON.stringify({ path: p, auth: req.headers.authorization ?? null, body: body ? JSON.parse(body) : null }) + '\n');
    const json = (o) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (p.endsWith('/models')) return json({ object: 'list', data: [{ id: 'mock-llm' }, { id: 'mock-llm-2' }] });
    if (p.endsWith('/chat/completions')) return json({ id: 'x', object: 'chat.completion', choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: 'LLM_TAGS, red hair, green eyes, forest' } }] });
    res.writeHead(404); res.end('{}');
  });
}).listen(7870, '127.0.0.1');
