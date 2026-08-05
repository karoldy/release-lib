import { describe, expect, it } from 'vitest';
import { getNextVersions } from '../version.js';

describe('getNextVersions', () => {
  it('should compute next major version', () => {
    expect(getNextVersions('1.2.3').major).toBe('2.0.0');
  });

  it('should compute next minor version', () => {
    expect(getNextVersions('1.2.3').minor).toBe('1.3.0');
  });

  it('should compute next patch version', () => {
    expect(getNextVersions('1.2.3').patch).toBe('1.2.4');
  });

  it('should handle zero versions', () => {
    expect(getNextVersions('0.0.1').major).toBe('1.0.0');
    expect(getNextVersions('0.0.1').minor).toBe('0.1.0');
    expect(getNextVersions('0.0.1').patch).toBe('0.0.2');
  });

  it('should handle large version numbers', () => {
    expect(getNextVersions('99.99.99').major).toBe('100.0.0');
    expect(getNextVersions('99.99.99').minor).toBe('99.100.0');
    expect(getNextVersions('99.99.99').patch).toBe('99.99.100');
  });
});
