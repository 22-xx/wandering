// pages/mine/mine.js
Page({
  data: {
    greeting: '',
    favCount: 0
  },

  onLoad() {
    this.setGreeting();
    this.getFavCount();
  },

  onShow() {
    this.getFavCount();
  },

  // 设置问候语
  setGreeting() {
    const hour = new Date().getHours();
    let greeting = '';

    if (hour < 6) {
      greeting = '夜猫子一枚';
    } else if (hour < 12) {
      greeting = '早上好';
    } else if (hour < 14) {
      greeting = '中午好';
    } else if (hour < 18) {
      greeting = '下午好';
    } else if (hour < 22) {
      greeting = '晚上好';
    } else {
      greeting = '夜深了';
    }

    this.setData({ greeting });
  },

  // 获取收藏数 - 无需云函数
  getFavCount() {
    const db = wx.cloud.database();

    db.collection('favorites').count({
      success(res) {
        // 更新收藏数显示（如果有权限的话）
        // 暂时固定显示
        console.log('收藏数:', res.total);
      },
      fail(err) {
        console.log('查询收藏数失败', err);
      }
    });
  },

  // 刷新定位
  refreshLocation() {
    const pages = getCurrentPages();
    const indexPage = pages.find(p => p.route === 'pages/index/index');

    if (indexPage) {
      indexPage.quickGetLocation();
      wx.showToast({
        title: '正在定位...',
        icon: 'none'
      });
    } else {
      wx.switchTab({ url: '/pages/index/index' });
    }
  },

  // 设置
  openSettings() {
    wx.showToast({
      title: '设置功能开发中',
      icon: 'none'
    });
  },

  // 关于我们
  showAbout() {
    wx.showModal({
      title: '闲步',
      content: '一款轻量级的城市漫游小程序\n\n帮助你发现附近好玩、好逛、出片的小众地点',
      showCancel: false,
      confirmText: '知道了'
    });
  }
});