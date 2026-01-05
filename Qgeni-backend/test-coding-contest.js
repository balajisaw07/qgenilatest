import http from 'http';

const BASE_URL = 'localhost';
const PORT = 5000;

// Test data
let authToken = null;
let userId = null; 
let contestId = null;
let questionId = null;

// Helper function to make API calls
async function apiCall(method, endpoint, data = null, useAuth = true) {
  return new Promise((resolve) => {
    const postData = data ? JSON.stringify(data) : '';
    
    const options = {
      hostname: BASE_URL,
      port: PORT,
      path: endpoint,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    if (useAuth && authToken) {
      options.headers['Authorization'] = `Bearer ${authToken}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(body);
          resolve({ status: res.statusCode, data: result });
        } catch (e) {
          resolve({ status: res.statusCode, data: { message: body } });
        }
      });
    });

    req.on('error', (error) => {
      resolve({ status: 500, error: error.message });
    });

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting Coding Contest API Tests\n');

  // Test 1: Register a test user
  console.log('1️⃣ Creating test user...');
  const registerData = {
    name: 'Test Coder',
    email: `testcoder${Date.now()}@test.com`,
    password: 'Test123!@#'
  };
  const registerResult = await apiCall('POST', '/auth/register', registerData, false);
  if (registerResult.status === 201) {
    authToken = registerResult.data.data.token;
    userId = registerResult.data.data.user._id;
    console.log('✅ User created:', userId);
  } else {
    console.log('❌ User creation failed:', registerResult.data);
    return;
  }

  // Test 2: Create a coding contest
  console.log('\n2️⃣ Creating coding contest...');
  const contestData = {
    title: 'Test Coding Contest',
    description: 'Testing coding features with JavaScript',
    startTime: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    endTime: new Date(Date.now() + 7200000).toISOString(), // 2 hours from now
    type: 'CODING_ONLY',
    supportedLanguages: ['javascript', 'python'],
    difficulty: 'beginner',
    visibility: 'public',
    tags: ['test', 'algorithms']
  };
  const contestResult = await apiCall('POST', '/contests', contestData);
  if (contestResult.status === 201) {
    contestId = contestResult.data.data.contest._id;
    console.log('✅ Contest created:', contestId);
  } else {
    console.log('❌ Contest creation failed:', contestResult.data);
    return;
  }

  // Test 3: Create a coding question
  console.log('\n3️⃣ Creating coding question...');
  const questionData = {
    type: 'CODING',
    title: 'Sum of Two Numbers',
    description: 'Write a function to add two numbers',
    difficulty: 'beginner',
    points: 10,
    problemStatement: 'Given two integers, return their sum.',
    inputFormat: 'Two integers a and b',
    outputFormat: 'Single integer representing a + b',
    constraints: '1 <= a, b <= 1000',
    examples: [
      { input: '5 3', output: '8', explanation: '5 + 3 = 8' },
      { input: '10 20', output: '30', explanation: '10 + 20 = 30' }
    ],
    hints: ['Use the + operator', 'Parse the input correctly'],
    starterCode: {
      javascript: 'function solve(a, b) {\n  // Write your code here\n  return a + b;\n}',
      python: 'def solve(a, b):\n    # Write your code here\n    return a + b'
    },
    tests: [
      { input: '5 3', expectedOutput: '8', isPublic: true },
      { input: '10 20', expectedOutput: '30', isPublic: true },
      { input: '100 200', expectedOutput: '300', isPublic: false },
      { input: '1 1', expectedOutput: '2', isPublic: false }
    ],
    timeLimit: 2,
    memoryLimit: 256
  };
  const questionResult = await apiCall('POST', `/contests/${contestId}/questions`, questionData);
  if (questionResult.status === 201) {
    questionId = questionResult.data.data.question._id;
    console.log('✅ Question created:', questionId);
  } else {
    console.log('❌ Question creation failed:', questionResult.data);
    return;
  }

  // Test 4: Join the contest
  console.log('\n4️⃣ Joining contest...');
  const joinResult = await apiCall('POST', `/contests/${contestId}/participate`, {});
  if (joinResult.status === 200 || joinResult.status === 201) {
    console.log('✅ Joined contest successfully');
  } else {
    console.log('⚠️  Join result:', joinResult.data);
  }

  // Test 5: Get playable questions
  console.log('\n5️⃣ Getting playable questions...');
  const questionsResult = await apiCall('GET', `/contests/${contestId}/playable-questions`);
  if (questionsResult.status === 200) {
    console.log('✅ Retrieved questions:', questionsResult.data.data.questions.length);
    console.log('   Question:', questionsResult.data.data.questions[0].title);
    console.log('   Public tests:', questionsResult.data.data.questions[0].tests.filter(t => t.isPublic).length);
  } else {
    console.log('❌ Failed to get questions:', questionsResult.data);
  }

  // Test 6: Run code (public tests only)
  console.log('\n6️⃣ Running code against public tests...');
  const runCodeData = {
    language: 'javascript',
    code: `
let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const [a, b] = input.trim().split(' ').map(Number);
  console.log(a + b);
});
    `.trim()
  };
  const runResult = await apiCall('POST', `/contests/${contestId}/questions/${questionId}/run`, runCodeData);
  if (runResult.status === 200) {
    console.log('✅ Code execution completed');
    console.log('   Status:', runResult.data.data.status);
    console.log('   Passed:', runResult.data.data.passedCount, '/', runResult.data.data.totalCount);
    if (runResult.data.data.testResults) {
      runResult.data.data.testResults.forEach((result, idx) => {
        console.log(`   Test ${idx + 1}: ${result.passed ? '✅' : '❌'} ${result.passed ? 'PASSED' : 'FAILED'}`);
        if (!result.passed) {
          console.log(`      Input: ${result.input}`);
          console.log(`      Expected: ${result.expectedOutput}`);
          console.log(`      Got: ${result.actualOutput}`);
          console.log(`      Error: ${result.error}`);
        }
      });
    }
  } else {
    console.log('❌ Code execution failed:', runResult.data);
  }

  // Test 7: Submit code (all tests)
  console.log('\n7️⃣ Submitting code for evaluation...');
  const submitCodeData = {
    language: 'javascript',
    code: `
let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const [a, b] = input.trim().split(' ').map(Number);
  console.log(a + b);
});
    `.trim()
  };
  const submitResult = await apiCall('POST', `/contests/${contestId}/questions/${questionId}/submit`, submitCodeData);
  if (submitResult.status === 201) {
    console.log('✅ Code submission completed');
    console.log('   Status:', submitResult.data.data.status);
    console.log('   Score:', submitResult.data.data.score);
    console.log('   Passed:', submitResult.data.data.passedCount, '/', submitResult.data.data.totalCount);
    console.log('   Execution time:', submitResult.data.data.executionTime, 'ms');
    if (submitResult.data.data.testResults) {
      submitResult.data.data.testResults.forEach((result, idx) => {
        const visibility = result.input === '***' ? '🔒 Private' : '🔓 Public';
        console.log(`   Test ${idx + 1} ${visibility}: ${result.passed ? '✅' : '❌'}`);
      });
    }
  } else {
    console.log('❌ Code submission failed:');
    console.log('   Status:', submitResult.status);
    console.log('   Error:', JSON.stringify(submitResult.data, null, 2));
    console.log('   Raw:', submitResult.error || 'No error');
  }

  // Test 8: Get submissions
  console.log('\n8️⃣ Getting submission history...');
  const submissionsResult = await apiCall('GET', `/contests/${contestId}/questions/${questionId}/submissions`);
  if (submissionsResult.status === 200) {
    console.log('✅ Retrieved submissions:', submissionsResult.data.data.length);
    if (submissionsResult.data.data.length > 0) {
      console.log('   Latest submission status:', submissionsResult.data.data[0].status);
      console.log('   Latest submission score:', submissionsResult.data.data[0].score);
    }
  } else {
    console.log('❌ Failed to get submissions:', submissionsResult.data);
  }

  // Test 9: Get leaderboard
  console.log('\n9️⃣ Getting question leaderboard...');
  const leaderboardResult = await apiCall('GET', `/contests/${contestId}/questions/${questionId}/leaderboard`, null, false);
  if (leaderboardResult.status === 200) {
    console.log('✅ Retrieved leaderboard:', leaderboardResult.data.data.leaderboard.length, 'participants');
    if (leaderboardResult.data.data.leaderboard.length > 0) {
      console.log('   Top scorer:', leaderboardResult.data.data.leaderboard[0].user.name);
      console.log('   Score:', leaderboardResult.data.data.leaderboard[0].score);
    }
  } else {
    console.log('❌ Failed to get leaderboard:', leaderboardResult.data);
  }

  // Test 10: Test with wrong answer
  console.log('\n🔟 Testing with wrong answer...');
  const wrongCodeData = {
    language: 'javascript',
    code: `
let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const [a, b] = input.trim().split(' ').map(Number);
  console.log(a * b); // Wrong: multiplication instead of addition
});
    `.trim()
  };
  const wrongResult = await apiCall('POST', `/contests/${contestId}/questions/${questionId}/run`, wrongCodeData);
  if (wrongResult.status === 200) {
    console.log('✅ Wrong code execution completed');
    console.log('   Status:', wrongResult.data.data.status);
    console.log('   Passed:', wrongResult.data.data.passedCount, '/', wrongResult.data.data.totalCount);
  } else {
    console.log('❌ Wrong code execution failed:', wrongResult.data);
  }

  console.log('\n✨ All tests completed!\n');
}

// Run the tests
runTests().catch(error => {
  console.error('❌ Test suite failed:', error);
  process.exit(1);
});
