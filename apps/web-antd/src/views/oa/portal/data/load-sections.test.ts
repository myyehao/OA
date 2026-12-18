import { describe, expect, it } from 'vitest';

import { loadSections } from './load-sections';

describe('loadSections', () => {
  it('retains successful results when another section fails', async () => {
    const loaded: string[] = [];
    const failures = await loadSections([
      { label: '待办事项', run: async () => { loaded.push('待办事项'); } },
      { label: '收件箱', run: async () => { throw new Error('offline'); } },
      { label: '公告', run: async () => { loaded.push('公告'); } },
    ]);
    expect(loaded).toEqual(['待办事项', '公告']);
    expect(failures).toEqual(['收件箱']);
  });

  it('reports failures in display order regardless of completion order', async () => {
    let rejectFirst!: (error: Error) => void;
    const first = new Promise<void>((_, reject) => { rejectFirst = reject; });
    const result = loadSections([
      { label: '待办事项', run: () => first },
      { label: '收件箱', run: async () => { throw new Error('mail'); } },
    ]);
    rejectFirst(new Error('todo'));
    expect(await result).toEqual(['待办事项', '收件箱']);
  });
});
