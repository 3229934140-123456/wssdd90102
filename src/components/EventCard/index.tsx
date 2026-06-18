import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import UrgentBadge from '@/components/UrgentBadge';
import StatusTag from '@/components/StatusTag';
import { campusList, topicList } from '@/data/discussions';
import type { EventItem } from '@/types';

interface EventCardProps {
  data: EventItem;
}

const EventCard: React.FC<EventCardProps> = ({ data }) => {
  const campusName = campusList.find(c => c.id === data.campus)?.name || '';
  const topicName = topicList.find(t => t.id === data.topic)?.name || '';

  const handleClick = () => {
    Taro.navigateTo({
      url: `/pages/event-detail/index?id=${data.id}`
    });
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <View className={styles.headerLeft}>
          <UrgentBadge level={data.urgency} />
          <View className={styles.space} />
          <StatusTag status={data.status} />
        </View>
        <Text className={styles.updateTime}>{data.updatedAt}</Text>
      </View>

      <Text className={styles.title}>{data.title}</Text>
      <Text className={styles.summary}>{data.summary}</Text>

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
          <Text className={styles.metaValue}>{data.postCount}</Text>
        </View>
      </View>
    </View>
  );
};

export default EventCard;
