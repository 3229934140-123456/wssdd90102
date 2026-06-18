import React, { useState, useMemo } from 'react';
import { View, Text, Input, Textarea, Button, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import StatusTag from '@/components/StatusTag';
import UrgentBadge from '@/components/UrgentBadge';
import { useAppStore } from '@/store';
import { campusList, topicList } from '@/data/discussions';
import type { UrgencyLevel } from '@/types';

type Mode = 'create' | 'merge';

const AssignEventPage: React.FC = () => {
  const router = useRouter();
  const discussionId = router.params.discussionId || '';

  const {
    discussions,
    events,
    createEvent,
    mergePostToEvent
  } = useAppStore();

  const discussion = useMemo(
    () => discussions.find(d => d.id === discussionId),
    [discussions, discussionId]
  );

  const [mode, setMode] = useState<Mode>('merge');
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventSummary, setEventSummary] = useState('');
  const [eventUrgency, setEventUrgency] = useState<UrgencyLevel>('normal');

  if (!discussion) {
    return (
      <View className={styles.page}>
        <View className={styles.discussionCard}>
          <Text className={styles.discussionTitle}>讨论不存在</Text>
        </View>
      </View>
    );
  }

  const sameTopicEvents = events.filter(
    e => e.campus === discussion.campus || e.topic === discussion.topic
  );

  const handleConfirm = () => {
    if (mode === 'merge') {
      if (!selectedEventId) {
        Taro.showToast({ title: '请选择要合并的事件', icon: 'none' });
        return;
      }
      mergePostToEvent(discussionId, selectedEventId);
      Taro.showToast({ title: '已合并到事件', icon: 'success' });
    } else {
      const title = eventTitle.trim();
      const summary = eventSummary.trim();
      if (!title) {
        Taro.showToast({ title: '请输入事件标题', icon: 'none' });
        return;
      }
      const newId = createEvent({
        title,
        summary: summary || discussion.content.slice(0, 80),
        campus: discussion.campus,
        topic: discussion.topic,
        urgency: eventUrgency,
        initialPost: {
          id: 'p' + Date.now(),
          type: 'original',
          author: discussion.author,
          avatar: discussion.avatar,
          content: discussion.title + '\n\n' + discussion.content,
          postTime: discussion.postTime,
          source: discussion.source,
          replyCount: discussion.replyCount
        }
      });
      setSelectedEventId(newId);
      mergePostToEvent(discussionId, newId);
      Taro.showToast({ title: '事件已创建', icon: 'success' });
    }

    setTimeout(() => {
      const targetId = mode === 'merge' ? selectedEventId : selectedEventId;
      Taro.redirectTo({
        url: `/pages/event-detail/index?id=${targetId}`
      });
    }, 600);
  };

  const campusName = campusList.find(c => c.id === discussion.campus)?.name || '';
  const topicName = topicList.find(t => t.id === discussion.topic)?.name || '';

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.discussionCard}>
        <Text className={styles.discussionLabel}>待归入帖子</Text>
        <Text className={styles.discussionTitle}>{discussion.title}</Text>
        <Text className={styles.discussionSummary}>{discussion.content}</Text>
        <View style={{ marginTop: 16, display: 'flex', gap: 12 }}>
          <UrgentBadge level={discussion.urgency} />
          <View style={{ padding: '4rpx 16rpx', background: '#E8F3FF', borderRadius: 8 }}>
            <Text style={{ fontSize: 22, color: '#165DFF' }}>{campusName} · {topicName}</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>选择处理方式</Text>

        <View className={styles.tabRow}>
          <Button
            className={classnames(styles.tabBtn, mode === 'merge' && styles.tabActive)}
            onClick={() => setMode('merge')}
          >
            <Text className={classnames(styles.tabBtnText, mode === 'merge' && styles.tabActiveText)}>
              合并到已有事件
            </Text>
          </Button>
          <Button
            className={classnames(styles.tabBtn, mode === 'create' && styles.tabActive)}
            onClick={() => setMode('create')}
          >
            <Text className={classnames(styles.tabBtnText, mode === 'create' && styles.tabActiveText)}>
              新建事件
            </Text>
          </Button>
        </View>

        {mode === 'merge' && (
          <View className={styles.eventList}>
            {sameTopicEvents.length > 0 ? (
              sameTopicEvents.map(event => (
                <View
                  key={event.id}
                  className={classnames(styles.eventItem, selectedEventId === event.id && styles.itemActive)}
                  onClick={() => setSelectedEventId(event.id)}
                >
                  <View className={styles.eventItemInfo}>
                    <Text className={styles.eventItemTitle}>{event.title}</Text>
                    <View style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                      <StatusTag status={event.status} />
                      <UrgentBadge level={event.urgency} />
                    </View>
                    <Text className={styles.eventItemMeta}>
                      {event.postCount} 条帖子 · 更新于 {event.updatedAt}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <View className={styles.emptyEvent}>
                <Text className={styles.emptyEventText}>暂无相关事件，可切换到新建事件</Text>
              </View>
            )}
          </View>
        )}

        {mode === 'create' && (
          <View>
            <View className={styles.formItem}>
              <Text className={styles.formLabel}>事件标题 *</Text>
              <Input
                className={styles.formInput}
                placeholder="简明概括，如：二食堂菜品涨价问题"
                value={eventTitle}
                onInput={e => setEventTitle(e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>事件摘要</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder="简述事件背景和核心争议点（选填，可从原帖内容自动提取）"
                value={eventSummary}
                onInput={e => setEventSummary(e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>紧急程度</Text>
              <View className={styles.urgencyRow}>
                <View
                  className={classnames(styles.urgencyChip, styles.chipUrgent, eventUrgency === 'urgent' && styles.chipActive)}
                  onClick={() => setEventUrgency('urgent')}
                >
                  <Text className={styles.chipText}>🔴 紧急</Text>
                </View>
                <View
                  className={classnames(styles.urgencyChip, styles.chipNormal, eventUrgency === 'normal' && styles.chipActive)}
                  onClick={() => setEventUrgency('normal')}
                >
                  <Text className={styles.chipText}>🟢 普通</Text>
                </View>
                <View
                  className={classnames(styles.urgencyChip, styles.chipWatch, eventUrgency === 'watch' && styles.chipActive)}
                  onClick={() => setEventUrgency('watch')}
                >
                  <Text className={styles.chipText}>🟠 围观</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>

      <View style={{ height: 180 }} />

      <View className={styles.bottomBar}>
        <Button className={styles.confirmBtn} onClick={handleConfirm}>
          <Text className={styles.confirmBtnText}>
            {mode === 'merge' ? '确认合并' : '创建并归入'}
          </Text>
        </Button>
      </View>
    </ScrollView>
  );
};

export default AssignEventPage;
