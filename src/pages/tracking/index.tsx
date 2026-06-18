import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import EventCard from '@/components/EventCard';
import StatusTag from '@/components/StatusTag';
import UrgentBadge from '@/components/UrgentBadge';
import { useAppStore } from '@/store';
import { campusList, topicList } from '@/data/discussions';
import type { EventStatus, EventItem } from '@/types';

type StatusFilter = 'all' | EventStatus;
type ViewMode = 'list' | 'summary';

const statusOptions: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: '全部状态' },
  { key: 'observing', label: '观察中' },
  { key: 'contacted', label: '已联系后勤' },
  { key: 'pending', label: '等待答复' },
  { key: 'clarify', label: '可发澄清帖' }
];

const statusLabelMap: Record<EventStatus, string> = {
  observing: '观察中',
  contacted: '已联系后勤',
  pending: '等待老师答复',
  clarify: '可发澄清帖'
};

const TrackingPage: React.FC = () => {
  const { events, statusLogs, generateDutyRecord, dutyRecords } = useAppStore();

  const [activeFilter, setActiveFilter] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [summaryText, setSummaryText] = useState('');

  const filteredEvents = useMemo(() => {
    if (activeFilter === 'all') {
      return events.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return events
      .filter(e => e.status === activeFilter)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [events, activeFilter]);

  const statusCounts = useMemo(() => ({
    all: events.length,
    observing: events.filter(e => e.status === 'observing').length,
    contacted: events.filter(e => e.status === 'contacted').length,
    pending: events.filter(e => e.status === 'pending').length,
    clarify: events.filter(e => e.status === 'clarify').length
  }), [events]);

  const handleGenerateSummary = () => {
    const urgentEvents = events.filter(e => e.urgency === 'urgent');
    const nowTime = new Date().toISOString().replace('T', ' ').slice(0, 16);

    let text = `【校园舆情值班汇总】\n生成时间：${nowTime}\n\n`;
    text += `=== 整体概览 ===\n`;
    text += `跟踪事件总数：${events.length}\n`;
    text += `紧急事件：${urgentEvents.length} 件\n`;
    text += `已联系后勤：${statusCounts.contacted} 件\n`;
    text += `等待老师答复：${statusCounts.pending} 件\n`;
    text += `可发澄清帖：${statusCounts.clarify} 件\n`;
    text += `观察中：${statusCounts.observing} 件\n\n`;

    if (urgentEvents.length > 0) {
      text += `=== ⚠️ 紧急事件列表 ===\n`;
      urgentEvents.forEach((ev: EventItem, idx) => {
        const campusName = campusList.find(c => c.id === ev.campus)?.name || '';
        const topicName = topicList.find(t => t.id === ev.topic)?.name || '';
        const logsForEvent = statusLogs.filter(l => l.eventId === ev.id);

        text += `\n${idx + 1}. ${ev.title}\n`;
        text += `   校区/主题：${campusName} · ${topicName}\n`;
        text += `   当前状态：${statusLabelMap[ev.status]}\n`;
        text += `   帖子数：${ev.postCount}\n`;
        text += `   摘要：${ev.summary.slice(0, 50)}${ev.summary.length > 50 ? '...' : ''}\n`;
        if (logsForEvent.length > 0) {
          text += `   最新操作：${logsForEvent[0].time} ${statusLabelMap[logsForEvent[0].from]} → ${statusLabelMap[logsForEvent[0].to]}\n`;
        }
      });
      text += '\n';
    }

    text += `=== 全量事件清单（按状态分组）===\n`;
    (Object.keys(statusLabelMap) as EventStatus[]).forEach(status => {
      const list = events.filter(e => e.status === status);
      text += `\n【${statusLabelMap[status]}】（${list.length}件）\n`;
      if (list.length === 0) {
        text += `  （无）\n`;
      } else {
        list.forEach(ev => {
          text += `  • ${ev.title}（${ev.postCount}帖，更新于${ev.updatedAt.slice(5)}）\n`;
        });
      }
    });

    text += `\n=== 建议重点跟进 ===\n`;
    if (urgentEvents.length > 0) {
      text += `1. 优先处理 ${urgentEvents.length} 件紧急事件，确保师生反馈渠道畅通\n`;
    }
    text += `${urgentEvents.length > 0 ? '2' : '1'}. 对「等待答复」类事件设定时间节点，及时催促相关方\n`;
    text += `${urgentEvents.length > 0 ? '3' : '2'}. 整理「可发澄清帖」类事件的事实要点，协同新媒体团队发布\n`;

    // 存储
    events.forEach(ev => {
      if (!dutyRecords.some(r => r.eventId === ev.id)) {
        generateDutyRecord(ev.id);
      }
    });

    setSummaryText(text);
    Taro.showToast({ title: '汇总已生成', icon: 'success' });
  };

  const handleCopySummary = async () => {
    if (!summaryText) return;
    try {
      Taro.setClipboardData({
        data: summaryText,
        success: () => {
          Taro.showToast({ title: '已复制到剪贴板', icon: 'success' });
        }
      });
    } catch (err) {
      console.error('[Copy] 复制失败:', err);
    }
  };

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>事件跟踪</Text>
        <Text className={styles.headerSubtitle}>统一管理校园舆情事件</Text>

        <View className={styles.statsBar}>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{events.length}</Text>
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

        <View className={styles.viewTabs}>
          <Button
            className={classnames(styles.viewTabBtn, viewMode === 'list' && styles.viewTabActive)}
            onClick={() => setViewMode('list')}
          >
            <Text className={classnames(styles.viewTabText, viewMode === 'list' && styles.viewTabActiveText)}>
              📚 事件列表
            </Text>
          </Button>
          <Button
            className={classnames(styles.viewTabBtn, viewMode === 'summary' && styles.viewTabActive)}
            onClick={() => setViewMode('summary')}
          >
            <Text className={classnames(styles.viewTabText, viewMode === 'summary' && styles.viewTabActiveText)}>
              📊 值班汇总
            </Text>
          </Button>
        </View>
      </View>

      {viewMode === 'list' && (
        <>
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
        </>
      )}

      {viewMode === 'summary' && (
        <View className={styles.summaryContainer}>
          <View className={styles.summaryCard}>
            <View className={styles.summaryHeader}>
              <Text className={styles.summaryTitle}>📊 值班汇总报告</Text>
              <View className={styles.summaryActions}>
                <View className={styles.actionBtnGhost} onClick={handleGenerateSummary}>
                  <Text className={styles.actionBtnGhostText}>
                    {summaryText ? '🔄 重新生成' : '⚡ 生成汇总'}
                  </Text>
                </View>
              </View>
            </View>

            {summaryText ? (
              <View>
                <View className={styles.summaryContent}>
                  <Text className={styles.summaryText} selectable>{summaryText}</Text>
                </View>
                <Button className={styles.copyAllBtn} onClick={handleCopySummary}>
                  <Text className={styles.copyAllText}>📋 复制全部汇总内容</Text>
                </Button>
              </View>
            ) : (
              <View className={styles.summaryEmpty}>
                <Text className={styles.summaryEmptyIcon}>📝</Text>
                <Text className={styles.summaryEmptyText}>点击右上角「生成汇总」</Text>
                <Text className={styles.summaryEmptyHint}>
                  一键生成值班报告，包含紧急事件列表、全量事件清单和重点跟进建议
                </Text>
                <Button className={styles.generateNowBtn} onClick={handleGenerateSummary}>
                  <Text className={styles.generateNowText}>立即生成</Text>
                </Button>
              </View>
            )}
          </View>

          {summaryText && (
            <View className={styles.summaryCard}>
              <View className={styles.urgentSectionTitle}>🚨 紧急事件速览</View>
              {events.filter(e => e.urgency === 'urgent').length > 0 ? (
                events
                  .filter(e => e.urgency === 'urgent')
                  .map(ev => (
                    <View key={ev.id} className={styles.urgentCard}>
                      <View className={styles.urgentCardHeader}>
                        <View className={styles.urgentCardTags}>
                          <UrgentBadge level="urgent" />
                          <View style={{ width: 8 }} />
                          <StatusTag status={ev.status} />
                        </View>
                        <Text className={styles.urgentCardTime}>{ev.updatedAt.slice(5)}</Text>
                      </View>
                      <Text className={styles.urgentCardTitle}>{ev.title}</Text>
                      <Text className={styles.urgentCardSummary}>
                        {ev.summary.slice(0, 60)}{ev.summary.length > 60 ? '...' : ''}
                      </Text>
                      <View className={styles.urgentCardActions}>
                        <Text className={styles.urgentCardPosts}>共 {ev.postCount} 条帖子</Text>
                        <View
                          className={styles.urgentDetailBtn}
                          onClick={() => Taro.navigateTo({ url: `/pages/event-detail/index?id=${ev.id}` })}
                        >
                          <Text className={styles.urgentDetailText}>查看详情 →</Text>
                        </View>
                      </View>
                    </View>
                  ))
              ) : (
                <Text className={styles.summaryEmptyHint}>当前无紧急事件，值班状态良好 👍</Text>
              )}
            </View>
          )}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

export default TrackingPage;
