export type BusinessKind = 'booking' | 'receive' | 'send';

export function businessKind(moduleKey: string, tabKey: string): BusinessKind | undefined {
  if (moduleKey === 'doc' && tabKey === 'send') return 'send';
  if ((moduleKey === 'doc' || moduleKey === 'exchange') && tabKey === 'receive') return 'receive';
  if (moduleKey === 'meeting' && tabKey === 'booking') return 'booking';
  return undefined;
}

/** 与原业务列表保持一致：仅未提交记录可编辑或提交。 */
export function canEditBusiness(
  kind: BusinessKind,
  row: { creator?: string; receiveType?: number; status?: number },
  userId: number | string | undefined,
): boolean {
  if (row.status !== -1) return false;
  if (kind === 'receive') {
    return row.receiveType === 0 && userId !== undefined && row.creator === String(userId);
  }
  return true;
}
