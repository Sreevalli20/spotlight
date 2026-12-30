import { CodingChallenge, CodingTestResult } from '../types';

export interface CodeRunOutcome {
  results: CodingTestResult[];
  logs: string[];
  runtimeError?: string;
  timedOut?: boolean;
  elapsedMs: number;
}

const WORKER_SCRIPT = `
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if (!Object.prototype.hasOwnProperty.call(b, k) || !deepEqual(a[k], b[k])) return false;
    }
    return true;
  }
  return false;
}

function safeFormat(val) {
  try {
    if (val === undefined) return 'undefined';
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

self.onmessage = function (ev) {
  const { code, functionName, testCases } = ev.data;
  const logs = [];
  const originalConsole = { log: (...args) => logs.push(args.map(safeFormat).join(' ')) };

  let targetFn;
  try {
    const factory = new Function('console', code + '\\nreturn typeof ' + functionName + ' === "function" ? ' + functionName + ' : null;');
    targetFn = factory(originalConsole);
  } catch (err) {
    self.postMessage({ runtimeError: 'Syntax / Compile Error: ' + (err && err.message ? err.message : String(err)), results: [], logs });
    return;
  }

  if (typeof targetFn !== 'function') {
    self.postMessage({
      runtimeError: 'Could not find function "' + functionName + '". Please keep the function signature intact.',
      results: [],
      logs
    });
    return;
  }

  const results = testCases.map((tc) => {
    try {
      const clonedArgs = JSON.parse(JSON.stringify(tc.args));
      const actual = targetFn.apply(null, clonedArgs);
      const passed = deepEqual(actual, tc.expected);
      return {
        testId: tc.id,
        label: tc.label,
        passed,
        hidden: Boolean(tc.hidden),
        inputDisplay: safeFormat(tc.args),
        expectedDisplay: safeFormat(tc.expected),
        actualDisplay: safeFormat(actual),
      };
    } catch (err) {
      return {
        testId: tc.id,
        label: tc.label,
        passed: false,
        hidden: Boolean(tc.hidden),
        inputDisplay: safeFormat(tc.args),
        expectedDisplay: safeFormat(tc.expected),
        actualDisplay: 'Error',
        error: err && err.message ? err.message : String(err),
      };
    }
  });

  self.postMessage({ results, logs });
};
`;

/**
 * Executes user JavaScript inside an isolated Blob Web Worker with a strict timeout
 * so infinite loops or runtime errors never block the UI thread.
 */
export function executeChallengeLocally(
  challenge: CodingChallenge,
  code: string,
  timeoutMs = 2000
): Promise<CodeRunOutcome> {
  const started = performance.now();

  return new Promise((resolve) => {
    let settled = false;
    let blobUrl = '';
    let worker: Worker | null = null;

    const cleanup = () => {
      if (worker) {
        worker.terminate();
        worker = null;
      }
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = '';
      }
    };

    try {
      const blob = new Blob([WORKER_SCRIPT], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
    } catch (err) {
      resolve({
        results: [],
        logs: [],
        runtimeError: `Local sandbox unavailable: ${err instanceof Error ? err.message : String(err)}`,
        elapsedMs: Math.round(performance.now() - started),
      });
      return;
    }

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        results: [],
        logs: [],
        timedOut: true,
        runtimeError: `Execution timed out after ${timeoutMs}ms (possible infinite loop).`,
        elapsedMs: Math.round(performance.now() - started),
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      const data = event.data as {
        results: CodingTestResult[];
        logs: string[];
        runtimeError?: string;
      };
      cleanup();
      resolve({
        results: data.results ?? [],
        logs: data.logs ?? [],
        runtimeError: data.runtimeError,
        elapsedMs: Math.round(performance.now() - started),
      });
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        results: [],
        logs: [],
        runtimeError: err.message || 'Runtime execution failed.',
        elapsedMs: Math.round(performance.now() - started),
      });
    };

    worker.postMessage({
      code,
      functionName: challenge.functionName,
      testCases: challenge.testCases,
    });
  });
}
