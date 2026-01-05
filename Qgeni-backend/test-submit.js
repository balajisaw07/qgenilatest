// Simple test to check submit endpoint
import http from 'http';

const data = JSON.stringify({
  language: 'javascript',
  code: `
let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const [a, b] = input.trim().split(' ').map(Number);
  console.log(a + b);
});
  `.trim()
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/contests/691d5a2e25f8f05e5d00ff0d/questions/691d5a2e25f8f05e5d00ff14/submit',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length,
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' // Replace with real token
  }
};

console.log('Sending request to:', options.path);
console.log('Data:', data);

const req = http.request(options, (res) => {
  console.log('Status:', res.statusCode);
  console.log('Headers:', res.headers);
  
  let body = '';
  res.on('data', (chunk) => {
    body += chunk;
    console.log('Chunk received:', chunk.length, 'bytes');
  });
  
  res.on('end', () => {
    console.log('Full response:', body);
    try {
      const parsed = JSON.parse(body);
      console.log('Parsed:', JSON.stringify(parsed, null, 2));
    } catch (e) {
      console.log('Parse error:', e.message);
    }
  });
});

req.on('error', (e) => {
  console.error('Request error:', e);
});

req.write(data);
req.end();
