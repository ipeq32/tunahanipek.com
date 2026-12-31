import { describe, expect, it } from 'vitest';
import { registerSchema } from './register';

describe('registerSchema', () => {
  it('stores the email in one form regardless of letter case', () => {
    const email = registerSchema
      .innerType()
      .shape.email.parse('  Someone@Example.COM ');
    expect(email).toBe('someone@example.com');
  });
});
