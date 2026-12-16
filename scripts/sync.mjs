#!/usr/bin/env node
// Copies mmdup skills and agents (and the Matt Pocock skills mmdup relies on)
// into a project's .claude/ folder, so they load in every kind of session:
// local CLI, the desktop Code tab, and Claude Code on the web.
//
// Usage:  node scripts/sync.mjs <project-path> [--no-matt] [--force-matt]
//
// Only touches what it manages: .claude/skills/mmdup-*, the agents and Matt
// skills listed in the project's .claude/mmdup.json from the previous run.
// Project-specific skills and agents are never overwritten or removed.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const target = args.find((a) => !a.startsWith('--'));

if (!target) {
  console.error('Usage: node scripts/sync.mjs <project-path> [--no-matt] [--force-matt]');
  process.exit(1);
}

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

const claudeDir = path.join(project, '.claude');
const skillsDest = path.join(claudeDir, 'skills');
const agentsDest = path.join(claudeDir, 'agents');
const manifestPath = path.join(claudeDir, 'mmdup.json');

let previous = { agents: [], mattSkills: [] };
if (fs.existsSync(manifestPath)) {
  try {
    previous = { ...previous, ...JSON.parse(fs.readFileSync(manifestPath, 'utf8')) };
  } catch {
    console.warn('Warning: could not parse existing .claude/mmdup.json; treating as first sync.');
  }
}

fs.mkdirSync(skillsDest, { recursive: true });
fs.mkdirSync(agentsDest, { recursive: true });

const copyDir = (from, to) =>
  fs.cpSync(from, to, { recursive: true, dereference: true, force: true });

// 1. Remove what the previous sync installed.
for (const name of fs.readdirSync(skillsDest)) {
  if (name.startsWith('mmdup-')) fs.rmSync(path.join(skillsDest, name), { recursive: true, force: true });
}
for (const file of previous.agents) fs.rmSync(path.join(agentsDest, file), { force: true });
// Matt Pocock skills from the previous run are replaced one by one in step 4,
// and only when a fresh source copy is found, so a sync without the global
// install (another machine) never removes them.
const managedMatt = new Set(previous.mattSkills);

// 2. mmdup skills.
const skills = fs
  .readdirSync(path.join(kit, 'skills'))
  .filter((n) => fs.existsSync(path.join(kit, 'skills', n, 'SKILL.md')));
for (const name of skills) copyDir(path.join(kit, 'skills', name), path.join(skillsDest, name));

// 3. mmdup agents. A same-named agent the project already owns is left alone.
const agents = [];
const agentConflicts = [];
for (const file of fs.readdirSync(path.join(kit, 'agents')).filter((f) => f.endsWith('.md'))) {
  const dest = path.join(agentsDest, file);
  if (fs.existsSync(dest)) {
    agentConflicts.push(file);
    continue;
  }
  fs.copyFileSync(path.join(kit, 'agents', file), dest);
  agents.push(file);
}

// 4. Matt Pocock skills, copied from the global install.
const mattSkills = [];
const mattMissing = [];
const mattUnmanaged = [];
const mattKept = [];
if (flags.has('--no-matt')) {
  for (const name of managedMatt) {
    if (fs.existsSync(path.join(skillsDest, name))) mattSkills.push(name);
  }
} else {
  const wanted = JSON.parse(fs.readFileSync(path.join(kit, 'scripts', 'matt-skills.json'), 'utf8'));
  const roots = [
    path.join(os.homedir(), '.claude', 'skills'),
    path.join(os.homedir(), '.agents', 'skills'),
  ];
  for (const name of [...wanted.required, ...wanted.optional]) {
    const source = roots.map((r) => path.join(r, name)).find((p) => fs.existsSync(path.join(p, 'SKILL.md')));
    const dest = path.join(skillsDest, name);
    if (!source) {
      if (managedMatt.has(name) && fs.existsSync(dest)) {
        mattSkills.push(name);
        mattKept.push(name);
      } else if (wanted.required.includes(name)) {
        mattMissing.push(name);
      }
      continue;
    }
    if (fs.existsSync(dest) && !managedMatt.has(name) && !flags.has('--force-matt')) {
      mattUnmanaged.push(name);
      continue;
    }
    fs.rmSync(dest, { recursive: true, force: true });
    copyDir(source, dest);
    mattSkills.push(name);
  }
}

// 5. Manifest.
fs.writeFileSync(
  manifestPath,
  JSON.stringify(
    { version, kitPath: kit, syncedAt: new Date().toISOString(), skills, agents, mattSkills },
    null,
    2,
  ) + '\n',
);

// 6. Summary.
console.log(`mmdup ${version} -> ${project}`);
console.log(`  skills: ${skills.length}`);
console.log(`  agents: ${agents.length}`);
if (agentConflicts.length) {
  console.log(`  kept the project's own agents (not replaced): ${agentConflicts.join(', ')}`);
}
if (flags.has('--no-matt')) {
  console.log('  Matt Pocock skills: skipped (--no-matt)');
} else {
  const copied = mattSkills.filter((n) => !mattKept.includes(n));
  console.log(`  Matt Pocock skills copied: ${copied.length ? copied.join(', ') : 'none'}`);
  if (mattKept.length) {
    console.log(`  no global copy found, kept the existing ones: ${mattKept.join(', ')}`);
  }
  if (mattUnmanaged.length) {
    console.log(`  already in the project, left as is (use --force-matt to replace): ${mattUnmanaged.join(', ')}`);
  }
  if (mattMissing.length) {
    console.log(`  NOT FOUND in the global install: ${mattMissing.join(', ')}`);
    console.log('  Install them (npx skills@latest add mattpocock/skills -g) or edit scripts/matt-skills.json if they were renamed.');
  }
}
console.log('Commit .claude/ so cloud sessions get the same files.');
