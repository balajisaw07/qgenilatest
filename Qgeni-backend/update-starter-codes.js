import mongoose from 'mongoose';
import ContestQuestion from './src/models/ContestQuestion.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/qgenii';

async function updateStarterCodes() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Find all questions with title containing "Sum of Two Numbers"
    const questions = await ContestQuestion.find({ title: /Sum of Two Numbers/i });
    
    console.log(`Found ${questions.length} question(s) to update\n`);

    for (const q of questions) {
      console.log(`Updating: ${q.title} (${q._id})`);
      
      // Update all starter codes to read from stdin
      q.starterCode.set('javascript', `let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const [a, b] = input.trim().split(' ').map(Number);
  // Write your code here
  const result = a + b;
  console.log(result);
});`);

      q.starterCode.set('python', `import sys
input_data = sys.stdin.read().strip()
a, b = map(int, input_data.split())
# Write your code here
result = a + b
print(result)`);

      q.starterCode.set('java', `import java.util.*;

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
}`);

      q.starterCode.set('cpp', `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    // Write your code here
    int result = a + b;
    cout << result << endl;
    return 0;
}`);

      q.starterCode.set('c', `#include <stdio.h>

int main() {
    int a, b;
    scanf("%d %d", &a, &b);
    // Write your code here
    int result = a + b;
    printf("%d\\n", result);
    return 0;
}`);

      await q.save();
      console.log('  ✅ Updated all language starter codes\n');
    }

    console.log('🎉 All starter codes updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

updateStarterCodes();
