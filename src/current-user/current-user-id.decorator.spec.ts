import { describe, expect, it } from 'vitest';
import { parseUserId } from './current-user-id.decorator.js';

describe('parseUserId', () => {
  it('accepts a positive integer', () => {
    expect(parseUserId('1')).toBe(1);
    expect(parseUserId('42')).toBe(42);
  });

  it.each([undefined, '', '0', '-1', '1.5', 'abc', '1e3', ' 1', ['1', '2']])(
    'rejects %j',
    (value) => {
      expect(parseUserId(value)).toBeNull();
    },
  );
});
