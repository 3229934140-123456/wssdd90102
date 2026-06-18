import React, { useState, useMemo } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import UrgentBadge from '@/components/UrgentBadge';
import StatusTag from '@/components/StatusTag';
import TimelineItem from '@/components/TimelineItem';
import { mockEvents } from '@/data/events';
import { campusList, topicList } from '@/data/discussions';
import type { EventStatus } from '@/types';

const statusButtonList: { key: EventStatus; label: string; activeClass: string }[] = [
  { key: 'observing', label: '观察中', activeClass: 'activeObserving' },
  { key: 'contacted', label: '已联系后勤', activeClass: 'activeContacted' },
  { key: 'pending', label: '等待老师答复', activeClass: 'activePending' },
  { key: 'clarify', label: '适合发澄清帖', activeClass: 'activeClarify' }
];

const EventDetailPage: React.FC = () => {
  const router = useRouter();
  const eventId = router.params.id || '';

  const event = useMemo(() => mockEvents.find(e => e.id === eventId), [eventId]);

  const [currentStatus, setCurrentStatus] = useState<EventStatus>(event?.status || 'observing');

  const handleStatusChange = (status: EventStatus) => {
    setCurrentStatus(status);
    Taro.showToast({
      title: '状态已更新',
      icon: 'success'
    });
  };

  const campusName = event ? campusList.find(c => c.id === event.campus)?.name || '' : '';
  const topicName = event ? topicList.find(t => t.id === event.topic)?.name || '' : '';

  if (!event) {
    return (
      <View className={styles.page}>
        <View className={styles.notFound}>
          <Text className={styles.notFoundIcon}>🔍</Text>
          <Text className={styles.notFoundText}>事件不存在</Text>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.page}>
      <View className={styles.headerCard}>
        <View className={styles.tagRow}>
          <UrgentBadge level={event.urgency} />
          <StatusTag status={currentStatus} />
        </View>

        <Text className={styles.title}>{event.title}</Text>
        <Text className={styles.summary}>{event.summary}</Text>

        <View className={styles.metaRow}>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>校区</Text>
            <Text className={styles.metaValue}>{campusName}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>主题</Text>
            <Text className={styles.metaValue}>{topicName}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>帖子</Text>
            <Text className={styles.metaValue}>{event.postCount}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>更新</Text>
            <Text className={styles.metaValue}>{event.updatedAt}</Text>
          </View>
        </View>
      </View>

      <View className={styles.statusSection}>
        <Text className={styles.sectionTitle}>📌 更新处理状态</Text>
        <View className={styles.statusButtons}>
          {statusButtonList.map(btn => (
            <Button
              key={btn.key}
              className={classnames(
                styles.statusBtn,
                currentStatus === btn.key && styles[btn.activeClass]
              )}
              onClick={() => handleStatusChange(btn.key)}
            >
              <Text className={classnames(
                styles.statusBtnText,
                currentStatus === btn.key && styles[btn.activeClass]
              )}>
                {btn.label}
              </Text>
            </Button>
          ))}
        </View>
      </View>

      <View className={styles.timelineSection}>
        <Text className={styles.timelineTitle}>
          📅 讨论时间线（共 {event.timeline.length} 条）
        </Text>
        <View className={styles.timeline}>
          {event.timeline.map((post, index) => (
            <TimelineItem
              key={post.id}
              data={post}
              isLast={index === event.timeline.length - 1}
            />
          ))}
        </View>
      </View>

      <View className={styles.bottomBar}>
        <Button className={styles.secondaryBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.secondaryBtnText}>返回列表</Text>
        </Button>
        <Button
          className={styles.primaryBtn}
          onClick={() => Taro.showToast({ title: '已生成工作记录', icon: 'success' })}
        >
          <Text className={styles.primaryBtnText}>生成值班记录</Text>
        </Button>
      </View>
    </View>
  );
};

export default EventDetailPage;
