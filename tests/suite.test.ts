import { describe, it, expect } from 'vitest';
import {
  createTestSuite,
  addTestCase,
  removeTestCase,
  findTestCase,
  validateTestSuite,
} from '../src/index.js';

describe('createTestSuite', () => {
  it('creates an empty suite with timestamps', () => {
    const suite = createTestSuite({ name: 'Core Suite' });

    expect(suite.id).toBeTruthy();
    expect(suite.name).toBe('Core Suite');
    expect(suite.cases).toEqual([]);
    expect(suite.createdAt).toBeTruthy();
    expect(suite.updatedAt).toBeTruthy();
  });

  it('rejects empty names', () => {
    expect(() => createTestSuite({ name: '   ' })).toThrow('Test suite name is required');
  });

  it('accepts optional metadata and description', () => {
    const suite = createTestSuite({
      name: 'Suite',
      description: 'desc',
      metadata: { owner: 'team' },
      id: 'fixed-id',
    });

    expect(suite.description).toBe('desc');
    expect(suite.metadata).toEqual({ owner: 'team' });
    expect(suite.id).toBe('fixed-id');
  });
});

describe('addTestCase', () => {
  it('adds a case and updates the suite timestamp', () => {
    const suite = createTestSuite({ name: 'Suite' });
    const updated = addTestCase(suite, { name: 'should work', type: 'unit' });

    expect(updated.cases).toHaveLength(1);
    expect(updated.cases[0]?.name).toBe('should work');
    expect(updated.updatedAt >= suite.updatedAt).toBe(true);
  });

  it('rejects duplicate case ids', () => {
    const suite = createTestSuite({ name: 'Suite' });
    const withCase = addTestCase(suite, { name: 'a', type: 'unit', id: 'dup' });

    expect(() =>
      addTestCase(withCase, { name: 'b', type: 'unit', id: 'dup' }),
    ).toThrow("already exists");
  });
});

describe('removeTestCase', () => {
  it('removes a case by id', () => {
    const suite = addTestCase(createTestSuite({ name: 'Suite' }), {
      name: 'a',
      type: 'unit',
      id: 'case-1',
    });

    const updated = removeTestCase(suite, 'case-1');
    expect(updated.cases).toHaveLength(0);
  });

  it('throws when case is missing', () => {
    const suite = createTestSuite({ name: 'Suite' });
    expect(() => removeTestCase(suite, 'missing')).toThrow('not found');
  });
});

describe('findTestCase', () => {
  it('finds a case within a suite', () => {
    const suite = addTestCase(createTestSuite({ name: 'Suite' }), {
      name: 'a',
      type: 'unit',
      id: 'case-1',
    });

    expect(findTestCase(suite, 'case-1')?.name).toBe('a');
    expect(findTestCase(suite, 'missing')).toBeUndefined();
  });
});

describe('validateTestSuite', () => {
  it('validates a well-formed suite', () => {
    const suite = addTestCase(createTestSuite({ name: 'Suite' }), {
      name: 'a',
      type: 'unit',
    });

    expect(validateTestSuite(suite).valid).toBe(true);
  });

  it('detects duplicate case ids', () => {
    const suite = createTestSuite({ name: 'Suite' });
    suite.cases.push(
      { id: 'dup', name: 'a', type: 'unit', status: 'planned' },
      { id: 'dup', name: 'b', type: 'unit', status: 'planned' },
    );

    const result = validateTestSuite(suite);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.message.includes('Duplicate'))).toBe(true);
  });
});
