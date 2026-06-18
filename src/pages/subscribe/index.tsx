import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Input, Button } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import TagSelector from '@/components/TagSelector';
import DiscussionCard from '@/components/DiscussionCard';
import { campusList, topicList, defaultKeywords, mockDiscussions } from '@/data/discussions';
import type { UrgencyLevel } from '@/types';

type TabFilter = 'all' | UrgencyLevel;

const topicCategories = [
  { key: 'canteen', label: '🍚 食堂相关' },
  { key: 'dormitory', label: '🏠 宿舍相关' },
  { key: 'activity', label: '🎉 活动相关' },
  { key: 'notice', label: '📢 学院通知' }
];

const SubscribePage: React.FC = () => {
  const [selectedCampuses, setSelectedCampuses] = useState<string[]>(['main', 'east']);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['canteen2', 'dorm-hot', 'activity-welcome']);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>(['二食堂', '宿舍热水', '迎新晚会']);
  const [keywordInput, setKeywordInput] = useState('');
  const [activeTab, setActiveTab] = useState<TabFilter>('all');

  const toggleCampus = (id: string) => {
    setSelectedCampuses(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleTopic = (id: string) => {
    setSelectedTopics(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const toggleKeyword = (kw: string) => {
    setSelectedKeywords(prev =>
      prev.includes(kw) ? prev.filter(k => k !== kw) : [...prev, kw]
    );
  };

  const addKeyword = () => {
    const trimmed = keywordInput.trim();
    if (trimmed && !selectedKeywords.includes(trimmed)) {
      setSelectedKeywords(prev => [...prev, trimmed]);
      setKeywordInput('');
    }
  };

  const allKeywords = useMemo(() => {
    const set = new Set([...defaultKeywords, ...selectedKeywords]);
    return Array.from(set);
  }, [selectedKeywords]);

  const filteredDiscussions = useMemo(() => {
    let list = mockDiscussions.filter(d => {
      if (selectedCampuses.length > 0 && !selectedCampuses.includes(d.campus)) return false;
      if (selectedTopics.length > 0 && !selectedTopics.includes(d.topic)) return false;
      if (selectedKeywords.length > 0) {
        const hasMatch = d.keywords.some(kw => selectedKeywords.includes(kw));
        if (!hasMatch) return false;
      }
      return true;
    });

    if (activeTab !== 'all') {
      list = list.filter(d => d.urgency === activeTab);
    }

    return list.sort((a, b) => b.postTime.localeCompare(a.postTime));
  }, [selectedCampuses, selectedTopics, selectedKeywords, activeTab]);

  const tabCounts = useMemo(() => {
    const base = mockDiscussions.filter(d => {
      if (selectedCampuses.length > 0 && !selectedCampuses.includes(d.campus)) return false;
      if (selectedTopics.length > 0 && !selectedTopics.includes(d.topic)) return false;
      if (selectedKeywords.length > 0) {
        const hasMatch = d.keywords.some(kw => selectedKeywords.includes(kw));
        if (!hasMatch) return false;
      }
      return true;
    });
    return {
      all: base.length,
      urgent: base.filter(d => d.urgency === 'urgent').length,
      normal: base.filter(d => d.urgency === 'normal').length,
      watch: base.filter(d => d.urgency === 'watch').length
    };
  }, [selectedCampuses, selectedTopics, selectedKeywords]);

  const todayCount = mockDiscussions.length;
  const urgentCount = mockDiscussions.filter(d => d.urgency === 'urgent').length;

  const tabs: { key: TabFilter; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'urgent', label: '紧急' },
    { key: 'normal', label: '普通' },
    { key: 'watch', label: '围观' }
  ];

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>校园舆情值班台</Text>
        <Text className={styles.headerSubtitle}>实时监测校园论坛与贴吧讨论</Text>

        <View className={styles.statsBar}>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{todayCount}</Text>
            <Text className={styles.statLabel}>今日新帖</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{urgentCount}</Text>
            <Text className={styles.statLabel}>紧急讨论</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{filteredDiscussions.length}</Text>
            <Text className={styles.statLabel}>匹配结果</Text>
          </View>
        </View>
      </View>

      <View className={styles.filterSection}>
        <Text className={styles.filterSectionTitle}>🎯 订阅条件设置</Text>

        <TagSelector
          title="选择校区"
          tags={campusList}
          selected={selectedCampuses}
          onToggle={toggleCampus}
        />

        <View style={{ marginBottom: 32 }}>
          <Text className={styles.topicGroupTitle}>选择关注主题</Text>
          {topicCategories.map(cat => {
            const catTopics = topicList.filter(t => t.category === cat.key);
            return (
              <View key={cat.key}>
                <Text className={styles.topicGroupTitle}>{cat.label}</Text>
                <View className={styles.topicTags}>
                  {catTopics.map(topic => {
                    const isActive = selectedTopics.includes(topic.id);
                    return (
                      <View
                        key={topic.id}
                        className={classnames(styles.topicTag, isActive && styles.active)}
                        onClick={() => toggleTopic(topic.id)}
                      >
                        <Text className={classnames(styles.topicTagText, isActive && styles.activeText)}>
                          {topic.name}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>

        <View className={styles.keywordSection}>
          <Text className={styles.filterSectionTitle}>🔍 关键词订阅</Text>
          <View className={styles.keywordInputRow}>
            <Input
              className={styles.keywordInput}
              placeholder="输入自定义关键词"
              value={keywordInput}
              onInput={(e) => setKeywordInput(e.detail.value)}
              confirmType="done"
              onConfirm={addKeyword}
            />
            <Button className={styles.addBtn} onClick={addKeyword}>
              <Text className={styles.addBtnText}>添加</Text>
            </Button>
          </View>

          <TagSelector
            title="快捷选择"
            tags={allKeywords.map(kw => ({ id: kw, name: kw }))}
            selected={selectedKeywords}
            onToggle={toggleKeyword}
          />
        </View>
      </View>

      <View className={styles.tabBar}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.active)}
            onClick={() => setActiveTab(tab.key)}
          >
            <Text className={styles.tabText}>{tab.label}</Text>
            <Text className={styles.tabCount}>{tabCounts[tab.key]}</Text>
          </View>
        ))}
      </View>

      <View className={styles.listContainer}>
        {filteredDiscussions.length > 0 ? (
          filteredDiscussions.map(d => (
            <DiscussionCard key={d.id} data={d} />
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📭</Text>
            <Text className={styles.emptyText}>暂无匹配的讨论</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default SubscribePage;
