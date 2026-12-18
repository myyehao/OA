import { describe, expect, it } from 'vitest';

import { processDetailPath } from './links';

describe('processDetailPath', () => {
  it('routes an approval task to the existing process detail page', () => {
    const path = processDetailPath('流程/1', 'task&2');
    const url = new URL(path!, 'http://localhost');
    expect(url.pathname).toBe('/bpm/process-instance/detail');
    expect(url.searchParams.get('id')).toBe('流程/1');
    expect(url.searchParams.get('taskId')).toBe('task&2');
    expect(url.searchParams.get('from')).toBe('portal');
  });

  it('routes a copied instance with its activity and no task', () => {
    const url = new URL(processDetailPath('instance', undefined, 'activity')!, 'http://localhost');
    expect(url.searchParams.get('activityId')).toBe('activity');
    expect(url.searchParams.has('taskId')).toBe(false);
  });

  it('does not produce a detail link without an instance id', () => {
    expect(processDetailPath(undefined, 'task')).toBeUndefined();
  });
});
