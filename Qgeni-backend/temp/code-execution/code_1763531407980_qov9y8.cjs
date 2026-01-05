let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const [a, b] = input.trim().split(' ').map(Number);
  console.log(a + b);
});