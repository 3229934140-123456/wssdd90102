export type UrgencyLevel = 'urgent' | 'normal' | 'watch';

export type EventStatus = 'observing' | 'contacted' | 'pending' | 'clarify';

export type PostType = 'original' | 'repost' | 'reply';

export interface Campus {
  id: string;
  name: string;
}

export interface Topic {
  id: string;
  name: string;
  category: 'canteen' | 'dormitory' | 'activity' | 'notice';
}

export interface Discussion {
  id: string;
  title: string;
  content: string;
  author: string;
  avatar: string;
  campus: string;
  topic: string;
  keywords: string[];
  urgency: UrgencyLevel;
  source: string;
  postTime: string;
  replyCount: number;
  viewCount: number;
  eventId?: string;
}

export interface TimelinePost {
  id: string;
  type: PostType;
  author: string;
  avatar: string;
  content: string;
  postTime: string;
  source: string;
  replyCount?: number;
}

export interface EventItem {
  id: string;
  title: string;
  summary: string;
  campus: string;
  topic: string;
  status: EventStatus;
  urgency: UrgencyLevel;
  createdAt: string;
  updatedAt: string;
  postCount: number;
  timeline: TimelinePost[];
}

export interface SubscriptionConfig {
  campuses: string[];
  keywords: string[];
  topics: string[];
}
