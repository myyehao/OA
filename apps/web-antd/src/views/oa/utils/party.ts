import type { PartyApi } from '#/api/oa/party';

import { handleTree } from '@vben/utils';

import { getPartyOrgList } from '#/api/oa/party';

/**
 * 获取党组织树形选项
 * @param includeRoot 是否包含“顶级组织”根节点（新增/编辑上级组织时使用）
 */
export async function getPartyOrgTreeOptions(includeRoot = false) {
  const data: Partial<PartyApi.PartyOrg>[] = await getPartyOrgList();
  if (
    includeRoot &&
    (data.length === 0 || data.some((org) => org.parentId === 0))
  ) {
    data.unshift({
      id: 0,
      name: '顶级组织',
    });
  }
  return handleTree(data);
}
