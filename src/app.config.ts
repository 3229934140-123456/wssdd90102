export default defineAppConfig({
  pages: [
    'pages/subscribe/index',
    'pages/tracking/index',
    'pages/event-detail/index',
    'pages/assign-event/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#FFFFFF',
    navigationBarTitleText: '校园舆情值班台',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#165DFF',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/subscribe/index',
        text: '监测订阅'
      },
      {
        pagePath: 'pages/tracking/index',
        text: '事件跟踪'
      }
    ]
  }
})
