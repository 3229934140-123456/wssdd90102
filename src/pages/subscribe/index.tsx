import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, Input, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import TagSelector from '@/components/TagSelector';
import DiscussionCard from '@/components/DiscussionCard';
import { campusList, topicList, defaultKeywords } from '@/data/discussions';
import { useAppStore } from '@/store';
import type { UrgencyLevel } from '@/types';

type TabFilter = 'all' | UrgencyLevel;

const topicCategories = [
  { key: 'canteen', label: '🍚 食堂相关' },
  { key: 'dormitory', label: '🏠 宿舍相关' },
  { key: 'activity', label: '🎉 活动相关' },
  { key: 'notice', label: '📢 学院通知' }
];

const SubscribePage: React.FC = () => {
  const {
    subscriptionPlans,
    activePlanId,
    discussions,
    setActivePlan,
    createSubscriptionPlan,
    getActivePlan
  } = useAppStore();

  const activePlan = useMemo(() => getActivePlan(), [activePlanId, subscriptionPlans]);

  const [selectedCampuses, setSelectedCampuses] = useState<string[]>(activePlan?.config.campuses || []);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(activePlan?.config.topics || []);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>(activePlan?.config.keywords || []);
  const [keywordInput, setKeywordInput] = useState('');
  const [activeTab, setActiveTab] = useState<TabFilter>('all');
  const [savePlanName, setSavePlanName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);

  useEffect(() => {
    if (activePlan) {
      setSelectedCampuses(activePlan.config.campuses);
      setSelectedTopics(activePlan.config.topics);
      setSelectedKeywords(activePlan.config.keywords);
    }
  }, [activePlanId]);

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

  const handleSwitchPlan = (planId: string) => {
    setActivePlan(planId);
    Taro.showToast({ title: '已切换方案', icon: 'success' });
  };

  const handleSaveCurrent = () => {
    setShowSaveInput(true);
  };

  const confirmSavePlan = () => {
    const name = savePlanName.trim();
    if (!name) {
      Taro.showToast({ title: '请输入方案名称', icon: 'none' });
      return;
    }
    createSubscriptionPlan(name, {
      campuses: selectedCampuses,
      topics: selectedTopics,
      keywords: selectedKeywords
    });
    setSavePlanName('');
    setShowSaveInput(false);
    Taro.showToast({ title: '方案已保存', icon: 'success' });
  };

  const allKeywords = useMemo(() => {
    const set = new Set([...defaultKeywords, ...selectedKeywords]);
    return Array.from(set);
  }, [selectedKeywords]);

  const filteredDiscussions = useMemo(() => {
    let list = discussions.filter(d => {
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
  }, [discussions, selectedCampuses, selectedTopics, selectedKeywords, activeTab]);

  const tabCounts = useMemo(() => {
    const base = discussions.filter(d => {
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
  }, [discussions, selectedCampuses, selectedTopics, selectedKeywords]);

  const todayCount = discussions.length;
  const urgentCount = discussions.filter(d => d.urgency === 'urgent').length;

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

      <View className={styles.planSection}>
        <View className={styles.planHeader}>
          <Text className={styles.planTitle}>📋 订阅方案</Text>
          <View className={styles.saveBtn} onClick={handleSaveCurrent}>
            <Text className={styles.saveBtnText}>+ 保存当前</Text>
          </View>
        </View>

        <ScrollView className={styles.planScroll} scrollX>
          <View className={styles.planScrollInner}>
            {subscriptionPlans.map(plan => (
              <View
                key={plan.id}
                className={classnames(styles.planChip, activePlanId === plan.id && styles.planActive)}
                onClick={() => handleSwitchPlan(plan.id)}
              >
                <Text className={styles.planIcon}>{plan.icon}</Text>
                <Text className={classnames(styles.planName, activePlanId === plan.id && styles.planNameActive)}>
                  {plan.name}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {showSaveInput && (
          <View className={styles.saveInputRow}>
            <Input
              className={styles.saveInput}
              placeholder="输入方案名称，如：迎新专项"
              value={savePlanName}
              onInput={e => setSavePlanName(e.detail.value)}
            />
            <Button className={styles.saveConfirmBtn} onClick={confirmSavePlan}>
              <Text className={styles.saveConfirmText}>保存</Text>
            </Button>
            <Button className={styles.saveCancelBtn} onClick={() => setShowSaveInput(false)}>
              <Text className={styles.saveCancelText}>取消</Text>
            </Button>
          </View>
        )}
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
