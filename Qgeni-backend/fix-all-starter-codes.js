import mongoose from 'mongoose';
import ContestQuestion from './src/models/ContestQuestion.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/qgenii';

// Correct starter code templates that read from stdin
const starterCodeTemplates = {
  javascript: `let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const [a, b] = input.trim().split(' ').map(Number);
  // Write your code here
  const result = a + b;
  console.log(result);
});`,
  
  python: `import sys
input_data = sys.stdin.read().strip()
a, b = map(int, input_data.split())
# Write your code here
result = a + b
print(result)`,
  
  java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        // Write your code here
        int result = a + b;
        System.out.println(result);
        sc.close();
    }
}`,
  
  cpp: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    // Write your code here
    int result = a + b;
    cout << result << endl;
    return 0;
}`,
  
  c: `#include <stdio.h>

int main() {
    int a, b;
    scanf("%d %d", &a, &b);
    // Write your code here
    int result = a + b;
    printf("%d\\n", result);
    return 0;
}`
};

async function fixStarterCodes() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Find all coding questions
    const questions = await ContestQuestion.find({ type: 'CODING' });
    
    console.log(`📝 Found ${questions.length} coding questions\n`);

    for (const question of questions) {
      console.log(`\nProcessing: ${question.title}`);
      let updated = false;

      // Update each language's starter code
      for (const [lang, template] of Object.entries(starterCodeTemplates)) {
        if (question.starterCode.has(lang)) {
          question.starterCode.set(lang, template);
          updated = true;
          console.log(`  ✓ Updated ${lang} starter code`);
        }
      }

      if (updated) {
        await question.save();
        console.log(`  ✅ Saved changes`);
      } else {
        console.log(`  ⊘ No changes needed`);
      }
    }

    console.log('\n🎉 All starter codes updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixStarterCodes();
