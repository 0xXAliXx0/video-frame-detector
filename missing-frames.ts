interface MissingRangesResult {
    gaps: number[][];
    longest_gap: number[] | null;
    missing_count: number;
}

function mergeSort(arr: number[]): number[] {
  if (arr.length <= 1) return arr;

  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));

  return merge(left, right);
}

function merge(left: number[], right: number[]): number[] {
  const result = new Array(left.length + right.length);
  let i = 0, j = 0, k = 0;

  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      result[k++] = left[i++];
    } else {
      result[k++] = right[j++];
    }
  }

  while (i < left.length) result[k++] = left[i++];
  while (j < right.length) result[k++] = right[j++];

  return result;
}

function findingMissingFrames(frames: number[]): MissingRangesResult {
  // First sort the frames
  const sortedFrames = mergeSort(frames);
  
  const n = sortedFrames.length;
  if (n === 0) return { gaps: [], longest_gap: null, missing_count: 0 };
  if (n === 1) return { gaps: [], longest_gap: null, missing_count: 0 };

  // 🔥 Fast path: fully contiguous?
  let isContiguous = true;
  for (let i = 1; i < n; i++) {
    if (sortedFrames[i] !== sortedFrames[i - 1] + 1) {
      isContiguous = false;
      break;
    }
  }
  if (isContiguous) return { gaps: [], longest_gap: null, missing_count: 0 };

  // 🔥 Otherwise: run optimized unrolled gap detection
  const gaps: number[][] = [];
  let longestStart = 0, longestEnd = -1, maxLen = 0, totalMissing = 0;
  let i = 1;

  // Simplified version without batch processing
  for (; i < n; i++) {
    const a = sortedFrames[i - 1], b = sortedFrames[i];
    const length = b - a - 1;
    if (length > 0) {
      const start = a + 1, end = b - 1;
      totalMissing += length;
      gaps.push([start, end]);
      if (length > maxLen) {
        longestStart = start;
        longestEnd = end;
        maxLen = length;
      }
    }
  }

  return {
    gaps: gaps,
    longest_gap: maxLen > 0 ? [longestStart, longestEnd] : null,
    missing_count: totalMissing,
  };
}

// Generate test data
const generateTestFrames = (size: number, gapPercent: number = 0.3): number[] => {
    const frames: number[] = [];
    for (let i = 1; i <= size; i++) {
        if (Math.random() > gapPercent) {
            frames.push(i);
        }
    }
    // Shuffle to make it unordered
    for (let i = frames.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [frames[i], frames[j]] = [frames[j], frames[i]];
    }

    return frames;
};

// 🔍 EDGE CASE TESTS
const edgeCaseTests = [
    { name: "Empty array", frames: [] },
    { name: "Single frame", frames: [5] },
    { name: "Two consecutive frames", frames: [3, 4] },
    { name: "Two non-consecutive frames", frames: [2, 5] },
    { name: "Perfect sequence", frames: [1, 2, 3, 4, 5] },
    { name: "All same numbers", frames: [3, 3, 3, 3] },
    { name: "Big gap at start", frames: [1, 10, 11, 12] },
    { name: "Big gap at end", frames: [1, 2, 3, 15] },
    { name: "Multiple gaps", frames: [1, 3, 7, 10] },
    { name: "Unsorted input", frames: [5, 1, 3, 4] },
    { name: "Negative numbers", frames: [-2, 0, 3] },
    { name: "Duplicate numbers", frames: [1, 3, 3, 3, 7] },
    { name: "Large numbers", frames: [1000000, 1000005] },
];

console.log("🧪 RUNNING EDGE CASE TESTS:");
console.log("=".repeat(50));

edgeCaseTests.forEach((testCase, index) => {
    console.log(`\n${index + 1}. ${testCase.name}:`);
    console.log(`   Input: [${testCase.frames.join(', ')}]`);
    
    console.time(`   ⏱️  ${testCase.name}`);
    const result = findingMissingFrames(testCase.frames);
    console.timeEnd(`   ⏱️  ${testCase.name}`);
    
    console.log(`   📊 Result:`, JSON.stringify(result, null, 2));
});

// 📊 RANDOM GENERATED TESTS
const testSizes = [10, 100, 1000];

console.log("\n\n🎲 RUNNING RANDOM GENERATED TESTS:");
console.log("=".repeat(50));

testSizes.forEach(size => {
    console.log(`\n📊 Testing with ${size} frames:`);
    
    // Generate test data
    const testFrames = generateTestFrames(size);
    console.log(`   Generated ${testFrames.length} frames (with gaps)`);
    
    // Performance test
    console.time(`   ⏱️  ${size} frames`);
    const result = findingMissingFrames(testFrames);
    console.timeEnd(`   ⏱️  ${size} frames`);
    // Results summary

    console.log(`   📊 Found ${result.gaps.length} gaps`);
    console.log(`   📈 Missing ${result.missing_count} frames total`);
    if (result.longest_gap) {
        console.log(`   🏆 Longest gap: [${result.longest_gap.join(', ')}]`);
    }
});

// 🚀 STRESS TESTS
console.log("\n\n💪 RUNNING STRESS TESTS:");
console.log("=".repeat(50));

const stressTests = [
    { name: "Very large sequence", size: 10000, gapPercent: 0.1 },
    { name: "Many gaps", size: 1000, gapPercent: 0.8 },
    { name: "Almost perfect", size: 5000, gapPercent: 0.05 },
];

stressTests.forEach((test, index) => {
    console.log(`\n${index + 1}. ${test.name}:`);
    console.log(`   Size: ${test.size}, Gap percentage: ${(test.gapPercent * 100)}%`);
    
    console.time(`   ⏱️  ${test.name}`);
    const stressFrames = generateTestFrames(test.size, test.gapPercent);
    const result = findingMissingFrames(stressFrames);
    console.timeEnd(`   ⏱️  ${test.name}`);
    
    console.log(`   📊 Results: ${result.gaps.length} gaps, ${result.missing_count} missing frames`);
});

// ✅ VALIDATION FUNCTION
const validateResult = (frames: number[], result: MissingRangesResult): boolean => {
    try {
        // Sort input frames and remove duplicates
        const sortedUniqueFrames = [...new Set(frames)].sort((a, b) => a - b);
        
        // Check if missing_count matches actual count
        let actualMissing = 0;
        for (let i = 1; i < sortedUniqueFrames.length; i++) {
            actualMissing += Math.max(0, sortedUniqueFrames[i] - sortedUniqueFrames[i-1] - 1);
        }
        
        if (actualMissing !== result.missing_count) {
            console.error(`❌ Missing count mismatch: expected ${actualMissing}, got ${result.missing_count}`);
            return false;
        }
        
        console.log(`✅ Validation passed!`);
        return true;
    } catch (error) {
        console.error(`❌ Validation failed: ${error}`);
        return false;
    }
};

// 🧪 VALIDATION TEST
console.log("\n\n✅ RUNNING VALIDATION TEST:");
console.log("=".repeat(50));

const validationTestFrames = generateTestFrames(100);
const validationResult = findingMissingFrames(validationTestFrames);
console.log(`Input frames count: ${validationTestFrames.length}`);
validateResult(validationTestFrames, validationResult);
