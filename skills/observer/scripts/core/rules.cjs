#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const { workspaceRoot, auditTelemetryHygiene } = require('./telemetry.cjs');
const { auditTechDebt } = require('./harvester.cjs');

// 1. Synthesized Architecture Rule Verification
function scanHooksOrder(filePath, content) {
  const violations = [];
  const lines = content.split(/\r?\n/);
  let insideComponent = false;
  let componentName = '';
  let inSignature = false;
  let signatureParens = 0;
  let blockStack = [];
  let hasEarlyReturn = false;
  let earlyReturnLine = 0;

  const hasNestedFn = () => blockStack.some((b) => b.kind === 'fn');

  /** Токены строки посимвольно: `}` закрывает блок раньше, чем `{` на той же строке его откроет. */
  const scanBraces = (text) => {
    for (let j = 0; j < text.length; j += 1) {
      const ch = text[j];
      if (ch === '{') {
        const before = text.slice(0, j);
        let kind = 'other';
        if (/(?:=>|\bfunction\b)[^;{}]*$/.test(before)) kind = 'fn';
        else if (/\b(?:if|else|for|while|switch|catch)\b[^;{}]*$/.test(before)) kind = 'if';
        blockStack.push({ kind });
      } else if (ch === '}') {
        if (blockStack.length > 1) blockStack.pop();
      }
    }
  };

  /**
   * Разбор сигнатуры до `{` тела: скобки параметров и фигурные типы возврата
   * (`): { a: T } {`) блоками тела не считаются — тело открывает `{` в конце строки.
   */
  const scanSignature = (text) => {
    for (let j = 0; j < text.length; j += 1) {
      const ch = text[j];
      if (ch === '(') signatureParens += 1;
      else if (ch === ')') signatureParens = Math.max(0, signatureParens - 1);
      else if (ch === '{' && signatureParens === 0 && text.slice(j + 1).trim() === '') {
        inSignature = false;
        return;
      }
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.replace(/\/\/.*$/, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const lineNum = i + 1;

    // Detect React component or Custom Hook definition
    if (!insideComponent) {
      // Имя компонента — PascalCase (обязательно содержит строчную букву: SCREAMING_SNAKE
      // вроде NOOP — это константа, а не компонент), хук — строго useXxx.
      const compMatch = line.match(
        /(?:function\s+((?:[A-Z][a-zA-Z0-9]*[a-z][a-zA-Z0-9]*)|(?:use[A-Z][a-zA-Z0-9]+))|const\s+((?:[A-Z][a-zA-Z0-9]*[a-z][a-zA-Z0-9]*)|(?:use[A-Z][a-zA-Z0-9]+))\s*=\s*(?:React\.)?(?:memo\()?\(?)/,
      );
      if (compMatch) {
        insideComponent = true;
        componentName = compMatch[1] || compMatch[2];
        blockStack = [{ kind: 'comp' }];
        hasEarlyReturn = false;
        earlyReturnLine = 0;
        inSignature = true;
        signatureParens = 0;
        scanSignature(line.slice(compMatch.index + compMatch[0].length));
      }
      continue;
    }

    if (inSignature) {
      scanSignature(line);
      continue;
    }

    const nestedAtStart = hasNestedFn();
    const depthAtStart = blockStack.length;

    // Ранний выход: одиночный `if (...) return` на верхнем уровне тела или `return`
    // внутри многострочного `if`, пока нет вложенной функции (колбэка).
    if (!nestedAtStart && depthAtStart <= 2 && /\bif\s*\(.*?\)\s*return\b/.test(line)) {
      hasEarlyReturn = true;
      earlyReturnLine = lineNum;
    }
    if (
      !hasEarlyReturn &&
      !nestedAtStart &&
      depthAtStart >= 2 &&
      blockStack[blockStack.length - 1].kind === 'if' &&
      /\breturn\b/.test(line)
    ) {
      hasEarlyReturn = true;
      earlyReturnLine = lineNum;
    }

    if (hasEarlyReturn && depthAtStart <= 2 && !nestedAtStart) {
      const hookCallMatch = line.match(/(?<!function\s+|const\s+)\b(use[A-Z][a-zA-Z0-9]*)\s*\(/);
      if (hookCallMatch) {
        violations.push({
          rule: 'Rules of Hooks Guarantee',
          file: path.relative(workspaceRoot, filePath),
          line: lineNum,
          message: `Hook "${hookCallMatch[1]}" called at line ${lineNum} after early return at line ${earlyReturnLine} in component/hook "${componentName}". Move hooks above early returns.`,
        });
      }
    }

    const beforeLen = blockStack.length;
    scanBraces(line);
    // Закрывающая `}` тела компонента/хука: последняя при стеке из одного кадра.
    if (beforeLen === 1 && blockStack.length === 1 && /^\s*}/.test(line)) {
      insideComponent = false;
      hasEarlyReturn = false;
      blockStack = [];
    }
  }
  return violations;
}

function scanRawDtoInUi(filePath, content) {
  const violations = [];
  const normalizedPath = filePath.replace(/\\/g, '/');
  if (!normalizedPath.includes('src/components')) return violations;

  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*import\b/.test(line)) {
      const dtoMatch = line.match(/\b([A-Z][a-zA-Z0-9]*(?:Dto|DTO))\b/);
      if (dtoMatch) {
        violations.push({
          rule: 'Anti-Corruption Layer (ACL)',
          file: path.relative(workspaceRoot, filePath),
          line: i + 1,
          message: `UI component imports raw DTO "${dtoMatch[1]}". Map DTOs to domain entities before UI consumption.`,
        });
      }

      const backendMatch = line.match(/from\s+['"]([^'"]*(?:backend|sqlite|database)[^'"]*)['"]/i);
      if (backendMatch) {
        violations.push({
          rule: 'Anti-Corruption Layer (ACL)',
          file: path.relative(workspaceRoot, filePath),
          line: i + 1,
          message: `UI component directly imports raw data layer "${backendMatch[1]}". Use domain store or ACL service.`,
        });
      }
    }
  }
  return violations;
}

function verifyRules(verbose = true) {
  const violations = [];
  const srcDirectory = path.join(workspaceRoot, 'src');

  function scanDir(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (['node_modules', '.git', 'dist', '.archives', '.tmp'].includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanDir(full);
      } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
        if (entry.name.endsWith('.d.ts')) continue;
        try {
          const stat = fs.statSync(full);
          if (stat.size > 512 * 1024) continue;
          const content = fs.readFileSync(full, 'utf8');
          violations.push(...scanHooksOrder(full, content));
          violations.push(...scanRawDtoInUi(full, content));
        } catch (_) {}
      }
    }
  }

  scanDir(srcDirectory);

  if (verbose) {
    console.log('[RULE VERIFICATION] Checking codebase against synthesized architecture rules:');
    if (violations.length === 0) {
      console.log('  [PASS] 0 rule violations detected across src/. Rules of Hooks and ACL contracts intact.\n');
    } else {
      console.warn(`  [VIOLATION] Found ${violations.length} rule violation(s) in codebase:`);
      violations.forEach((v) => {
        console.warn(`    - [${v.rule}] ${v.file}:${v.line} → ${v.message}`);
      });
      console.warn('');
    }
  }

  return { passed: violations.length === 0, violations };
}

function runPreCommit(jsonMode = false) {
  const hygiene = auditTelemetryHygiene(true, !jsonMode);
  const vRes = verifyRules(!jsonMode);
  const debt = auditTechDebt(!jsonMode);
  const hasErrors = !vRes.passed || !hygiene.healthy;

  const result = {
    passed: !hasErrors,
    hygieneHealthy: hygiene.healthy,
    rulesPassed: vRes.passed,
    ruleViolationsCount: vRes.violations.length,
    debtHygieneCount: debt.hygieneIssues.length,
  };

  if (jsonMode) {
    console.log(JSON.stringify(result, null, 2));
  } else if (!hasErrors) {
    console.log('[PRE-COMMIT PASS] Codebase rules, telemetry schema, and contracts intact.\n');
  } else {
    console.error('\n[PRE-COMMIT FAIL] Pre-commit gate checks failed. Address violations above.\n');
  }

  if (hasErrors) process.exit(1);
  return result;
}

module.exports = {
  scanHooksOrder,
  scanRawDtoInUi,
  verifyRules,
  runPreCommit,
};
