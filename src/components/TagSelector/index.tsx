import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface TagItem {
  id: string;
  name: string;
}

interface TagSelectorProps {
  title: string;
  tags: TagItem[];
  selected: string[];
  onToggle: (id: string) => void;
}

const TagSelector: React.FC<TagSelectorProps> = ({ title, tags, selected, onToggle }) => {
  return (
    <View className={styles.wrapper}>
      <Text className={styles.title}>{title}</Text>
      <View className={styles.tagList}>
        {tags.map((tag) => {
          const isActive = selected.includes(tag.id);
          return (
            <View
              key={tag.id}
              className={classnames(styles.tag, isActive && styles.active)}
              onClick={() => onToggle(tag.id)}
            >
              <Text className={classnames(styles.tagText, isActive && styles.activeText)}>
                {tag.name}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default TagSelector;
