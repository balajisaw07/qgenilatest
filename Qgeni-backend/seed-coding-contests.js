import mongoose from 'mongoose';
import Contest from './src/models/Contest.js';
import ContestQuestion from './src/models/ContestQuestion.js';
import User from './src/models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/qgenii';

const codingContests = [
  {
    title: 'Data Structures Fundamentals',
    description: 'Test your knowledge of basic data structures with these algorithmic challenges. Perfect for beginners to intermediate programmers.',
    type: 'CODING_ONLY',
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'c'],
    startDate: new Date('2024-12-01T10:00:00Z'),
    endDate: new Date('2024-12-01T12:00:00Z'),
    duration: 120,
    maxParticipants: 500,
    questions: [
      {
        type: 'CODING',
        title: 'Two Sum',
        difficulty: 'beginner',
        points: 100,
        problemStatement: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
        inputFormat: `First line contains n (size of array)
Second line contains n space-separated integers (array elements)
Third line contains target integer`,
        outputFormat: `Two space-separated integers representing the indices (0-based) of the two numbers`,
        constraints: `• 2 ≤ n ≤ 10^4
• -10^9 ≤ nums[i] ≤ 10^9
• -10^9 ≤ target ≤ 10^9
• Only one valid answer exists`,
        examples: [
          {
            input: '4\n2 7 11 15\n9',
            output: '0 1',
            explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1]'
          },
          {
            input: '3\n3 2 4\n6',
            output: '1 2',
            explanation: 'nums[1] + nums[2] = 2 + 4 = 6'
          }
        ],
        hints: [
          'Think about using a hash map to store values you\'ve seen',
          'For each number, check if (target - number) exists in your map',
          'Time complexity can be O(n) with proper data structure'
        ],
        starterCode: {
          javascript: `let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const lines = input.trim().split('\\n');
  const n = parseInt(lines[0]);
  const nums = lines[1].split(' ').map(Number);
  const target = parseInt(lines[2]);
  
  // Your code here
  
});`,
          python: `import sys
input_data = sys.stdin.read().strip().split('\\n')
n = int(input_data[0])
nums = list(map(int, input_data[1].split()))
target = int(input_data[2])

# Your code here
`,
          java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }
        int target = sc.nextInt();
        
        // Your code here
        
        sc.close();
    }
}`,
          cpp: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }
    int target;
    cin >> target;
    
    // Your code here
    
    return 0;
}`,
          c: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    int nums[n];
    for (int i = 0; i < n; i++) {
        scanf("%d", &nums[i]);
    }
    int target;
    scanf("%d", &target);
    
    // Your code here
    
    return 0;
}`
        },
        timeLimit: 2,
        memoryLimit: 256,
        tests: [
          {
            input: '4\n2 7 11 15\n9',
            expectedOutput: '0 1',
            isPublic: true,
            weight: 50
          },
          {
            input: '3\n3 2 4\n6',
            expectedOutput: '1 2',
            isPublic: true,
            weight: 50
          },
          {
            input: '2\n3 3\n6',
            expectedOutput: '0 1',
            isPublic: false,
            weight: 100
          },
          {
            input: '5\n-1 -2 -3 -4 -5\n-8',
            expectedOutput: '2 4',
            isPublic: false,
            weight: 100
          }
        ]
      },
      {
        type: 'CODING',
        title: 'Reverse a String',
        difficulty: 'beginner',
        points: 50,
        problemStatement: `Write a function to reverse a string. The input string is given as a single line.`,
        inputFormat: `A single line containing the string to reverse`,
        outputFormat: `The reversed string`,
        constraints: `• 1 ≤ string length ≤ 10^4
• String contains only printable ASCII characters`,
        examples: [
          {
            input: 'hello',
            output: 'olleh',
            explanation: 'Reverse each character in the string'
          },
          {
            input: 'Contest',
            output: 'tsetnoc',
            explanation: 'Case is preserved while reversing'
          }
        ],
        hints: [
          'You can use built-in reverse methods',
          'Or iterate from end to beginning',
          'Two-pointer approach also works'
        ],
        starterCode: {
          javascript: `let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const str = input.trim();
  // Your code here
  
});`,
          python: `import sys
str_input = sys.stdin.read().strip()
# Your code here
`,
          java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String str = sc.nextLine();
        // Your code here
        
        sc.close();
    }
}`,
          cpp: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string str;
    getline(cin, str);
    // Your code here
    
    return 0;
}`,
          c: `#include <stdio.h>
#include <string.h>

int main() {
    char str[10001];
    fgets(str, sizeof(str), stdin);
    // Your code here
    
    return 0;
}`
        },
        timeLimit: 1,
        memoryLimit: 128,
        tests: [
          {
            input: 'hello',
            expectedOutput: 'olleh',
            isPublic: true,
            weight: 50
          },
          {
            input: 'Contest',
            expectedOutput: 'tsetnoc',
            isPublic: true,
            weight: 50
          },
          {
            input: 'a',
            expectedOutput: 'a',
            isPublic: false,
            weight: 100
          },
          {
            input: 'racecar',
            expectedOutput: 'racecar',
            isPublic: false,
            weight: 100
          }
        ]
      }
    ]
  },
  {
    title: 'Array Manipulation Challenge',
    description: 'Master array operations and algorithms. Solve problems involving sorting, searching, and transformations.',
    type: 'CODING_ONLY',
    supportedLanguages: ['javascript', 'python', 'java', 'cpp'],
    startDate: new Date('2024-12-05T14:00:00Z'),
    endDate: new Date('2024-12-05T16:00:00Z'),
    duration: 120,
    maxParticipants: 300,
    questions: [
      {
        type: 'CODING',
        title: 'Find Maximum in Array',
        difficulty: 'beginner',
        points: 75,
        problemStatement: `Given an array of integers, find and return the maximum element.`,
        inputFormat: `First line contains n (size of array)
Second line contains n space-separated integers`,
        outputFormat: `Single integer representing the maximum element`,
        constraints: `• 1 ≤ n ≤ 10^5
• -10^9 ≤ array elements ≤ 10^9`,
        examples: [
          {
            input: '5\n1 5 3 9 2',
            output: '9',
            explanation: '9 is the largest number in the array'
          },
          {
            input: '3\n-5 -2 -10',
            output: '-2',
            explanation: '-2 is the maximum among negative numbers'
          }
        ],
        hints: [
          'Initialize max with first element',
          'Compare each element with current max',
          'Update max if larger element found'
        ],
        starterCode: {
          javascript: `let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const lines = input.trim().split('\\n');
  const n = parseInt(lines[0]);
  const arr = lines[1].split(' ').map(Number);
  // Your code here
  
});`,
          python: `import sys
input_data = sys.stdin.read().strip().split('\\n')
n = int(input_data[0])
arr = list(map(int, input_data[1].split()))
# Your code here
`,
          java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }
        // Your code here
        
        sc.close();
    }
}`,
          cpp: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) {
        cin >> arr[i];
    }
    // Your code here
    
    return 0;
}`
        },
        timeLimit: 1,
        memoryLimit: 128,
        tests: [
          {
            input: '5\n1 5 3 9 2',
            expectedOutput: '9',
            isPublic: true,
            weight: 50
          },
          {
            input: '3\n-5 -2 -10',
            expectedOutput: '-2',
            isPublic: true,
            weight: 50
          },
          {
            input: '1\n42',
            expectedOutput: '42',
            isPublic: false,
            weight: 100
          },
          {
            input: '7\n100 200 50 400 300 150 250',
            expectedOutput: '400',
            isPublic: false,
            weight: 100
          }
        ]
      },
      {
        type: 'CODING',
        title: 'Count Even Numbers',
        difficulty: 'beginner',
        points: 50,
        problemStatement: `Given an array of integers, count how many even numbers are present.`,
        inputFormat: `First line contains n (size of array)
Second line contains n space-separated integers`,
        outputFormat: `Single integer representing count of even numbers`,
        constraints: `• 1 ≤ n ≤ 10^5
• -10^9 ≤ array elements ≤ 10^9`,
        examples: [
          {
            input: '5\n1 2 3 4 5',
            output: '2',
            explanation: '2 and 4 are even numbers'
          },
          {
            input: '4\n1 3 5 7',
            output: '0',
            explanation: 'No even numbers in the array'
          }
        ],
        hints: [
          'A number is even if divisible by 2',
          'Use modulo operator % to check',
          'Iterate through array and count'
        ],
        starterCode: {
          javascript: `let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const lines = input.trim().split('\\n');
  const n = parseInt(lines[0]);
  const arr = lines[1].split(' ').map(Number);
  // Your code here
  
});`,
          python: `import sys
input_data = sys.stdin.read().strip().split('\\n')
n = int(input_data[0])
arr = list(map(int, input_data[1].split()))
# Your code here
`,
          java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }
        // Your code here
        
        sc.close();
    }
}`,
          cpp: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) {
        cin >> arr[i];
    }
    // Your code here
    
    return 0;
}`
        },
        timeLimit: 1,
        memoryLimit: 128,
        tests: [
          {
            input: '5\n1 2 3 4 5',
            expectedOutput: '2',
            isPublic: true,
            weight: 50
          },
          {
            input: '4\n1 3 5 7',
            expectedOutput: '0',
            isPublic: true,
            weight: 50
          },
          {
            input: '6\n2 4 6 8 10 12',
            expectedOutput: '6',
            isPublic: false,
            weight: 100
          },
          {
            input: '3\n-2 -4 -6',
            expectedOutput: '3',
            isPublic: false,
            weight: 100
          }
        ]
      }
    ]
  },
  {
    title: 'String Algorithms Sprint',
    description: 'Challenge yourself with string manipulation problems. From pattern matching to transformations.',
    type: 'CODING_ONLY',
    supportedLanguages: ['javascript', 'python', 'java'],
    startDate: new Date('2024-12-10T09:00:00Z'),
    endDate: new Date('2024-12-10T10:30:00Z'),
    duration: 90,
    maxParticipants: 200,
    questions: [
      {
        type: 'CODING',
        title: 'Palindrome Check',
        difficulty: 'beginner',
        points: 100,
        problemStatement: `Determine if a given string is a palindrome. A palindrome reads the same forward and backward, ignoring spaces and case.`,
        inputFormat: `A single line containing the string to check`,
        outputFormat: `Print "YES" if palindrome, "NO" otherwise`,
        constraints: `• 1 ≤ string length ≤ 10^4
• String may contain spaces and mixed case`,
        examples: [
          {
            input: 'racecar',
            output: 'YES',
            explanation: 'racecar reads same forwards and backwards'
          },
          {
            input: 'hello',
            output: 'NO',
            explanation: 'hello is not a palindrome'
          },
          {
            input: 'A man a plan a canal Panama',
            output: 'YES',
            explanation: 'Ignoring spaces and case, it\'s a palindrome'
          }
        ],
        hints: [
          'Remove spaces and convert to same case',
          'Compare string with its reverse',
          'Or use two-pointer technique'
        ],
        starterCode: {
          javascript: `let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const str = input.trim();
  // Your code here
  
});`,
          python: `import sys
str_input = sys.stdin.read().strip()
# Your code here
`,
          java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String str = sc.nextLine();
        // Your code here
        
        sc.close();
    }
}`
        },
        timeLimit: 2,
        memoryLimit: 128,
        tests: [
          {
            input: 'racecar',
            expectedOutput: 'YES',
            isPublic: true,
            weight: 30
          },
          {
            input: 'hello',
            expectedOutput: 'NO',
            isPublic: true,
            weight: 30
          },
          {
            input: 'A man a plan a canal Panama',
            expectedOutput: 'YES',
            isPublic: false,
            weight: 40
          },
          {
            input: 'Was it a car or a cat I saw',
            expectedOutput: 'YES',
            isPublic: false,
            weight: 50
          },
          {
            input: 'programming',
            expectedOutput: 'NO',
            isPublic: false,
            weight: 50
          }
        ]
      }
    ]
  }
];

async function seedCodingContests() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get the first user as contest creator (or use a specific user)
    const creator = await User.findOne();
    
    if (!creator) {
      console.error('❌ No users found in database. Please create a user first.');
      process.exit(1);
    }

    console.log(`👤 Using user ${creator.name} (${creator.email}) as contest creator`);

    for (const contestData of codingContests) {
      console.log(`\n📝 Creating contest: ${contestData.title}`);
      
      const questions = contestData.questions;
      delete contestData.questions;

      // Create contest
      const contest = await Contest.create({
        ...contestData,
        creator: creator._id,
        startTime: contestData.startDate,
        endTime: contestData.endDate,
        isPublished: true
      });

      console.log(`✅ Contest created: ${contest._id}`);

      // Create questions
      let questionCount = 0;
      for (const questionData of questions) {
        const question = await ContestQuestion.create({
          ...questionData,
          contest: contest._id,
          createdBy: creator._id
        });
        
        questionCount++;
        console.log(`  ✅ Question added: ${question.title} (${question.difficulty})`);
      }

      console.log(`  📊 Total questions: ${questionCount}`);
    }

    const totalQuestions = await ContestQuestion.countDocuments();
    
    console.log('\n🎉 All coding contests seeded successfully!');
    console.log(`\n📋 Summary:`);
    console.log(`  - ${codingContests.length} contests created`);
    console.log(`  - ${totalQuestions} total questions in database`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding contests:', error);
    process.exit(1);
  }
}

seedCodingContests();
