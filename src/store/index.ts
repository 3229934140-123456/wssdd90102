import { create } from 'zustand';
import type { EventItem, Discussion, EventStatus, SubscriptionConfig, TimelinePost } from '@/types';
import { mockEvents } from '@/data/events';
import { mockDiscussions } from '@/data/discussions';

interface StatusChangeLog {
  eventId: string;
  from: EventStatus;
  to: EventStatus;
  time: string;
  operator: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  icon: string;
  config: SubscriptionConfig;
  isPreset?: boolean;
}

interface DutyRecord {
  id: string;
  eventId: string;
  generatedAt: string;
  content: string;
}

interface AppStore {
  events: EventItem[];
  discussions: Discussion[];
  statusLogs: StatusChangeLog[];
  dutyRecords: DutyRecord[];

  subscriptionPlans: SubscriptionPlan[];
  activePlanId: string;

  updateEventStatus: (eventId: string, status: EventStatus) => void;
  getEventById: (eventId: string) => EventItem | undefined;

  createEvent: (data: {
    title: string;
    summary: string;
    campus: string;
    topic: string;
    urgency: EventItem['urgency'];
    initialPost: TimelinePost;
  }) => string;

  mergePostToEvent: (discussionId: string, eventId: string) => void;

  setActivePlan: (planId: string) => void;
  createSubscriptionPlan: (name: string, config: SubscriptionConfig) => void;
  deleteSubscriptionPlan: (planId: string) => void;
  getActivePlan: () => SubscriptionPlan | undefined;

  generateDutyRecord: (eventId: string) => string;
  getDutyRecordsByEvent: (eventId: string) => DutyRecord[];
}

const now = () => new Date().toISOString().replace('T', ' ').slice(0, 16);

const presetPlans: SubscriptionPlan[] = [
  {
    id: 'plan-canteen',
    name: '食堂口碑',
    icon: '🍚',
    isPreset: true,
    config: {
      campuses: ['main', 'east', 'west', 'south', 'north'],
      topics: ['canteen1', 'canteen2', 'canteen3'],
      keywords: ['涨价', '差评', '好评', '建议', '卫生', '分量']
    }
  },
  {
    id: 'plan-dorm',
    name: '宿舍保障',
    icon: '🏠',
    isPreset: true,
    config: {
      campuses: ['main', 'east', 'west', 'south', 'north'],
      topics: ['dorm-hot', 'dorm-net', 'dorm-elec'],
      keywords: ['停电', '停水', '宿舍热水', '宿舍网络', '投诉', '维修']
    }
  },
  {
    id: 'plan-activity',
    name: '活动通知',
    icon: '🎉',
    isPreset: true,
    config: {
      campuses: ['main'],
      topics: ['activity-welcome', 'activity-sports', 'notice-exam', 'notice-register'],
      keywords: ['迎新晚会', '校运动会', '考试通知', '开学注册', '安排', '报名']
    }
  }
];

export const useAppStore = create<AppStore>((set, get) => ({
  events: JSON.parse(JSON.stringify(mockEvents)),
  discussions: JSON.parse(JSON.stringify(mockDiscussions)),
  statusLogs: [],
  dutyRecords: [],

  subscriptionPlans: presetPlans,
  activePlanId: 'plan-canteen',

  updateEventStatus: (eventId, status) => {
    const event = get().events.find(e => e.id === eventId);
    if (!event) return;

    const log: StatusChangeLog = {
      eventId,
      from: event.status,
      to: status,
      time: now(),
      operator: '值班同学'
    };

    set(state => ({
      events: state.events.map(e =>
        e.id === eventId ? { ...e, status, updatedAt: now() } : e
      ),
      statusLogs: [log, ...state.statusLogs]
    }));
  },

  getEventById: (eventId) => {
    return get().events.find(e => e.id === eventId);
  },

  createEvent: ({ title, summary, campus, topic, urgency, initialPost }) => {
    const id = 'e' + Date.now();
    const newEvent: EventItem = {
      id,
      title,
      summary,
      campus,
      topic,
      status: 'observing',
      urgency,
      createdAt: now(),
      updatedAt: now(),
      postCount: 1,
      timeline: [initialPost]
    };

    set(state => ({
      events: [newEvent, ...state.events]
    }));

    return id;
  },

  mergePostToEvent: (discussionId, eventId) => {
    const disc = get().discussions.find(d => d.id === discussionId);
    if (!disc) return;

    const post: TimelinePost = {
      id: 'p' + Date.now(),
      type: 'original',
      author: disc.author,
      avatar: disc.avatar,
      content: disc.title + '\n\n' + disc.content,
      postTime: disc.postTime,
      source: disc.source,
      replyCount: disc.replyCount
    };

    set(state => ({
      discussions: state.discussions.map(d =>
        d.id === discussionId ? { ...d, eventId } : d
      ),
      events: state.events.map(e =>
        e.id === eventId
          ? {
              ...e,
              timeline: [...e.timeline, post].sort((a, b) =>
                a.postTime.localeCompare(b.postTime)
              ),
              postCount: e.postCount + 1,
              updatedAt: now()
            }
          : e
      )
    }));
  },

  setActivePlan: (planId) => {
    set({ activePlanId: planId });
  },

  createSubscriptionPlan: (name, config) => {
    const id = 'plan' + Date.now();
    set(state => ({
      subscriptionPlans: [
        ...state.subscriptionPlans,
        { id, name, icon: '⭐', config }
      ],
      activePlanId: id
    }));
  },

  deleteSubscriptionPlan: (planId) => {
    set(state => {
      const filtered = state.subscriptionPlans.filter(p => p.id !== planId && !p.isPreset);
      const nextActive = state.activePlanId === planId
        ? (filtered[0]?.id || 'plan-canteen')
        : state.activePlanId;
      return {
        subscriptionPlans: filtered,
        activePlanId: nextActive
      };
    });
  },

  getActivePlan: () => {
    return get().subscriptionPlans.find(p => p.id === get().activePlanId);
  },

  generateDutyRecord: (eventId) => {
    const event = get().events.find(e => e.id === eventId);
    if (!event) return '';

    const logs = get().statusLogs.filter(l => l.eventId === eventId);
    const timeline = event.timeline;
    const originals = timeline.filter(t => t.type === 'original');
    const replies = timeline.filter(t => t.type === 'reply');

    const statusMap: Record<EventStatus, string> = {
      observing: '观察中',
      contacted: '已联系后勤',
      pending: '等待老师答复',
      clarify: '适合发澄清帖'
    };

    let record = `【舆情值班记录】\n`;
    record += `事件标题：${event.title}\n`;
    record += `更新时间：${event.updatedAt}\n`;
    record += `当前状态：${statusMap[event.status]}\n\n`;

    record += `--- 事件摘要 ---\n${event.summary}\n\n`;

    if (originals.length > 0) {
      record += `--- 首发贴（${originals.length}条）---\n`;
      originals.slice(0, 3).forEach(p => {
        record += `• [${p.postTime}] ${p.author}（${p.source}）\n  ${p.content.slice(0, 60)}${p.content.length > 60 ? '...' : ''}\n\n`;
      });
    }

    if (replies.length > 0) {
      const hotReplies = replies.sort((a, b) =>
        (b.replyCount || 0) - (a.replyCount || 0)
      ).slice(0, 3);
      record += `--- 热门回复（${replies.length}条，展示热度TOP3）---\n`;
      hotReplies.forEach(p => {
        record += `• [${p.postTime}] ${p.author}（${p.source}）\n  ${p.content.slice(0, 60)}${p.content.length > 60 ? '...' : ''}（${p.replyCount || 0}回复）\n\n`;
      });
    }

    if (logs.length > 0) {
      record += `--- 状态变更记录 ---\n`;
      logs.forEach(l => {
        record += `• ${l.time} ${l.operator}：${statusMap[l.from]} → ${statusMap[l.to]}\n`;
      });
      record += '\n';
    }

    record += `--- 建议动作 ---\n`;
    switch (event.status) {
      case 'observing':
        record += '1. 持续关注讨论热度，评估是否升级\n2. 收集更多同学反馈作为补充材料\n';
        break;
      case 'contacted':
        record += '1. 跟进后勤处理进度，保持沟通\n2. 及时向同学同步已知信息\n';
        break;
      case 'pending':
        record += '1. 催促老师答复，设定时间节点\n2. 在论坛预告答复时间，安抚情绪\n';
        break;
      case 'clarify':
        record += '1. 整理事实要点，准备澄清内容\n2. 协同新媒体团队，确定发布渠道\n3. 发布后监测评论区反馈\n';
        break;
    }

    const id = 'r' + Date.now();
    set(state => ({
      dutyRecords: [{ id, eventId, generatedAt: now(), content: record }, ...state.dutyRecords]
    }));

    return record;
  },

  getDutyRecordsByEvent: (eventId) => {
    return get().dutyRecords.filter(r => r.eventId === eventId);
  }
}));
