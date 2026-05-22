// pages/detail/detail.js
const app = getApp();

Page({
  data: {
    id: '',
    poi: {},
    collected: false
  },

  onLoad(options) {
    const id = options.id;
    this.setData({ id });
    this.loadDetail(id);
    this.checkCollected(id);
  },

  // 加载详情
  loadDetail(id) {
    const pages = getCurrentPages();
    const indexPage = pages[0];
    const poiList = indexPage.data.poiList || [];

    const poi = poiList.find(item => item.id === id) || {
      id: id,
      title: '地点',
      address: '地址信息',
      lat: 0,
      lng: 0,
      distance: '',
      score: '',
      tags: [],
      photoUrl: '',
      intro: '暂无介绍',
      hours: '全天开放',
      price: '免费'
    };

    this.setData({ poi });
  },

  // 检查是否已收藏 - 无需 openId，云数据库自动记录
  checkCollected(id) {
    const db = wx.cloud.database();

    // 查询当前用户的收藏（云数据库自动识别）
    db.collection('favorites').where({
      poiId: id
    }).get({
      success: (res) => {
        // 注意：由于权限限制，这里可能查到多条记录
        // 实际项目中建议添加更好的权限控制
        this.setData({ collected: res.data.length > 0 });
      },
      fail: () => {
        // 查询失败，可能是没权限，暂时设为未收藏
        this.setData({ collected: false });
      }
    });
  },

  // 切换收藏
  toggleCollect() {
    const db = wx.cloud.database();
    const that = this;

    if (this.data.collected) {
      // 取消收藏 - 删除自己创建的记录
      db.collection('favorites').where({
        poiId: that.data.id
      }).remove({
        success: () => {
          that.setData({ collected: false });
          wx.showToast({
            title: '已取消',
            icon: 'success'
          });
        },
        fail: (err) => {
          console.error('取消收藏失败', err);
          wx.showToast({
            title: '操作失败',
            icon: 'none'
          });
        }
      });
    } else {
      // 添加收藏
      db.collection('favorites').add({
        data: {
          poiId: this.data.id,
          poiData: this.data.poi,
          createTime: db.serverDate()
        },
        success: () => {
          that.setData({ collected: true });
          wx.showToast({
            title: '收藏成功',
            icon: 'success'
          });
        },
        fail: (err) => {
          console.error('收藏失败', err);
          wx.showToast({
            title: '请先登录云开发',
            icon: 'none'
          });
        }
      });
    }
  },

  // 打开地图导航
  openMap() {
    const { poi } = this.data;
    wx.openLocation({
      name: poi.title,
      address: poi.address,
      latitude: poi.lat,
      longitude: poi.lng,
      scale: 16
    });
  },

  // 返回
  goBack() {
    wx.navigateBack();
  },

  onShareAppMessage() {
    return {
      title: `${this.data.poi.title} - 闲步`,
      path: `/pages/detail/detail?id=${this.data.id}`
    };
  }
});