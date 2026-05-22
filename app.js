// app.js
App({
  onLaunch() {
    // 初始化云开发
    if (wx.cloud) {
      wx.cloud.init({
        env: '', // TODO: 替换为你的云开发环境ID
        traceUser: true,
      });
    }
  },

  globalData: {
    userInfo: null,
    location: null,
    city: '未知',
    // 腾讯地图 API Key
    txMapKey: '', // TODO: 替换为你的腾讯地图 API Key
  }
});