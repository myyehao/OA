import { describe, expect, it } from 'vitest';

import { announcementNews, mergeNews, messageNews } from './news';

describe('首页消息汇总', () => {
  it('混合两类消息并按时间倒序保留最新四条', () => {
    const notices = [
      announcementNews({ id: 1, title: '同名', createTime: '2026-01-01 09:00:00', readStatus: false }),
      announcementNews({ id: 2, title: '公告二', createTime: '2026-01-03 09:00:00', readStatus: true }),
    ];
    const messages = [
      messageNews({ id: 1, templateContent: '同名', createTime: '2026-01-04 09:00:00', readStatus: false, templateCode: '', templateNickname: '' }),
      messageNews({ id: 2, templateContent: '站内信二', createTime: '2026-01-02 09:00:00', readStatus: true, templateCode: '', templateNickname: '' }),
      messageNews({ id: 3, templateContent: '旧消息', createTime: '2025-12-31 09:00:00', readStatus: true, templateCode: '', templateNickname: '' }),
    ];
    const result = mergeNews(notices, messages);
    expect(result.map((item) => item.key)).toEqual(['message-1', 'announcement-2', 'message-2', 'announcement-1']);
    expect(result[0]?.unread).toBe(true);
    expect(result[0]?.path).toContain('tab=message&id=1');
    expect(result[3]?.path).toContain('tab=received&id=1');
  });

  it('时间无效的消息排在有效消息之后', () => {
    const invalid = announcementNews({ id: 1, title: '未知时间', createTime: 'invalid' });
    const valid = announcementNews({ id: 2, title: '有效时间', createTime: 1767355200000 });
    expect(invalid.date).toBe('');
    expect(mergeNews([invalid, valid], []).map((item) => item.key)).toEqual(['announcement-2', 'announcement-1']);
  });
});
