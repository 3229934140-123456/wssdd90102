import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { TimelinePost, PostType } from '@/types';

interface TimelineItemProps {
  data: TimelinePost;
  isLast?: boolean;
}

const typeConfig: Record<PostType, { text: string; className: string }> = {
  original: { text: '原帖', className: styles.typeOriginal },
  repost: { text: '转述', className: styles.typeRepost },
  reply: { text: '回复', className: styles.typeReply }
};

const TimelineItem: React.FC<TimelineItemProps> = ({ data, isLast = false }) => {
  const config = typeConfig[data.type];

  return (
    <View className={styles.wrapper}>
      <View className={styles.lineColumn}>
        <View className={classnames(styles.dot, config.className)} />
        {!isLast && <View className={styles.line} />}
      </View>

      <View className={styles.contentColumn}>
        <View className={styles.typeTag}>
          <Text className={classnames(styles.typeText, config.className)}>{config.text}</Text>
        </View>

        <View className={styles.card}>
          <View className={styles.header}>
            <Image className={styles.avatar} src={data.avatar} mode="aspectFill" />
            <View className={styles.userMeta}>
              <Text className={styles.author}>{data.author}</Text>
              <Text className={styles.metaText}>{data.postTime} · {data.source}</Text>
            </View>
          </View>

          <Text className={styles.content}>{data.content}</Text>

          {typeof data.replyCount === 'number' && (
            <View className={styles.footer}>
              <Text className={styles.footerText}>💬 {data.replyCount} 回复</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default TimelineItem;
