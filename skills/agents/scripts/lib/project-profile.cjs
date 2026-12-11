/**
 * Project profile for the agents skill.
 * Two layers:
 *  - tracked  `.agents/project.config.json` — travels with the project branch (branch, project skills, rules paths)
 *  - machine  `.agents/.cache/project.json`  — local cache with the full skill classification
 */

const fs = require('fs');
const path = require('path');
const { loadRules, saveRules } = require('./rules-locator.cjs');

const TRACKED_CONFIG_NAME = 'project.config.json';

function createProjectProfile({ agentsDir, cacheDir, runGit }) {
  const configFile = path.join(cacheDir, 'project.json');
  const trackedFile = path.join(agentsDir, TRACKED_CONFIG_NAME);
  const skillsDir = path.join(agentsDir, 'skills');
  const projectRoot = path.resolve(agentsDir, '..');

  function getAvailableSkills() {
    if (!fs.existsSync(skillsDir)) return [];
    return fs.readdirSync(skillsDir).filter((name) => fs.statSync(path.join(skillsDir, name)).isDirectory());
  }

  function getRemoteCommonSkills() {
    try {
      const raw = runGit('ls-tree --name-only origin/main skills/', { silent: true });
      return raw
        .trim()
        .split('\n')
        .map((line) => line.replace(/^skills\//, '').trim())
        .filter(Boolean)
        .map((name) => (name === 'initialization' ? 'agents' : name));
    } catch {
      return [];
    }
  }

  function getUnclassifiedSkills(config) {
    if (!config) return [];
    const projectSkills = config.projectSkills || [];
    const commonSkills = Array.isArray(config.commonSkills) ? config.commonSkills : getRemoteCommonSkills();
    const known = new Set([...projectSkills, ...commonSkills]);
    return getAvailableSkills().filter((skill) => !known.has(skill));
  }

  /** Tracked config: the part that must arrive on another host together with the project branch. */
  function readTracked() {
    if (!fs.existsSync(trackedFile)) return null;
    try {
      const data = JSON.parse(fs.readFileSync(trackedFile, 'utf-8'));
      return data && data.projectBranch ? data : null;
    } catch {
      return null;
    }
  }

  function writeTracked(config) {
    const tracked = {
      version: 1,
      projectBranch: config.projectBranch,
      projectSkills: [...(config.projectSkills || [])].sort(),
      commonSkills: [...(config.commonSkills || [])].sort(),
      rules: config.rules || loadRules(projectRoot).rules,
      updatedAt: new Date().toISOString()
    };
    fs.writeFileSync(trackedFile, `${JSON.stringify(tracked, null, 2)}\n`, 'utf-8');
  }

  function writeCache(config) {
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(configFile, JSON.stringify({ ...config, updatedAt: new Date().toISOString() }, null, 2), 'utf-8');
  }

  function writeConfig(config) {
    writeCache(config);
    writeTracked(config);
    const full = { ...config, unclassifiedSkills: getUnclassifiedSkills(config) };
    return full;
  }

  function getProjectConfig() {
    if (fs.existsSync(configFile)) {
      try {
        const config = JSON.parse(fs.readFileSync(configFile, 'utf-8'));
        config.unclassifiedSkills = getUnclassifiedSkills(config);
        return config;
      } catch {
        /* fall through to tracked config */
      }
    }
    const tracked = readTracked();
    if (!tracked) return null;
    const remoteCommon = getRemoteCommonSkills();
    const projectSkills = tracked.projectSkills || [];
    const trackedCommon = Array.isArray(tracked.commonSkills) ? tracked.commonSkills : [];
    const hydrated = {
      projectBranch: tracked.projectBranch,
      projectSkills,
      commonSkills: trackedCommon.length > 0
        ? trackedCommon.filter((skill) => !projectSkills.includes(skill))
        : (remoteCommon.length > 0
          ? remoteCommon.filter((skill) => !projectSkills.includes(skill))
          : getAvailableSkills().filter((skill) => !projectSkills.includes(skill))),
      updatedAt: tracked.updatedAt || null,
      hydratedFrom: TRACKED_CONFIG_NAME
    };
    writeCache(hydrated);
    const config = { ...hydrated, unclassifiedSkills: getUnclassifiedSkills(hydrated) };
    return config;
  }

  function setProjectConfig(branch, skills = [], commonSkills = null) {
    const allSkills = getAvailableSkills();
    const projSkills = Array.isArray(skills) ? skills : [skills].filter(Boolean);
    const commSkills = commonSkills !== null
      ? (Array.isArray(commonSkills) ? commonSkills : [commonSkills].filter(Boolean))
      : allSkills.filter((s) => !projSkills.includes(s));

    return writeConfig({
      projectBranch: branch,
      projectSkills: projSkills.sort(),
      commonSkills: commSkills.sort(),
      rules: loadRules(projectRoot).rules
    });
  }

  function classifySkill(skill, type) {
    const config = getProjectConfig();
    if (!config || !config.projectBranch) {
      console.error('[sync] Error: Project profile not set. Run "sync.cjs project-set <branch> [skills...]" first.');
      process.exit(1);
    }
    if (!getAvailableSkills().includes(skill)) {
      console.error(`[sync] Error: Skill "${skill}" does not exist in .agents/skills/`);
      process.exit(1);
    }

    const projectSkills = new Set(config.projectSkills || []);
    const commonSkills = new Set(Array.isArray(config.commonSkills) ? config.commonSkills : getRemoteCommonSkills());

    if (type === 'project') {
      projectSkills.add(skill);
      commonSkills.delete(skill);
    } else if (type === 'common') {
      commonSkills.add(skill);
      projectSkills.delete(skill);
    } else {
      console.error(`[sync] Error: Type must be "common" or "project", got "${type}"`);
      process.exit(1);
    }

    return writeConfig({
      projectBranch: config.projectBranch,
      projectSkills: Array.from(projectSkills).sort(),
      commonSkills: Array.from(commonSkills).sort(),
      rules: config.rules || loadRules(projectRoot).rules
    });
  }

  function resetProjectConfig() {
    if (!fs.existsSync(configFile)) return false;
    fs.unlinkSync(configFile);
    return true;
  }

  function getRulesConfig() {
    return loadRules(projectRoot);
  }

  function setRulesConfig(patch) {
    return saveRules(projectRoot, patch);
  }

  function getRemoteBranches() {
    try {
      const raw = runGit('ls-remote --heads origin', { silent: true });
      const branches = [];
      for (const line of raw.trim().split('\n')) {
        const parts = line.trim().split(/\s+/);
        if (parts[1] && parts[1].startsWith('refs/heads/')) {
          const branch = parts[1].replace('refs/heads/', '');
          if (branch !== 'main') branches.push(branch);
        }
      }
      return branches;
    } catch {
      return [];
    }
  }

  function getCurrentBranch() {
    try {
      return runGit('branch --show-current', { silent: true }).trim();
    } catch {
      return '';
    }
  }

  return {
    getAvailableSkills,
    getRemoteCommonSkills,
    getUnclassifiedSkills,
    getProjectConfig,
    setProjectConfig,
    classifySkill,
    resetProjectConfig,
    getRulesConfig,
    setRulesConfig,
    getRemoteBranches,
    getCurrentBranch,
    readTracked
  };
}

module.exports = { createProjectProfile, TRACKED_CONFIG_NAME };
