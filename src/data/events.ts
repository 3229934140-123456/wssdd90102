import type { EventItem } from '@/types';

export const mockEvents: EventItem[] = [
  {
    id: 'e1',
    title: '二食堂菜品价格上涨争议',
    summary: '多位同学反映二食堂本学期第二次涨价，红烧肉等荤菜涨幅明显，引发广泛讨论。',
    campus: 'main',
    topic: 'canteen2',
    status: 'pending',
    urgency: 'urgent',
    createdAt: '2026-06-18 14:00',
    updatedAt: '2026-06-19 12:30',
    postCount: 12,
    timeline: [
      {
        id: 'p1',
        type: 'original',
        author: '吃货小王',
        avatar: 'https://picsum.photos/id/64/200/200',
        content: '今天去二食堂打饭，发现红烧肉从8块涨到10块了，素菜也涨了5毛。这已经是这个学期第二次涨价了，大家有没有发现？',
        postTime: '2026-06-19 12:30',
        source: '校园论坛',
        replyCount: 47
      },
      {
        id: 'p2',
        type: 'reply',
        author: '经济学学长',
        avatar: 'https://picsum.photos/id/91/200/200',
        content: '确实涨了，我昨天去吃也是。打饭阿姨说是肉价涨了所以调价，但这涨幅也太大了吧？',
        postTime: '2026-06-19 12:45',
        source: '校园论坛',
        replyCount: 12
      },
      {
        id: 'p3',
        type: 'repost',
        author: '贴吧搬运工',
        avatar: 'https://picsum.photos/id/338/200/200',
        content: '【转载】论坛看到的：二食堂又涨价了，大家怎么看？附上原帖链接，隔壁学校食堂好像也涨了？',
        postTime: '2026-06-19 13:10',
        source: '贴吧',
        replyCount: 28
      },
      {
        id: 'p4',
        type: 'reply',
        author: '知情人士',
        avatar: 'https://picsum.photos/id/177/200/200',
        content: '听后勤的朋友说，学校正在和食堂沟通，下周可能会有正式答复。大家稍安勿躁。',
        postTime: '2026-06-19 15:20',
        source: '校园论坛',
        replyCount: 35
      }
    ]
  },
  {
    id: 'e2',
    title: '东校区宿舍热水供应不足',
    summary: '东校区3号楼连续三天热水温度不达标，晚间供水时间缩短，学生投诉无门。',
    campus: 'east',
    topic: 'dorm-hot',
    status: 'contacted',
    urgency: 'urgent',
    createdAt: '2026-06-17 09:00',
    updatedAt: '2026-06-19 22:15',
    postCount: 8,
    timeline: [
      {
        id: 'p5',
        type: 'original',
        author: '要洗澡的同学',
        avatar: 'https://picsum.photos/id/91/200/200',
        content: '东校区3号楼的热水系统这三天都出问题，晚上十点就没热水了，早上也是温的。打了后勤电话说派人来看，但一直没人来修。',
        postTime: '2026-06-19 22:15',
        source: '贴吧',
        replyCount: 89
      },
      {
        id: 'p6',
        type: 'reply',
        author: '同楼住户',
        avatar: 'https://picsum.photos/id/64/200/200',
        content: '4号楼也是！昨天九点半就没热水了，洗了个冷水澡差点感冒。后勤电话永远打不通。',
        postTime: '2026-06-19 22:28',
        source: '贴吧',
        replyCount: 15
      },
      {
        id: 'p7',
        type: 'reply',
        author: '学生会权益部',
        avatar: 'https://picsum.photos/id/177/200/200',
        content: '大家好，我们已经收到反馈，正在联系后勤管理处了解情况，有消息会第一时间通知大家。',
        postTime: '2026-06-19 22:45',
        source: '贴吧',
        replyCount: 42
      }
    ]
  },
  {
    id: 'e3',
    title: '西校区宿舍大面积停电',
    summary: '西校区5号楼突发停电，正值高温天气，学生无法使用空调和照明，后勤尚未给出明确恢复时间。',
    campus: 'west',
    topic: 'dorm-elec',
    status: 'contacted',
    urgency: 'urgent',
    createdAt: '2026-06-19 23:00',
    updatedAt: '2026-06-19 23:50',
    postCount: 5,
    timeline: [
      {
        id: 'p8',
        type: 'original',
        author: '热得睡不着',
        avatar: 'https://picsum.photos/id/1027/200/200',
        content: '西校区5号楼突然停电了，现在一片漆黑，空调也用不了，这么热的天怎么睡啊！有人知道什么时候来电吗？',
        postTime: '2026-06-19 23:20',
        source: '贴吧',
        replyCount: 203
      },
      {
        id: 'p9',
        type: 'reply',
        author: '隔壁楼的',
        avatar: 'https://picsum.photos/id/91/200/200',
        content: '我们6号楼也停了！整个西校区好像都没电，楼下宿管说正在联系电力部门抢修。',
        postTime: '2026-06-19 23:25',
        source: '贴吧',
        replyCount: 67
      },
      {
        id: 'p10',
        type: 'reply',
        author: '后勤值班',
        avatar: 'https://picsum.photos/id/177/200/200',
        content: '同学您好，西校区变压器故障导致停电，维修人员已在赶来路上，预计一小时内恢复供电，给大家带来不便深表歉意。',
        postTime: '2026-06-19 23:40',
        source: '贴吧',
        replyCount: 89
      }
    ]
  },
  {
    id: 'e4',
    title: '迎新晚会节目单公布与征集反馈',
    summary: '学生会公布迎新晚会节目单，包含歌舞、相声、魔术等15个节目，同时征集志愿者。',
    campus: 'main',
    topic: 'activity-welcome',
    status: 'clarify',
    urgency: 'normal',
    createdAt: '2026-06-18 10:00',
    updatedAt: '2026-06-19 16:00',
    postCount: 6,
    timeline: [
      {
        id: 'p11',
        type: 'original',
        author: '文娱小能手',
        avatar: 'https://picsum.photos/id/177/200/200',
        content: '刚看到学生会发的迎新晚会节目单，有歌舞、相声、乐队表演，还有魔术！感觉今年阵容挺强的，大家期待吗？',
        postTime: '2026-06-19 10:00',
        source: '校园论坛',
        replyCount: 156
      },
      {
        id: 'p12',
        type: 'reply',
        author: '文艺委员',
        avatar: 'https://picsum.photos/id/338/200/200',
        content: '节目单看起来不错！就是不知道具体时间地点定了没？去年的大礼堂太小了，好多人站着看。',
        postTime: '2026-06-19 10:30',
        source: '校园论坛',
        replyCount: 34
      },
      {
        id: 'p13',
        type: 'reply',
        author: '学生会主席',
        avatar: 'https://picsum.photos/id/177/200/200',
        content: '感谢大家关注！今年晚会将在体育馆举办，可容纳3000人，具体时间另行通知。目前还在招募志愿者哦！',
        postTime: '2026-06-19 11:00',
        source: '校园论坛',
        replyCount: 78
      }
    ]
  },
  {
    id: 'e5',
    title: '南校区宿舍网络故障',
    summary: '南校区多栋宿舍楼网络断断续续，部分楼栋完全断网，影响学生学习和娱乐。',
    campus: 'south',
    topic: 'dorm-net',
    status: 'observing',
    urgency: 'watch',
    createdAt: '2026-06-18 20:00',
    updatedAt: '2026-06-19 18:00',
    postCount: 4,
    timeline: [
      {
        id: 'p14',
        type: 'original',
        author: '上网冲浪',
        avatar: 'https://picsum.photos/id/91/200/200',
        content: '南校区宿舍网络从昨天下午开始就断断续续的，今天直接连不上了。打了网络中心电话说在排查，但还没消息，有同学知道情况吗？',
        postTime: '2026-06-19 18:00',
        source: '贴吧',
        replyCount: 34
      },
      {
        id: 'p15',
        type: 'reply',
        author: '计算机系',
        avatar: 'https://picsum.photos/id/64/200/200',
        content: '我们实验室也有同样问题，应该是主干光缆出问题了，听说维修车已经进校了。',
        postTime: '2026-06-19 18:30',
        source: '贴吧',
        replyCount: 12
      }
    ]
  }
];
