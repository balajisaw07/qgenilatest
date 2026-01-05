import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const execPromise = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEMP_DIR = path.join(__dirname, '../../temp/code-execution');

// Ensure temp directory exists
async function ensureTempDir() {
  try {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  } catch (err) {
    console.error('Failed to create temp directory:', err);
  }
}

ensureTempDir();

// Language configurations
const LANGUAGE_CONFIG = {
  javascript: {
    extension: 'cjs', // Use .cjs to avoid ES module issues
    compile: null,
    execute: (filePath) => `node "${filePath}"`,
    timeout: 5000,
  },
  python: {
    extension: 'py',
    compile: null,
    execute: (filePath) => `python "${filePath}"`,
    timeout: 5000,
  },
  java: {
    extension: 'java',
    compile: (filePath, className) => `javac "${filePath}"`,
    execute: (filePath, className) => {
      const dir = path.dirname(filePath);
      return `cd "${dir}" && java ${className}`;
    },
    timeout: 10000,
  },
  cpp: {
    extension: 'cpp',
    compile: (filePath, outputPath) => `g++ "${filePath}" -o "${outputPath}"`,
    execute: (outputPath) => `"${outputPath}"`,
    timeout: 5000,
  },
  c: {
    extension: 'c',
    compile: (filePath, outputPath) => `gcc "${filePath}" -o "${outputPath}"`,
    execute: (outputPath) => `"${outputPath}"`,
    timeout: 5000,
  },
};

/**
 * Extract balanced brackets/braces for nested structures
 */
function extractBalanced(str, startIdx, openChar, closeChar) {
  if (startIdx >= str.length || str[startIdx] !== openChar) return null;
  let depth = 0;
  let endIdx = startIdx;
  for (let i = startIdx; i < str.length; i++) {
    if (str[i] === openChar) depth++;
    if (str[i] === closeChar) depth--;
    if (depth === 0) {
      endIdx = i;
      break;
    }
  }
  return depth === 0 ? { content: str.substring(startIdx, endIdx + 1), endIdx } : null;
}

/**
 * Parse input and extract function parameters for function-based code execution
 * Now handles multiple formats and variable names generically
 */
function parseInputForFunction(input, functionName = 'twoSum') {
  if (!input || typeof input !== 'string') return null;
  
  const inputStr = input.trim();
  if (!inputStr) return null;
  
  try {
    // Try to parse as JSON first (most reliable)
    try {
      const parsed = JSON.parse(inputStr);
      if (Array.isArray(parsed)) {
        // Array of parameters: [param1, param2, ...]
        const params = {};
        parsed.forEach((val, idx) => {
          params[`param${idx + 1}`] = val;
        });
        return params;
      } else if (typeof parsed === 'object' && parsed !== null) {
        // Object with named parameters: {nums: [1,2,3], target: 5}
        return parsed;
      }
    } catch (e) {
      // Not JSON, continue with other formats
    }
    
    // First, try simple regex-based parsing for common formats: "var = [x,y,z], var2 = value"
    // This handles: "nums = [3,2,4], target = 6" or "nums = [1,0,12,0,13]"
    const simpleKVParser = /(\w+)\s*=\s*(\[[^\]]+\]|"[^"]*"|'[^']*'|\d+|true|false|null)/g;
    const simpleMatches = [...inputStr.matchAll(simpleKVParser)];
    if (simpleMatches.length > 0) {
      const result = {};
      for (const match of simpleMatches) {
        const varName = match[1];
        let valueStr = match[2];
        
        // Parse array
        if (valueStr.startsWith('[') && valueStr.endsWith(']')) {
          try {
            result[varName] = JSON.parse(valueStr);
          } catch {
            // Manual parsing
            const content = valueStr.slice(1, -1).trim();
            if (content) {
              result[varName] = content.split(',').map(item => {
                const trimmed = item.trim();
                if (/^-?\d+\.?\d*$/.test(trimmed)) {
                  return trimmed.includes('.') ? parseFloat(trimmed) : parseInt(trimmed, 10);
                }
                return trimmed;
              });
            } else {
              result[varName] = [];
            }
          }
        }
        // Parse string
        else if ((valueStr.startsWith('"') && valueStr.endsWith('"')) || 
                 (valueStr.startsWith("'") && valueStr.endsWith("'"))) {
          result[varName] = valueStr.slice(1, -1);
        }
        // Parse number
        else if (/^-?\d+\.?\d*$/.test(valueStr)) {
          result[varName] = valueStr.includes('.') ? parseFloat(valueStr) : parseInt(valueStr, 10);
        }
        // Parse boolean/null
        else if (valueStr === 'true') result[varName] = true;
        else if (valueStr === 'false') result[varName] = false;
        else if (valueStr === 'null') result[varName] = null;
        else result[varName] = valueStr;
      }
      if (Object.keys(result).length > 0) {
        console.log(`[parseInputForFunction] Simple parser found:`, result);
        return result;
      }
    }
    
    // Try comprehensive key-value pairs: "var1 = value1, var2 = value2"
    const result = {};
    let i = 0;
    let foundKV = false;
    
    while (i < inputStr.length) {
      // Skip whitespace and commas at the start
      while (i < inputStr.length && /[\s,]/.test(inputStr[i])) i++;
      if (i >= inputStr.length) break;
      
      // Extract variable name - improved regex to handle edge cases
      const nameMatch = inputStr.substring(i).match(/^(\w+)\s*=\s*/);
      if (!nameMatch) {
        // If we already found some KV pairs, we're done
        if (foundKV) break;
        // Otherwise, try other formats
        break;
      }
      
      foundKV = true;
      const varName = nameMatch[1];
      i += nameMatch[0].length;
      
      // Extract value
      let valueStr = null;
      let value = null;
      
      // Check for array
      if (inputStr[i] === '[') {
        const arrResult = extractBalanced(inputStr, i, '[', ']');
        if (arrResult) {
          valueStr = arrResult.content;
          i = arrResult.endIdx + 1;
          try {
            value = JSON.parse(valueStr);
          } catch {
            // Manual parsing for arrays
            const content = valueStr.slice(1, -1).trim();
            if (content) {
              const items = content.split(',').map(item => {
                const trimmed = item.trim();
                // Try number
                if (/^-?\d+\.?\d*$/.test(trimmed)) {
                  return trimmed.includes('.') ? parseFloat(trimmed) : parseInt(trimmed, 10);
                }
                // Try boolean/null
                if (trimmed === 'true') return true;
                if (trimmed === 'false') return false;
                if (trimmed === 'null') return null;
                // String
                if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || 
                    (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
                  return trimmed.slice(1, -1);
                }
                return trimmed;
              });
              value = items;
            } else {
              value = [];
            }
          }
        }
      }
      // Check for object
      else if (inputStr[i] === '{') {
        const objResult = extractBalanced(inputStr, i, '{', '}');
        if (objResult) {
          valueStr = objResult.content;
          i = objResult.endIdx + 1;
          try {
            value = JSON.parse(valueStr);
          } catch {
            value = valueStr;
          }
        }
      }
      // Check for string
      else if (inputStr[i] === '"' || inputStr[i] === "'") {
        const quote = inputStr[i];
        let endQuote = inputStr.indexOf(quote, i + 1);
        while (endQuote > 0 && inputStr[endQuote - 1] === '\\') {
          endQuote = inputStr.indexOf(quote, endQuote + 1);
        }
        if (endQuote > 0) {
          valueStr = inputStr.substring(i, endQuote + 1);
          i = endQuote + 1;
          try {
            value = JSON.parse(valueStr);
          } catch {
            value = valueStr.slice(1, -1);
          }
        }
      }
      // Try number, boolean, or null
      else {
        const rest = inputStr.substring(i);
        const numberMatch = rest.match(/^(-?\d+\.?\d*)/);
        const boolMatch = rest.match(/^(true|false|null)/);
        
        if (numberMatch) {
          valueStr = numberMatch[1];
          value = valueStr.includes('.') ? parseFloat(valueStr) : parseInt(valueStr, 10);
          i += valueStr.length;
        } else if (boolMatch) {
          valueStr = boolMatch[1];
          value = valueStr === 'true' ? true : valueStr === 'false' ? false : null;
          i += valueStr.length;
        } else {
          // Extract until comma or end
          const untilComma = rest.match(/^([^,]+)/);
          if (untilComma) {
            valueStr = untilComma[1].trim();
            value = valueStr;
            i += valueStr.length;
          } else {
            break;
          }
        }
      }
      
      if (value !== null && value !== undefined) {
        result[varName] = value;
        console.log(`[parseInputForFunction] Parsed ${varName} =`, value);
        
        // Skip any trailing whitespace or commas after the value
        while (i < inputStr.length && /[\s,]/.test(inputStr[i])) i++;
      } else {
        console.log(`[parseInputForFunction] Failed to parse value for ${varName} at position ${i}. Remaining: "${inputStr.substring(i)}"`);
        // Try to continue - maybe there's another variable
        // Skip to next potential variable start
        const nextEq = inputStr.indexOf('=', i);
        if (nextEq > 0) {
          // Find the variable name before the =
          const beforeEq = inputStr.substring(i, nextEq).trim();
          const varMatch = beforeEq.match(/(\w+)\s*$/);
          if (varMatch) {
            i = nextEq - varMatch[0].length;
            continue; // Try again with the next variable
          }
        }
        break; // If we can't continue, break to avoid infinite loop
      }
    }
    
    if (foundKV && Object.keys(result).length > 0) {
      console.log(`[parseInputForFunction] Successfully parsed ${Object.keys(result).length} parameters:`, Object.keys(result));
      return result;
    }
    
    // Try single array format: "[0,1,0,3,12]"
    if (inputStr.startsWith('[') && inputStr.endsWith(']')) {
      try {
        const parsed = JSON.parse(inputStr);
        if (Array.isArray(parsed)) {
          return { param1: parsed };
        }
      } catch {
        // Manual parsing
        const content = inputStr.slice(1, -1).trim();
        if (content) {
          const items = content.split(',').map(item => {
            const trimmed = item.trim();
            if (/^-?\d+\.?\d*$/.test(trimmed)) {
              return trimmed.includes('.') ? parseFloat(trimmed) : parseInt(trimmed, 10);
            }
            return trimmed;
          });
          return { param1: items };
        }
      }
    }
    
    // Try line-based format: "4\n2 7 11 15\n9"
    const lines = inputStr.split('\n').map(l => l.trim()).filter(l => l);
    if (lines.length >= 2 && !lines[0].includes('=')) {
      const params = {};
      lines.forEach((line, idx) => {
        // Try to parse as array of numbers
        const nums = line.split(/\s+/).map(Number).filter(n => !isNaN(n));
        if (nums.length > 1 || (nums.length === 1 && line.trim() === String(nums[0]))) {
          params[`param${idx + 1}`] = nums.length === 1 ? nums[0] : nums;
        } else if (line) {
          // Try to parse as single number
          const num = parseFloat(line);
          if (!isNaN(num)) {
            params[`param${idx + 1}`] = num;
          } else {
            params[`param${idx + 1}`] = line;
          }
        }
      });
      if (Object.keys(params).length > 0) {
        return params;
      }
    }
    
  } catch (e) {
    console.error('Error parsing input:', e);
  }
  
  return null;
}

/**
 * Wrap function-based code for execution
 */
function wrapFunctionCode(code, language, input, functionName = 'twoSum') {
  console.log(`[wrapFunctionCode] Attempting to parse input: "${input}"`);
  const parsed = parseInputForFunction(input, functionName);
  console.log(`[wrapFunctionCode] Parsed result:`, parsed);
  
  if (!parsed || Object.keys(parsed).length === 0) {
    console.error(`[wrapFunctionCode] Failed to parse input: "${input}"`);
    throw new Error(`Could not parse input: "${input}". Expected format: "var1 = value1, var2 = value2" or "[value1, value2]" or line-based format`);
  }
  
  // Get parameter names and values
  const paramNames = Object.keys(parsed);
  const paramValues = paramNames.map(name => parsed[name]);
  
  // For JavaScript: generate variable declarations and function call
  if (language === 'javascript') {
    const varDeclarations = paramNames.map((name, idx) => {
      const value = paramValues[idx];
      return `const ${name} = ${JSON.stringify(value)};`;
    }).join('\n');
    
    // Build function call with all parameters
    const functionCall = `${functionName}(${paramNames.join(', ')})`;
    
    return `
${code}

// Wrapper code to execute the function
${varDeclarations}
const result = ${functionCall};
console.log(JSON.stringify(result));
`;
  } 
  // For Python: generate variable assignments and function call
  else if (language === 'python') {
    const varAssignments = paramNames.map((name, idx) => {
      const value = paramValues[idx];
      return `${name} = ${JSON.stringify(value)}`;
    }).join('\n');
    
    const functionCall = `${functionName}(${paramNames.join(', ')})`;
    
    return `
${code}

# Wrapper code
import json
${varAssignments}
result = ${functionCall}
print(json.dumps(result))
`;
  }
  
  return code; // Fallback to original code
}

/**
 * Extract function name from code
 */
function extractFunctionName(code, language) {
  if (language === 'javascript') {
    // Match: var twoSum = function(...) or function twoSum(...) or const twoSum = (...) =>
    const patterns = [
      /(?:var|let|const)\s+(\w+)\s*=\s*function/,
      /function\s+(\w+)\s*\(/,
      /(?:var|let|const)\s+(\w+)\s*=\s*\([^)]*\)\s*=>/
    ];
    
    for (const pattern of patterns) {
      const match = code.match(pattern);
      if (match) return match[1];
    }
  } else if (language === 'python') {
    const match = code.match(/def\s+(\w+)\s*\(/);
    if (match) return match[1];
  }
  
  return 'twoSum'; // Default function name
}

/**
 * Check if code is function-based (LeetCode style)
 */
function isFunctionBased(code, language) {
  if (language === 'javascript') {
    // Check if code contains function definition but no process.stdin
    const hasFunction = /(?:var|let|const)\s+\w+\s*=\s*function|function\s+\w+\s*\(|(?:var|let|const)\s+\w+\s*=\s*\([^)]*\)\s*=>/.test(code);
    const hasStdin = /process\.stdin|require\s*\(\s*['"]fs['"]/.test(code);
    return hasFunction && !hasStdin;
  } else if (language === 'python') {
    const hasFunction = /def\s+\w+\s*\(/.test(code);
    const hasStdin = /sys\.stdin|input\s*\(/.test(code);
    return hasFunction && !hasStdin;
  }
  return false;
}

/**
 * Execute code with given input and test against expected output
 */
export async function executeCode({ language, code, input, expectedOutput, timeLimit = 2, memoryLimit = 256 }) {
  const config = LANGUAGE_CONFIG[language];
  if (!config) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(7);
  const fileName = `code_${timestamp}_${randomId}`;
  const filePath = path.join(TEMP_DIR, `${fileName}.${config.extension}`);
  
  let compiledPath = filePath;
  if (language === 'cpp' || language === 'c') {
    compiledPath = path.join(TEMP_DIR, fileName);
  }

  const result = {
    passed: false,
    actualOutput: '',
    executionTime: 0,
    memoryUsed: 0,
    error: '',
  };

  try {
    // Check if code is function-based and wrap it
    let codeToWrite = code;
    if (isFunctionBased(code, language) && (language === 'javascript' || language === 'python')) {
      const functionName = extractFunctionName(code, language);
      try {
        codeToWrite = wrapFunctionCode(code, language, input, functionName);
        console.log(`[CodeExecutor] Wrapped function-based code. Function: ${functionName}, Input: ${input.substring(0, 50)}`);
      } catch (wrapError) {
        console.error(`[CodeExecutor] Code wrapping error:`, wrapError);
        result.error = `Code wrapping error: ${wrapError.message}`;
        return result;
      }
    }
    
    // For Java, extract class name and ensure file name matches
    if (language === 'java') {
      const classMatch = code.match(/public\s+class\s+(\w+)/);
      const className = classMatch ? classMatch[1] : 'Solution';
      const javaFilePath = path.join(TEMP_DIR, `${className}.java`);
      await fs.writeFile(javaFilePath, code, 'utf8');
      compiledPath = javaFilePath;
    } else {
      await fs.writeFile(filePath, codeToWrite, 'utf8');
    }

    const startTime = Date.now();

    // Compile if necessary
    if (config.compile) {
      const className = language === 'java' ? path.basename(compiledPath, '.java') : null;
      const compileCmd = language === 'java' 
        ? config.compile(compiledPath, className)
        : config.compile(filePath, compiledPath);
      
      try {
        await execPromise(compileCmd, { timeout: 10000 });
      } catch (compileError) {
        result.error = `Compilation Error: ${compileError.stderr || compileError.message}`;
        return result;
      }
    }

    // Execute code with input via spawn for stdin support
    const className = language === 'java' ? path.basename(compiledPath, '.java') : null;
    const executeCmd = language === 'java'
      ? config.execute(compiledPath, className)
      : config.execute(compiledPath);

    const timeoutMs = (timeLimit * 1000) || config.timeout;
    
    // Use spawn to properly handle stdin
    const executionResult = await new Promise((resolve, reject) => {
      let stdout = '';
      let stderr = '';
      
      // Parse command for spawn
      let cmdParts;
      try {
        cmdParts = executeCmd.match(/(?:[^\s"]+|"[^"]*")+/g) || [executeCmd];
        cmdParts = cmdParts.map(part => part.replace(/"/g, ''));
      } catch (e) {
        return reject({ message: `Command parsing error: ${e.message}` });
      }
      const command = cmdParts[0];
      const args = cmdParts.slice(1);
      
      const child = spawn(command, args, {
        cwd: language === 'java' ? path.dirname(compiledPath) : undefined,
        shell: true,
      });
      
      // Send input to stdin
      if (input) {
        child.stdin.write(input);
      }
      child.stdin.end();
      
      // Collect output
      child.stdout.on('data', (data) => stdout += data.toString());
      child.stderr.on('data', (data) => stderr += data.toString());
      
      // Timeout
      const timer = setTimeout(() => {
        child.kill();
        reject({ killed: true, message: 'Time Limit Exceeded' });
      }, timeoutMs);
      
      child.on('close', (code) => {
        clearTimeout(timer);
        resolve({ stdout, stderr, code });
      });
      
      child.on('error', (error) => {
        clearTimeout(timer);
        reject(error);
      });
    });

    const endTime = Date.now();
    result.executionTime = endTime - startTime;
    result.actualOutput = executionResult.stdout.trim();
    
    // Log execution results for debugging
    if (!result.actualOutput) {
      console.log(`[CodeExecutor] Empty output. stdout: "${executionResult.stdout}", stderr: "${executionResult.stderr}", exit code: ${executionResult.code}`);
    }
    
    // If stdout is empty but stderr has content, include it as error
    if (!result.actualOutput && executionResult.stderr && executionResult.stderr.trim()) {
      result.error = executionResult.stderr.trim();
    }
    
    // Normalize outputs for comparison
    const normalizeOutput = (output) => {
      let normalized = output.replace(/\r\n/g, '\n').trim();
      
      // Try to parse as JSON array/object and re-stringify for consistent formatting
      // This handles cases where outputs are arrays/objects with different spacing
      try {
        const parsed = JSON.parse(normalized);
        if (Array.isArray(parsed) || (typeof parsed === 'object' && parsed !== null)) {
          return JSON.stringify(parsed);
        }
      } catch (e) {
        // Not valid JSON, continue with string normalization
      }
      
      // Normalize array-like strings: remove spaces after [ and before ] and after commas
      // This handles cases like "[ 1, 2 ]" -> "[1,2]" for non-JSON array representations
      // Only apply if it looks like an array (starts with [ and ends with ])
      if (normalized.startsWith('[') && normalized.endsWith(']')) {
        normalized = normalized.replace(/\s*\[\s*/g, '[');
        normalized = normalized.replace(/\s*\]\s*/g, ']');
        normalized = normalized.replace(/\s*,\s*/g, ',');
      }
      
      return normalized;
    };
    
    const actualNormalized = normalizeOutput(result.actualOutput);
    const expectedNormalized = normalizeOutput(expectedOutput);
    result.passed = actualNormalized === expectedNormalized;

    if (executionResult.stderr) {
      result.error = executionResult.stderr;
    }

  } catch (error) {
    if (error.killed) {
      result.error = 'Time Limit Exceeded';
    } else if (error.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER') {
      result.error = 'Memory Limit Exceeded';
    } else {
      result.error = `Runtime Error: ${error.message}`;
    }
  } finally {
    // Clean up temporary files
    try {
      await fs.unlink(filePath).catch(() => {});
      if (compiledPath !== filePath) {
        await fs.unlink(compiledPath).catch(() => {});
      }
      if (language === 'java') {
        const className = path.basename(compiledPath, '.java');
        const classFilePath = path.join(TEMP_DIR, `${className}.class`);
        await fs.unlink(classFilePath).catch(() => {});
      }
    } catch (cleanupError) {
      console.error('Cleanup error:', cleanupError);
    }
  }

  return result;
}

/**
 * Run code against multiple test cases
 */
export async function runTestCases({ language, code, testCases, timeLimit, memoryLimit }) {
  const results = [];
  let passedCount = 0;
  let totalExecutionTime = 0;
  let maxMemoryUsed = 0;

  for (const testCase of testCases) {
    let result;
    try {
      result = await executeCode({
        language,
        code,
        input: testCase.input || '',
        expectedOutput: testCase.expectedOutput,
        timeLimit,
        memoryLimit,
      });
    } catch (error) {
      console.error('Test case execution error:', error);
      result = {
        passed: false,
        actualOutput: '',
        executionTime: 0,
        memoryUsed: 0,
        error: `Execution failed: ${error.message || 'Unknown error'}`,
      };
    }

    results.push({
      testCaseId: testCase._id || null, // Use null for examples (they don't have ObjectId)
      passed: result.passed,
      input: testCase.isPublic ? testCase.input : '***',
      expectedOutput: testCase.isPublic ? testCase.expectedOutput : '***',
      actualOutput: result.actualOutput,
      executionTime: result.executionTime,
      memoryUsed: result.memoryUsed,
      error: result.error,
    });

    if (result.passed) passedCount++;
    totalExecutionTime += result.executionTime;
    maxMemoryUsed = Math.max(maxMemoryUsed, result.memoryUsed);

    // Stop on first failure for non-public test cases in test runs
    if (!result.passed && result.error) {
      break;
    }
  }

  return {
    results,
    passedCount,
    totalCount: testCases.length,
    totalExecutionTime,
    maxMemoryUsed,
  };
}

/**
 * Get submission status based on test results
 */
export function getSubmissionStatus(results, totalTests) {
  if (results.length === 0) return 'PENDING';
  
  const hasCompileError = results.some(r => r.error && r.error.includes('Compilation Error'));
  if (hasCompileError) return 'COMPILATION_ERROR';
  
  const hasRuntimeError = results.some(r => r.error && r.error.includes('Runtime Error'));
  if (hasRuntimeError) return 'RUNTIME_ERROR';
  
  const hasTimeLimit = results.some(r => r.error && r.error.includes('Time Limit'));
  if (hasTimeLimit) return 'TIME_LIMIT_EXCEEDED';
  
  const hasMemoryLimit = results.some(r => r.error && r.error.includes('Memory Limit'));
  if (hasMemoryLimit) return 'MEMORY_LIMIT_EXCEEDED';
  
  const passedCount = results.filter(r => r.passed).length;
  if (passedCount === totalTests) return 'ACCEPTED';
  
  return 'WRONG_ANSWER';
}

