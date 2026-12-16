#!/usr/bin/env node
// Copies mmdup skills and agents (and the Matt Pocock skills mmdup relies on)
// into a project's .claude/ and .agents/ folders so they load on any coding-agent
// host: Claude Code, Cursor, Codex, Copilot, and similar. Copy, do not symlink
// (this kit is used on Windows).
//
// Usage (any of these):
//   npx --yes github:Mr3DWeb/startup-kit
//   npx --yes github:Mr3DWeb/startup-kit -- .
//   node path/to/startup-kit/scripts/sync.mjs [project-path] [--no-matt] [--force-matt]
//
// With no project path, syncs into the current working directory.
// Only touches what it manages: skills/mmdup-*, the agents and Matt skills
// listed in the project's .claude/mmdup.json from the previous run.
// Project-specific skills and agents are never overwritten or removed.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
let positional = args.filter((a) => !a.startsWith('--'));

if (positional[0] === 'sync') positional = positional.slice(1);

if (flags.has('--help') || flags.has('-h') || positional[0] === 'help') {
  console.log(`mmdup — install the pipeline into a project

Usage:
  npx --yes github:Mr3DWeb/startup-kit
  npx --yes github:Mr3DWeb/startup-kit -- [project-path] [--no-matt] [--force-matt]
  mmdup [project-path] [--no-matt] [--force-matt]

With no project path, uses the current directory.
Flags:
  --no-matt      skip copying Matt Pocock skills
  --force-matt   replace Matt skills even if the project already has them
`);
  process.exit(0);
}

const target = positional[0] || process.cwd();

const kit = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const project = path.resolve(target);

if (!fs.existsSync(project) || !fs.statSync(project).isDirectory()) {
  console.error(`Not a directory: ${project}`);
  process.exit(1);
}
if (project === kit) {
  console.error('Refusing to sync mmdup into itself. Pass a project path.');
  process.exit(1);
}

const version = JSON.parse(
  fs.readFileSync(path.join(kit, '.claude-plugin', 'plugin.json'), 'utf8'),
).version;

const hosts = [
  { name: 'claude', dir: path.join(project, '.claude') },
  { name: 'agents', dir: path.join(project, '.agents') },
];

const primaryManifest = path.join(project, '.claude', 'mmdup.json');

let previous = { agents: [], mattSkills: [] };
if (fs.existsSync(primaryManifest)) {
  try {
    previous = { ...previous, ...JSON.parse(fs.readFileSync(primaryManifest, 'utf8')) };
  } catch {
    console.warn('Warning: could not parse existing .claude/mmdup.json; treating as first sync.');
  }
}

const copyDir = (from, to) =>
  fs.cpSync(from, to, { recursive: true, dereference: true, force: true });

const ensureDir = (p) => fs.mkdirSync(p, { recursive: true });

const skillNames = fs
  .readdirSync(path.join(kit, 'skills'))
  .filter((n) => fs.existsSync(path.join(kit, 'skills', n, 'SKILL.md')));

const kitAgentFiles = fs
  .readdirSync(path.join(kit, 'agents'))
  .filter((f) => f.endsWith('.md'));

const managedMatt = new Set(previous.mattSkills);
const agentConflicts = [];
const installedAgents = [];

// Matt Pocock resolution (once), then copy into every host.
const mattSkills = [];
const mattMissing = [];
const mattUnmanaged = [];
const mattKept = [];
const mattSources = new Map(); // name -> source path (or null = keep existing)

if (flags.has('--no-matt')) {
  for (const name of managedMatt) mattSkills.push(name);
} else {
  const wanted = JSON.parse(fs.readFileSync(path.join(kit, 'scripts', 'matt-skills.json'), 'utf8'));
  const roots = [
    path.join(os.homedir(), '.claude', 'skills'),
    path.join(os.homedir(), '.agents', 'skills'),
  ];
  for (const name of [...wanted.required, ...wanted.optional]) {
    const source = roots.map((r) => path.join(r, name)).find((p) => fs.existsSync(path.join(p, 'SKILL.md')));
    if (!source) {
      if (managedMatt.has(name)) {
        mattSkills.push(name);
        mattKept.push(name);
        mattSources.set(name, null);
      } else if (wanted.required.includes(name)) {
        mattMissing.push(name);
      }
      continue;
    }
    mattSources.set(name, source);
    mattSkills.push(name);
  }
}

for (const host of hosts) {
  const skillsDest = path.join(host.dir, 'skills');
  const agentsDest = path.join(host.dir, 'agents');
  ensureDir(skillsDest);
  ensureDir(agentsDest);

  // 1. Remove what the previous sync installed on this host.
  if (fs.existsSync(skillsDest)) {
    for (const name of fs.readdirSync(skillsDest)) {
      if (name.startsWith('mmdup-')) fs.rmSync(path.join(skillsDest, name), { recursive: true, force: true });
    }
  }
  for (const file of previous.agents) {
    fs.rmSync(path.join(agentsDest, file), { force: true });
  }

  // 2. mmdup skills.
  for (const name of skillNames) {
    copyDir(path.join(kit, 'skills', name), path.join(skillsDest, name));
  }

  // 3. mmdup agents. A same-named agent the project already owns is left alone.
  for (const file of kitAgentFiles) {
    const dest = path.join(agentsDest, file);
    const projectOwned = fs.existsSync(dest) && !previous.agents.includes(file);

    if (host.name === 'claude') {
      if (projectOwned) {
        if (!agentConflicts.includes(file)) agentConflicts.push(file);
        continue;
      }
      fs.copyFileSync(path.join(kit, 'agents', file), dest);
      installedAgents.push(file);
      continue;
    }

    // .agents mirrors what .claude accepted; skip conflicts and foreign files.
    if (agentConflicts.includes(file) || projectOwned) continue;
    fs.copyFileSync(path.join(kit, 'agents', file), dest);
  }

  // 4. Matt Pocock skills.
  if (flags.has('--no-matt')) {
    // leave existing managed copies
  } else {
    for (const [name, source] of mattSources) {
      const dest = path.join(skillsDest, name);
      if (source === null) {
        // keep existing if present
        continue;
      }
      if (fs.existsSync(dest) && !managedMatt.has(name) && !flags.has('--force-matt')) {
        if (!mattUnmanaged.includes(name)) mattUnmanaged.push(name);
        continue;
      }
      fs.rmSync(dest, { recursive: true, force: true });
      copyDir(source, dest);
    }
  }

  // 5. Manifest on each host (same content; .claude is canonical).
  const manifest = {
    version,
    kitPath: kit,
    syncedAt: new Date().toISOString(),
    skills: skillNames,
    agents: installedAgents,
    mattSkills,
    hosts: ['.claude', '.agents'],
  };
  fs.writeFileSync(path.join(host.dir, 'mmdup.json'), JSON.stringify(manifest, null, 2) + '\n');
}

// 6. Product instructions: AGENTS.md is the source of truth; CLAUDE.md only points at it.
const agentsMdKit = path.join(kit, 'skills', 'mmdup-setup', 'templates', 'AGENTS.md');
const agentsMdProject = path.join(project, 'AGENTS.md');
const claudeMdProject = path.join(project, 'CLAUDE.md');
if (!fs.existsSync(agentsMdProject) && fs.existsSync(agentsMdKit)) {
  fs.copyFileSync(agentsMdKit, agentsMdProject);
  console.log('  wrote AGENTS.md from template (edit for this product)');
}
if (!fs.existsSync(claudeMdProject)) {
  fs.writeFileSync(claudeMdProject, '@AGENTS.md\n');
  console.log('  wrote CLAUDE.md -> @AGENTS.md');
} else {
  const claudeBody = fs.readFileSync(claudeMdProject, 'utf8').trim();
  // Only rewrite if it still looks like the old full mmdup template (not a pointer).
  if (claudeBody.includes('## mmdup') && claudeBody.includes('STATUS.md') && !claudeBody.includes('@AGENTS.md')) {
    if (!fs.existsSync(agentsMdProject)) {
      fs.writeFileSync(agentsMdProject, claudeBody + '\n');
      console.log('  moved project instructions from CLAUDE.md into AGENTS.md');
    }
    fs.writeFileSync(claudeMdProject, '@AGENTS.md\n');
    console.log('  rewrote CLAUDE.md -> @AGENTS.md');
  }
}

// 7. Summary.
console.log(`mmdup ${version} -> ${project}`);
console.log(`  hosts: .claude/ and .agents/ (copied, not symlinked)`);
console.log(`  skills: ${skillNames.length}`);
console.log(`  agents: ${installedAgents.length}`);
if (agentConflicts.length) {
  console.log(`  kept the project's own agents (not replaced): ${agentConflicts.join(', ')}`);
}
if (flags.has('--no-matt')) {
  console.log('  Matt Pocock skills: skipped (--no-matt)');
} else {
  const copied = mattSkills.filter((n) => !mattKept.includes(n) && !mattUnmanaged.includes(n));
  console.log(`  Matt Pocock skills copied: ${copied.length ? copied.join(', ') : 'none'}`);
  if (mattKept.length) {
    console.log(`  no global copy found, kept the existing ones: ${mattKept.join(', ')}`);
  }
  if (mattUnmanaged.length) {
    console.log(`  already in the project, left as is (use --force-matt to replace): ${mattUnmanaged.join(', ')}`);
  }
  if (mattMissing.length) {
    console.log(`  NOT FOUND in the global install: ${mattMissing.join(', ')}`);
    console.log(
      '  Install them (npx skills@latest add mattpocock/skills -g) or edit scripts/matt-skills.json if they were renamed.',
    );
  }
}
console.log('Commit .claude/, .agents/, AGENTS.md, and CLAUDE.md so every host sees the same files.');
