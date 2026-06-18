import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { UrgencyLevel } from '@/types';

interface UrgentBadgeProps {
  level: UrgencyLevel;
}

const levelConfig: Record<UrgencyLevel, { text: string; className: string }> = {
  urgent: { text: '紧急', className: styles.urgent },
  normal: { text: '普通', className: styles.normal },
  watch: { text: '围观', className: styles.watch }
};

const UrgentBadge: React.FC<UrgentBadgeProps> = ({ level }) => {
  const config = levelConfig[level];
  return (
    <View className={classnames(styles.badge, config.className)}>
      <Text className={styles.text}>{config.text}</Text>
    </View>
  );
};

export default UrgentBadge;
