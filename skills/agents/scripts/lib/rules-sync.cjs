/**
 * Rules file lifecycle around pull/push for the agents skill.
 * Host project file: rules.path · shared file in the agents-config repo: rules.repoPath.
 * rules.sync: none | pull | push | mirror — controls whether contents are exchanged.
 */

const fs = require('fs');
const path = require('path');
const { loadRules, saveRules, readHash, normalizeRules } = require('./rules-locator.cjs');

function createRulesSync({ agentsDir, projectRoot, cacheDir, runGit }) {
  const stateFile = path.join(cacheDir, 'rules-state.json');

  function readState() {
    try {
      return JSON.parse(fs.readFileSync(stateFile, 'utf-8'));
    } catch {
      return null;
    }
  }

  function writeState(rules, hash) {
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(
      stateFile,
      `${JSON.stringify({ path: rules.path, repoPath: rules.repoPath, hash, syncedAt: new Date().toISOString() }, null, 2)}\n`,
      'utf-8'
    );
  }

  function repoAbs(rules) {
    return path.join(agentsDir, rules.repoPath);
  }

  function resolve(options = {}) {
    const resolved = loadRules(projectRoot);
    if (options.path) {
      resolved.rules = normalizeRules({ ...resolved.rules, path: options.path });
      resolved.hostPath = path.join(projectRoot, resolved.rules.path);
      resolved.hostExists = fs.existsSync(resolved.hostPath);
      resolved.hostHash = readHash(resolved.hostPath);
      resolved.source = 'cli-override';
    }
    const repoFile = repoAbs(resolved.rules);
    return {
      ...resolved,
      repoFile,
      repoExists: fs.existsSync(repoFile),
      repoHash: readHash(repoFile),
      drift: (() => {
        const state = readState();
        if (!state || !state.hash || !resolved.hostHash) return false;
        return state.hash !== resolved.hostHash;
      })()
    };
  }

  function setPath(nextPath) {
    const { rules } = saveRules(projectRoot, { path: nextPath });
    return resolve();
  }

  function restoreSharedFile(rules) {
    try {
      runGit(`checkout -- "${rules.repoPath}"`, { silent: true });
    } catch {
      return false;
    }
    return fs.existsSync(repoAbs(rules));
  }

  /** Push pre-step: copy host → repo when mode allows, otherwise keep the shared file intact. */
  function preparePush(options = {}) {
    const state = resolve(options);
    const { rules } = state;
    if (rules.sync === 'push' || rules.sync === 'mirror') {
      if (!state.hostExists) {
        console.warn(`[rules] ${rules.path} not found — shared copy ${rules.repoPath} left untouched.`);
        return state;
      }
      fs.mkdirSync(path.dirname(state.repoFile), { recursive: true });
      fs.copyFileSync(state.hostPath, state.repoFile);
      writeState(rules, state.hostHash);
      console.log(`[rules] Synced ${rules.path} → .agents/${rules.repoPath} (mode: ${rules.sync}).`);
      return state;
    }
    if (!state.repoExists) {
      const restored = restoreSharedFile(rules);
      console.log(restored
        ? `[rules] Restored shared .agents/${rules.repoPath} from HEAD (deletion not propagated).`
        : `[rules] Warning: shared .agents/${rules.repoPath} is missing and cannot be restored from HEAD.`);
    }
    return state;
  }

  /** Pull post-step: copy repo → host when mode allows, guarded against local drift. */
  function applyAfterPull({ force = false, path: rulesPath = null } = {}) {
    const state = resolve({ path: rulesPath });
    const { rules } = state;
    if (rules.sync !== 'pull' && rules.sync !== 'mirror') return state;
    if (!state.repoExists) {
      console.warn(`[rules] Shared .agents/${rules.repoPath} not found — ${rules.path} left untouched.`);
      return state;
    }
    const previous = readState();
    const localDrift = Boolean(previous && previous.hash && state.hostExists && previous.hash !== state.hostHash);
    if (localDrift && !force) {
      console.warn(`[rules] ${rules.path} has local edits since last sync — skipped. Re-run with --force to overwrite.`);
      return state;
    }
    fs.mkdirSync(path.dirname(state.hostPath), { recursive: true });
    fs.copyFileSync(state.repoFile, state.hostPath);
    writeState(rules, state.repoHash);
    console.log(`[rules] Applied .agents/${rules.repoPath} → ${rules.path} (mode: ${rules.sync}).`);
    return resolve();
  }

  function verify(options = {}) {
    const state = resolve(options);
    return {
      path: state.rules.path,
      repoPath: state.rules.repoPath,
      scope: state.rules.scope,
      scopes: state.rules.scopes.map((entry) => entry.path),
      targets: state.rules.targets,
      sync: state.rules.sync,
      source: state.source,
      configFile: state.file,
      hostExists: state.hostExists,
      repoExists: state.repoExists,
      localDrift: state.drift
    };
  }

  return { resolve, setPath, preparePush, applyAfterPull, verify };
}

module.exports = { createRulesSync };
