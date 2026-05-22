// pages/index/index.js
const app = getApp();

Page({
  data: {
    city: '北京',
    address: '朝阳区',
    location: null,
    viewMode: 'list',
    currentCategory: 'all',
    loading: true,
    poiList: [],
    markers: [],
    mapCenter: { lat: 39.9042, lng: 116.4074 },

    categories: [
      { id: 'all', name: '全部', icon: '✨' },
      { id: 'coffee', name: '咖啡', icon: '☕' },
      { id: 'KTV', name: 'KTV', icon: '🎤' },
      { id: 'fitness', name: '健身', icon: '💪' },
      { id: 'pool', name: '台球', icon: '🎱' },
      { id: 'game', name: '剧本杀', icon: '🔐' },
      { id: 'netbar', name: '网吧', icon: '🎮' },
      { id: 'bars', name: '酒吧', icon: '🍺' },
      { id: 'park', name: '公园', icon: '🌳' },
      { id: 'massage', name: '按摩', icon: '💆' },
      { id: 'shop', name: '商场', icon: '🛍️' }
    ]
  },

  onLoad() {
    console.log('>>> Step 1: onLoad 开始');
    this.quickGetLocation();
  },

  onShow() {
    console.log('>>> Step 2: onShow');
    if (!this.data.location) {
      this.quickGetLocation();
    }
  },

  onRefreshPOI() {
    this.searchNearby();
  },

  onPullDownRefresh() {
    console.log('>>> Step 7: 下拉刷新');
    this.quickGetLocation();
    wx.stopPullDownRefresh();
  },

  quickGetLocation() {
    console.log('>>> Step 2: quickGetLocation 开始');
    const that = this;
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      success(res) {
        console.log('>>> Step 3: 定位成功', res.latitude, res.longitude);
        const lat = res.latitude;
        const lng = res.longitude;
        that.setData({ location: { lat, lng }, mapCenter: { lat, lng } });
        that.setCityByCoords(lat, lng);
        that.searchNearby();
      },
      fail(err) {
        console.log('>>> Step 3: 定位失败', err);
        that.setData({ location: { lat: 39.9042, lng: 116.4074 } });
        that.searchNearby();
      }
    });
  },

  setCityByCoords(lat, lng) {
    console.log('>>> Step 4: setCityByCoords', lat, lng);
    let city = lat >= 39.8 && lat <= 40.1 ? '北京' : lat >= 30 && lat <= 31 ? '上海' : lat >= 23 && lat <= 23.3 ? '广州' : lat >= 22.4 && lat <= 22.7 ? '深圳' : '北京';
    this.setData({ city, address: city });
    console.log('>>> 城市:', city);
  },

  searchNearby() {
    console.log('>>> Step 5: searchNearby 开始');
    const that = this;
    const { lat, lng } = this.data.location || { lat: 39.9042, lng: 116.4074 };
    const cat = this.data.currentCategory;
    const key = app.globalData.txMapKey;

    console.log('>>> 5.1 位置:', lat, lng);
    console.log('>>> 5.2 key:', key ? key.substring(0, 8) + '...' : '空');

    if (!key || key === 'your-txmap-key') {
      console.log('>>> 5.3: key为空，显示空');
      this.setData({ poiList: [], loading: false });
      wx.showToast({ title: '请配置API Key', icon: 'none' });
      return;
    }

    const keyword = this.getKeyword(cat);
    console.log('>>> 5.4 关键词:', keyword);

    // 直接用 wx.request，不带任何封装
    const req = wx.request({
      url: 'https://apis.map.qq.com/ws/place/v1/search/',
      method: 'GET',
      data: {
        boundary: 'nearby(' + lat + ',' + lng + ',5000)',
        keyword: keyword,
        page_size: 30,
        key: key
      },
      success(res) {
        console.log('>>> 6.1 成功回调', res.statusCode);

        if (!res.data) {
          console.log('>>> 6.2 res.data是空的!');
          that.setData({ poiList: [], loading: false });
          return;
        }

        console.log('>>> 6.2 数据:', JSON.stringify(res.data).substring(0, 200));

        if (res.data.status === 0 && res.data.data && res.data.data.length > 0) {
          const list = res.data.data.map(item => ({
            id: item.id,
            title: item.title,
            address: item.address,
            lat: item.location.lat,
            lng: item.location.lng,
            distance: item._distance ? (item._distance < 1000 ? item._distance + 'm' : (item._distance / 1000).toFixed(1) + 'km') : '',
            score: item.score ? (item.score / 10).toFixed(1) : '',
            tags: [{ name: '休闲', class: 'tag-success' }],
            category: cat
          }));
          that.setData({ poiList: list, loading: false });
          console.log('>>> 6.3 显示', list.length, '个');
        } else {
          console.log('>>> 6.4 数据为空或错误', res.data);
          that.setData({ poiList: [], loading: false });
        }
      },
      fail(err) {
        console.log('>>> 6.5 请求失败', err);
        console.log('>>> err:', JSON.stringify(err));
        that.setData({ poiList: [], loading: false });
      },
      complete() {
        console.log('>>> 6.6 请求完成');
      }
    });

    // 10秒超时
    setTimeout(() => {
      if (that.data.loading) {
        console.log('>>> 6.7 超时了');
        that.setData({ poiList: [], loading: false });
      }
    }, 10000);
  },

  getKeyword(cat) {
    const m = {
      all: '咖啡|KTV|健身房|台球|网吧|剧本杀|酒吧|公园|按摩',
      coffee: '咖啡|奶茶',
      KTV: 'KTV|棋牌',
      fitness: '健身|瑜伽',
      pool: '台球',
      game: '剧本杀|密室',
      netbar: '网吧',
      bars: '酒吧',
      park: '公园',
      massage: '按摩|SPA',
      shop: '商场'
    };
    return m[cat] || m.all;
  },

  selectCategory(e) {
    console.log('>>> 分类点击:', e.currentTarget.dataset.id);
    this.setData({ currentCategory: e.currentTarget.dataset.id });
    this.searchNearby();
  },

  switchView(e) {
    this.setData({ viewMode: e.currentTarget.dataset.mode });
  },

  goToChooseLocation() {
    const { lat, lng } = this.data.location || { lat: 39.9042, lng: 116.4074 };
    wx.navigateTo({ url: `/pages/location/location?lat=${lat}&lng=${lng}` });
  },

  goToDetail(e) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${e.currentTarget.dataset.id}` });
  },

  onShareAppMessage() {
    return { title: '闲步 - 发现附近好玩的地方', path: '/pages/index/index' };
  }
});