let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const [a, b] = input.trim().split(' ').map(Number);
  // Write your code here
  const result = a + b;
  console.log(result);
});