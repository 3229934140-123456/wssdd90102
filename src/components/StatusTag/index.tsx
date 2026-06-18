import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { EventStatus } from '@/types';

interface StatusTagProps {
  status: EventStatus;
}

const statusConfig: Record<EventStatus, { text: string; className: string }> = {
  observing: { text: '观察中', className: styles.observing },
  contacted: { text: '已联系后勤', className: styles.contacted },
  pending: { text: '等待老师答复', className: styles.pending },
  clarify: { text: '适合发澄清帖', className: styles.clarify }
};

const StatusTag: React.FC<StatusTagProps> = ({ status }) => {
  const config = statusConfig[status];
  return (
    <View className={classnames(styles.tag, config.className)}>
      <Text className={styles.text}>{config.text}</Text>
    </View>
  );
};

export default StatusTag;
