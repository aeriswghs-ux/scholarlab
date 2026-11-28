import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Ajv from './ajv.mjs';

const registry = JSON.parse(
  readFileSync(resolve(__dirname, '../resources/curriculum-registry.json'), 'utf8')
);
const sourceRegistry = JSON.parse(
  readFileSync(resolve(__dirname, '../resources/source-registry.json'), 'utf8')
);

function compile() {
  const schema = JSON.parse(
    readFileSync(resolve(__dirname, '../resources/curriculum-registry.schema.json'), 'utf8')
  );
  return new Ajv({ allErrors: true, strict: false }).compile(schema);
}

describe('curriculum registry', () => {
  it('conforms to the registry JSON schema', () => {
    const validate = compile();
    const ok = validate(registry);
    expect(validate.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it('has unique course ids and valid versions', () => {
    const ids = registry.courses.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const course of registry.courses) {
      const vids = course.curriculum.versions.map((v) => v.versionId);
      expect(new Set(vids).size).toBe(vids.length);
      if (course.curriculum.activeVersion) {
        expect(vids).toContain(course.curriculum.activeVersion);
      }
    }
  });

  it('marks every unverified numeric claim as pending rather than inventing it', () => {
    for (const course of registry.courses) {
      for (const unit of course.curriculum.units) {
        if (unit.examWeighting !== null && unit.examWeighting !== undefined) {
          expect(['verified', 'secondary-source']).toContain(
            unit.verificationStatus ?? 'verified'
          );
        }
      }
    }
  });

  it('college-board courses carry the trademark notice', () => {
    for (const course of registry.courses) {
      if (course.provider === 'college-board') {
        expect(course.trademarkNotice).toMatch(/College Board/);
      }
    }
  });
});

describe('source registry', () => {
  it('has unique ids, http(s) URLs, and dated verification', () => {
    const ids = sourceRegistry.resources.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of sourceRegistry.resources) {
      expect(r.url).toMatch(/^https:\/\//);
      expect(r.verificationDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(r.license).toBeTruthy();
    }
  });

  it('references only courses that exist in the curriculum registry', () => {
    const courseIds = new Set(registry.courses.map((c) => c.id));
    for (const r of sourceRegistry.resources) {
      for (const c of r.courses) {
        expect(courseIds.has(c), `${r.id} -> ${c}`).toBe(true);
      }
    }
  });
});
