/** Reuse the existing workflow detail page and its approval controls. */
export function processDetailPath(
  processInstanceId?: string,
  taskId?: string,
  activityId?: string,
): string | undefined {
  if (!processInstanceId) return undefined;
  const query = new URLSearchParams({ id: processInstanceId, from: 'portal' });
  if (taskId) query.set('taskId', taskId);
  if (activityId) query.set('activityId', activityId);
  return `/bpm/process-instance/detail?${query.toString()}`;
}
