import { describe, expect, it } from 'vitest';
import { greeting } from './greeting';

describe('greeting', () => {
  it('greets a named person', () => {
    expect(greeting('Ada')).toBe('Hello, Ada');
  });

  it('trims whitespace', () => {
    expect(greeting('  Ada  ')).toBe('Hello, Ada');
  });

  it('falls back for an empty name', () => {
    expect(greeting('   ')).toBe('Hello, stranger');
  });
});
