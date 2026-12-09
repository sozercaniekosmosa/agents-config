/**
 * Rules file locator for the agents skill.
 * Single source of truth: `.agents/project.config.json` → { rules }.
 * The file is tracked on the project branch, so the rules location arrives on another host with `pull`.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const CONFIG_NAME = 'project.config.json';
const RULES_SCOPES = ['single', 'monorepo'];
const RULES_SYNC_MODES = ['none', 'pull', 'push', 'mirror'];
const SCAN_SKIP = new Set([
  '.agents', '.cache', '.git', '.tmp', '.trash', '.vite', '.storage', '.build-temp',
  'node_modules', 'dist', 'build', 'coverage', 'public'
]);

const DEFAULT_RULES = Object.freeze({
  path: 'AGENTS.md',
  repoPath: 'AGENTS.md',
  scope: 'single',
  scopes: [],
  targets: [],
  sync: 'none'
});

function sha256(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function readHash(file) {
  try {
    return sha256(fs.readFileSync(file));
  } catch {
    return null;
  }
}

function toRelative(value) {
  return String(value).trim().replace(/\\/g, '/').replace(/^\.\//, '');
}

function normalizeRelPath(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`[rules] "${field}" must be a non-empty string`);
  }
  const normalized = toRelative(value);
  if (path.isAbsolute(normalized) || normalized.split('/').includes('..')) {
    throw new Error(`[rules] "${field}" must be a relative path inside the project, got: ${value}`);
  }
  return normalized;
}

function normalizeRules(raw = {}) {
  const rules = { ...DEFAULT_RULES, ...(raw || {}) };
  rules.path = normalizeRelPath(rules.path, 'rules.path');
  rules.repoPath = normalizeRelPath(rules.repoPath, 'rules.repoPath');
  if (!RULES_SCOPES.includes(rules.scope)) {
    throw new Error(`[rules] "rules.scope" must be one of ${RULES_SCOPES.join('|')}, got: ${rules.scope}`);
  }
  if (!RULES_SYNC_MODES.includes(rules.sync)) {
    throw new Error(`[rules] "rules.sync" must be one of ${RULES_SYNC_MODES.join('|')}, got: ${rules.sync}`);
  }
  rules.scopes = (Array.isArray(rules.scopes) ? rules.scopes : []).map((entry) => {
    const source = typeof entry === 'string' ? { path: entry } : entry || {};
    return {
      path: normalizeRelPath(source.path, 'rules.scopes[].path'),
      appliesTo: Array.isArray(source.appliesTo) ? source.appliesTo.map(String) : []
    };
  });
  rules.targets = (Array.isArray(rules.targets) ? rules.targets : []).map(String);
  if (rules.scope === 'single') rules.scopes = [];
  return rules;
}

function configFile(projectRoot) {
  return path.join(projectRoot, '.agents', CONFIG_NAME);
}

function readConfig(projectRoot) {
  const file = configFile(projectRoot);
  if (!fs.existsSync(file)) return { file, data: {}, exists: false };
  try {
    return { file, data: JSON.parse(fs.readFileSync(file, 'utf-8')), exists: true };
  } catch (err) {
    throw new Error(`[rules] Cannot parse ${CONFIG_NAME}: ${err.message}`);
  }
}

function writeConfig(projectRoot, patch) {
  const { file, data } = readConfig(projectRoot);
  const next = { ...data, ...patch, updatedAt: new Date().toISOString() };
  fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`, 'utf-8');
  return next;
}

function scanScopedRules(projectRoot, maxDepth = 3, fileName = DEFAULT_RULES.path) {
  const found = [];
  let level = [projectRoot];
  for (let depth = 0; depth < maxDepth && level.length > 0; depth += 1) {
    const next = [];
    for (const dir of level) {
      let entries = [];
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const entry of entries) {
        const abs = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (!SCAN_SKIP.has(entry.name) && !entry.name.startsWith('.')) next.push(abs);
          continue;
        }
        if (entry.name !== path.basename(fileName)) continue;
        const rel = path.relative(projectRoot, abs).replace(/\\/g, '/');
        if (rel !== fileName) found.push(rel);
      }
    }
    level = next;
  }
  return found.sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));
}

function detect(projectRoot) {
  const rootFile = path.join(projectRoot, DEFAULT_RULES.path);
  if (fs.existsSync(rootFile)) return { rules: { ...DEFAULT_RULES }, source: 'detected-root' };
  const scoped = scanScopedRules(projectRoot);
  if (scoped.length > 0) {
    return {
      rules: {
        ...DEFAULT_RULES,
        path: scoped[0],
        scope: 'monorepo',
        scopes: scoped.map((entry) => ({ path: entry, appliesTo: [] }))
      },
      source: 'detected-scoped'
    };
  }
  return { rules: { ...DEFAULT_RULES }, source: 'default' };
}

/**
 * Resolve rules config: explicit config → autodetect (root, then scoped/monorepo) → defaults.
 */
function loadRules(projectRoot) {
  const { file, data, exists } = readConfig(projectRoot);
  const resolved = exists && data.rules
    ? { rules: normalizeRules(data.rules), source: 'config' }
    : detect(projectRoot);
  const { rules } = resolved;
  const hostPath = path.join(projectRoot, rules.path);
  return {
    ...resolved,
    file,
    configExists: exists,
    hostPath,
    hostExists: fs.existsSync(hostPath),
    hostHash: readHash(hostPath),
    repoPathAbs: path.join(projectRoot, '.agents', rules.repoPath)
  };
}

function saveRules(projectRoot, patch) {
  const current = loadRules(projectRoot);
  const nextRules = normalizeRules({ ...current.rules, ...(patch || {}) });
  const config = writeConfig(projectRoot, { rules: nextRules });
  return { rules: nextRules, config };
}

module.exports = {
  CONFIG_NAME,
  DEFAULT_RULES,
  RULES_SCOPES,
  RULES_SYNC_MODES,
  normalizeRules,
  loadRules,
  saveRules,
  readHash
};
