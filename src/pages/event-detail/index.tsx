import React, { useState, useMemo } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro, { useRouter, useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import UrgentBadge from '@/components/UrgentBadge';
import StatusTag from '@/components/StatusTag';
import TimelineItem from '@/components/TimelineItem';
import { useAppStore } from '@/store';
import { campusList, topicList } from '@/data/discussions';
import type { EventStatus } from '@/types';

type ViewMode = 'timeline' | 'duty';

const statusButtonList: { key: EventStatus; label: string; activeClass: string }[] = [
  { key: 'observing', label: '观察中', activeClass: 'activeObserving' },
  { key: 'contacted', label: '已联系后勤', activeClass: 'activeContacted' },
  { key: 'pending', label: '等待老师答复', activeClass: 'activePending' },
  { key: 'clarify', label: '适合发澄清帖', activeClass: 'activeClarify' }
];

const EventDetailPage: React.FC = () => {
  const router = useRouter();
  const eventId = router.params.id || '';

  const { events, updateEventStatus, generateDutyRecord, dutyRecords } = useAppStore();

  const event = useMemo(() => events.find(e => e.id === eventId), [events, eventId]);

  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const [dutyText, setDutyText] = useState('');

  useDidShow(() => {
    // 每次显示页面确保取最新状态
  });

  const currentStatus = event?.status || 'observing';

  const handleStatusChange = (status: EventStatus) => {
    if (!event) return;
    updateEventStatus(event.id, status);
    Taro.showToast({
      title: '状态已更新',
      icon: 'success'
    });
  };

  const handleGenerateRecord = () => {
    if (!event) return;
    const record = generateDutyRecord(event.id);
    setDutyText(record);
    setViewMode('duty');
    Taro.showToast({ title: '记录已生成', icon: 'success' });
  };

  const handleCopy = async () => {
    if (!dutyText) return;
    try {
      Taro.setClipboardData({
        data: dutyText,
        success: () => {
          Taro.showToast({ title: '已复制到剪贴板', icon: 'success' });
        }
      });
    } catch (err) {
      console.error('[Copy] 复制失败:', err);
    }
  };

  const campusName = event ? campusList.find(c => c.id === event.campus)?.name || '' : '';
  const topicName = event ? topicList.find(t => t.id === event.topic)?.name || '' : '';

  const existingRecords = useMemo(
    () => dutyRecords.filter(r => r.eventId === eventId),
    [dutyRecords, eventId]
  );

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

      <View className={styles.viewSwitchSection}>
        <View className={styles.viewTabRow}>
          <Button
            className={classnames(styles.viewTabBtn, viewMode === 'timeline' && styles.viewTabActive)}
            onClick={() => setViewMode('timeline')}
          >
            <Text className={classnames(styles.viewTabText, viewMode === 'timeline' && styles.viewTabActiveText)}>
              📅 讨论时间线
            </Text>
          </Button>
          <Button
            className={classnames(styles.viewTabBtn, viewMode === 'duty' && styles.viewTabActive)}
            onClick={() => setViewMode('duty')}
          >
            <Text className={classnames(styles.viewTabText, viewMode === 'duty' && styles.viewTabActiveText)}>
              📋 值班记录
            </Text>
          </Button>
        </View>
      </View>

      {viewMode === 'timeline' && (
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
      )}

      {viewMode === 'duty' && (
        <View className={styles.dutySection}>
          <View className={styles.dutyHeaderRow}>
            <Text className={styles.sectionTitle}>📋 舆情值班记录</Text>
            <View className={styles.generateBtn} onClick={handleGenerateRecord}>
              <Text className={styles.generateBtnText}>🔄 重新生成</Text>
            </View>
          </View>

          {dutyText ? (
            <View className={styles.dutyCard}>
              <Text className={styles.dutyText} selectable>{dutyText}</Text>
              <Button className={styles.copyBtn} onClick={handleCopy}>
                <Text className={styles.copyBtnText}>📋 复制全部内容</Text>
              </Button>
            </View>
          ) : (
            <View className={styles.dutyCard}>
              <Text className={styles.dutyHint}>点击"重新生成"按钮，即可生成一份完整的值班记录，便于转发给老师或社团负责人。</Text>
              <Button className={styles.generatePrimaryBtn} onClick={handleGenerateRecord}>
                <Text className={styles.generatePrimaryText}>立即生成值班记录</Text>
              </Button>
            </View>
          )}

          {existingRecords.length > 0 && (
            <View style={{ marginTop: 32 }}>
              <Text className={styles.historyTitle}>历史记录（{existingRecords.length}）</Text>
              {existingRecords.map((r, idx) => (
                <View key={r.id} className={styles.historyItem}>
                  <Text className={styles.historyTime}>版本 {existingRecords.length - idx} · 生成于 {r.generatedAt}</Text>
                  <View
                    className={styles.historyUseBtn}
                    onClick={() => setDutyText(r.content)}
                  >
                    <Text className={styles.historyUseText}>使用该版本</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      <View style={{ height: 200 }} />

      <View className={styles.bottomBar}>
        <Button className={styles.secondaryBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.secondaryBtnText}>返回列表</Text>
        </Button>
        <Button
          className={styles.primaryBtn}
          onClick={handleGenerateRecord}
        >
          <Text className={styles.primaryBtnText}>生成值班记录</Text>
        </Button>
      </View>
    </View>
  );
};

export default EventDetailPage;
