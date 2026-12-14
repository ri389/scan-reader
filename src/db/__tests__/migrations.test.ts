import { MIGRATIONS, runMigrations } from '../migrations';

function fakeTarget(start: number) {
  let version = start;
  const applied: number[] = [];
  return {
    applied,
    getUserVersion: () => version,
    apply: (_sql: string, next: number) => {
      applied.push(next);
      version = next;
    },
  };
}

describe('runMigrations', () => {
  it('applies every migration on a fresh database', () => {
    const target = fakeTarget(0);
    expect(runMigrations(target, ['a', 'b', 'c'])).toBe(3);
    expect(target.applied).toEqual([1, 2, 3]);
  });

  it('only applies pending migrations', () => {
    const target = fakeTarget(2);
    expect(runMigrations(target, ['a', 'b', 'c'])).toBe(1);
    expect(target.applied).toEqual([3]);
  });

  it('does nothing when up to date', () => {
    const target = fakeTarget(MIGRATIONS.length);
    expect(runMigrations(target)).toBe(0);
  });
});
