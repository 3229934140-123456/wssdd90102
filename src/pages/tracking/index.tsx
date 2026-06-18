import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import EventCard from '@/components/EventCard';
import { mockEvents } from '@/data/events';
import type { EventStatus } from '@/types';

type StatusFilter = 'all' | EventStatus;

const statusOptions: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: '全部状态' },
  { key: 'observing', label: '观察中' },
  { key: 'contacted', label: '已联系后勤' },
  { key: 'pending', label: '等待答复' },
  { key: 'clarify', label: '可发澄清帖' }
];

const TrackingPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<StatusFilter>('all');

  const filteredEvents = useMemo(() => {
    if (activeFilter === 'all') {
      return mockEvents.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return mockEvents
      .filter(e => e.status === activeFilter)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [activeFilter]);

  const statusCounts = useMemo(() => ({
    all: mockEvents.length,
    observing: mockEvents.filter(e => e.status === 'observing').length,
    contacted: mockEvents.filter(e => e.status === 'contacted').length,
    pending: mockEvents.filter(e => e.status === 'pending').length,
    clarify: mockEvents.filter(e => e.status === 'clarify').length
  }), []);

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>事件跟踪</Text>
        <Text className={styles.headerSubtitle}>统一管理校园舆情事件</Text>

        <View className={styles.statsBar}>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{mockEvents.length}</Text>
            <Text className={styles.statLabel}>跟踪事件</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{statusCounts.contacted + statusCounts.pending}</Text>
            <Text className={styles.statLabel}>处理中</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{statusCounts.observing}</Text>
            <Text className={styles.statLabel}>观察中</Text>
          </View>
        </View>
      </View>

      <View className={styles.filterBar}>
        {statusOptions.map(opt => (
          <View
            key={opt.key}
            className={classnames(styles.filterChip, activeFilter === opt.key && styles.active)}
            onClick={() => setActiveFilter(opt.key)}
          >
            <Text className={classnames(styles.filterChipText, activeFilter === opt.key && styles.activeText)}>
              {opt.label} ({statusCounts[opt.key]})
            </Text>
          </View>
        ))}
      </View>

      <View className={styles.listContainer}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>
            {activeFilter === 'all' ? '全部事件' : statusOptions.find(o => o.key === activeFilter)?.label}
          </Text>
          <Text className={styles.sectionCount}>共 {filteredEvents.length} 条</Text>
        </View>

        {filteredEvents.length > 0 ? (
          filteredEvents.map(event => (
            <EventCard key={event.id} data={event} />
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📋</Text>
            <Text className={styles.emptyText}>暂无该状态的事件</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default TrackingPage;
