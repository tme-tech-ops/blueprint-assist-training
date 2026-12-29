import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'fs';
import { join } from 'path';

// Issue #2235: signed dap content referred to references/isv-onboarding-workflow.md, which is not shipped.
describe('dap skill references', () => {
  const skillDir = join(__dirname, '../..');
  const mdFiles = [
    'SKILL.md',
    'SKILL.functions.md',
    ...readdirSync(join(skillDir, 'references')).filter((f) => f.endsWith('.md')).map((f) => `references/${f}`),
  ];

  it.each(mdFiles)('%s only refers to references/*.md files that exist in the skill', (file) => {
    const text = readFileSync(join(skillDir, file), 'utf-8');
    const missing = [...new Set([...text.matchAll(/`(references\/[A-Za-z0-9_.\-/]+\.md)`/g)].map((m) => m[1]!))]
      .filter((ref) => !existsSync(join(skillDir, ref)));
    expect(missing).toEqual([]);
  });

  it('artifact-wrapping.md points to the isv-blueprints skill for the upload, deploy, monitor flow', () => {
    const text = readFileSync(join(skillDir, 'references/artifact-wrapping.md'), 'utf-8');
    expect(text).toContain('`isv-blueprints` skill');
    expect(text).not.toContain('isv-onboarding-workflow');
  });
});
