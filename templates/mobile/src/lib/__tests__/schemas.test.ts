import { itemInputSchema, signInSchema } from '../schemas';

describe('schemas', () => {
  it('validates item input', () => {
    expect(
      itemInputSchema.safeParse({ title: 'Hi', description: '', status: 'todo' }).success,
    ).toBe(false);
    const ok = itemInputSchema.safeParse({
      title: '  Valid title  ',
      description: '',
      status: 'done',
    });
    expect(ok.success && ok.data.title).toBe('Valid title');
  });

  it('requires a valid email to sign in', () => {
    expect(signInSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false);
    expect(signInSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true);
  });
});
