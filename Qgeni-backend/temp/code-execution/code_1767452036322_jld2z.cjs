function solve(input) {
  // Extract nums array
  const numsMatch = input.match(/\[([^\]]+)\]/);
  const nums = numsMatch[1].split(',').map(Number);

  // Extract target value
  const targetMatch = input.match(/target\s*=\s*(-?\d+)/);
  const target = Number(targetMatch[1]);

  // Two Sum using a map
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const needed = target - nums[i];
    if (map.has(needed)) {
      return JSON.stringify([map.get(needed), i]);
    }
    map.set(nums[i], i);
  }

  return JSON.stringify([]);
}

const fs = require('fs');
const input = fs.readFileSync(0, 'utf8');
process.stdout.write(String(solve(input)));
