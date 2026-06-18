import React from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import UrgentBadge from '@/components/UrgentBadge';
import { campusList, topicList } from '@/data/discussions';
import type { Discussion } from '@/types';

interface DiscussionCardProps {
  data: Discussion;
}

const DiscussionCard: React.FC<DiscussionCardProps> = ({ data }) => {
  const campusName = campusList.find(c => c.id === data.campus)?.name || '';
  const topicName = topicList.find(t => t.id === data.topic)?.name || '';

  const handleCardClick = () => {
    if (data.eventId) {
      Taro.navigateTo({
        url: `/pages/event-detail/index?id=${data.eventId}`
      });
    }
  };

  const handleAssign = (e) => {
    e.stopPropagation?.();
    Taro.navigateTo({
      url: `/pages/assign-event/index?discussionId=${data.id}`
    });
  };

  return (
    <View className={styles.card} onClick={handleCardClick}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <Image className={styles.avatar} src={data.avatar} mode="aspectFill" />
          <View className={styles.userMeta}>
            <Text className={styles.author}>{data.author}</Text>
            <Text className={styles.metaText}>{data.postTime} · {data.source}</Text>
          </View>
        </View>
        <UrgentBadge level={data.urgency} />
      </View>

      <Text className={styles.title}>{data.title}</Text>
      <Text className={styles.content}>{data.content}</Text>

      <View className={styles.tagRow}>
        <View className={styles.tagItem}>
          <Text className={styles.tagText}>{campusName}</Text>
        </View>
        <View className={styles.tagItem}>
          <Text className={styles.tagText}>{topicName}</Text>
        </View>
        {data.keywords.slice(0, 2).map(kw => (
          <View key={kw} className={styles.tagItemLight}>
            <Text className={styles.tagTextLight}>#{kw}</Text>
          </View>
        ))}
      </View>

      <View className={styles.footer}>
        <Text className={styles.footerText}>💬 {data.replyCount} 回复</Text>
        <Text className={styles.footerText}>👀 {data.viewCount} 浏览</Text>
        {data.eventId ? (
          <Text className={styles.eventLink}>查看事件 →</Text>
        ) : (
          <Button className={styles.assignBtn} onClick={handleAssign}>
            <Text className={styles.assignBtnText}>归入事件 +</Text>
          </Button>
        )}
      </View>
    </View>
  );
};

export default DiscussionCard;
