// pages/location/location.js
const app = getApp();

Page({
  data: {
    latitude: 23.099994,
    longitude: 113.264360,
    markers: [],
    city: '深圳',
    locationAddress: '正在定位...',
    scale: 16,
    searchQuery: '',
    searchResults: [],
    showSearchResults: false
  },

  onLoad(options) {
    // 进入时先获取当前定位
    this.getCurrentLocation();
  },

  onReady() {
    this.mapCtx = wx.createMapContext('map');
  },

  initMarker() {
    this.setData({
      markers: [{
        id: 1,
        latitude: this.data.latitude,
        longitude: this.data.longitude,
        width: 40,
        height: 40
      }]
    });
  },

  // 获取当前位置并解析地址
  getCurrentLocation() {
    wx.showLoading({ title: '定位中...' });
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        wx.hideLoading();
        const lat = res.latitude;
        const lng = res.longitude;

        this.setData({
          latitude: lat,
          longitude: lng,
          'markers[0].latitude': lat,
          'markers[0].longitude': lng
        });

        this.reverseGeocode(lat, lng);
      },
      fail: (err) => {
        wx.hideLoading();
        console.log('定位失败:', err);
        // 定位失败时用默认坐标获取地址
        this.reverseGeocode(this.data.latitude, this.data.longitude);
      }
    });
  },

  // 拖动地图后获取中心点位置
  bindregionchange(e) {
    if (e.type === 'end' && this.mapCtx) {
      this.mapCtx.getCenterLocation({
        success: (res) => {
          const lat = res.latitude;
          const lng = res.longitude;

          this.setData({ latitude: lat, longitude: lng });
          this.setData({
            'markers[0].latitude': lat,
            'markers[0].longitude': lng
          });

          this.reverseGeocode(lat, lng);
        }
      });
    }
  },

  // 逆地理编码 - 解析地址
  reverseGeocode(lat, lng) {
    const that = this;
    const key = app.globalData.txMapKey;

    // 先尝试腾讯地图API
    if (key && key !== 'your-txmap-key') {
      wx.request({
        url: 'https://apis.map.qq.com/ws/geocoder/v1/',
        data: { location: lat + ',' + lng, key: key, get_poi: 1 },
        success(res) {
          if (res.data && res.data.status === 0 && res.data.result) {
            const r = res.data.result;
            const cityInfo = r.ad_info;
            const addr = (r.poi && r.poi[0] && r.poi[0].title) || r.address;

            that.setData({
              city: cityInfo.city || cityInfo.district || '',
              locationAddress: addr || '未知地点'
            });
            console.log('API解析成功:', cityInfo.city, addr);
            return;
          }
          console.log('API返回错误，使用备用方案');
          // API失败时使用备用
          that.setAddressByCoords(lat, lng);
        },
        fail(err) {
          console.log('API请求失败:', err);
          that.setAddressByCoords(lat, lng);
        }
      });
    } else {
      // 没有key时直接用坐标估算
      this.setAddressByCoords(lat, lng);
    }
  },

  // 根据坐标估算地址
  setAddressByCoords(lat, lng) {
    let city = '深圳';
    let district = '市区';

    // 深圳各区大致范围
    if (lat >= 22.48 && lat <= 22.52) {
      // 南山/福田交界
      if (lng >= 113.93 && lng <= 113.97) {
        district = '南山区';
      } else {
        district = '福田区';
      }
    } else if (lat >= 22.52 && lat <= 22.56) {
      if (lng >= 113.95 && lng <= 113.99) {
        district = '南山区';
      } else {
        district = '科技园';
      }
    } else if (lat >= 22.47 && lat <= 22.50) {
      district = '蛇口';
    } else if (lat >= 22.60 && lat <= 22.62) {
      district = '龙华区';
    } else if (lat >= 22.55 && lat <= 22.62) {
      if (lng >= 114.00 && lng <= 114.10) {
        district = '龙岗区';
      } else {
        district = '罗湖区';
      }
    } else if (lat >= 39.8 && lat <= 40.1) {
      city = '北京';
      if (lat >= 39.9 && lat <= 40.0) {
        district = '朝阳区';
      } else {
        district = '海淀区';
      }
    } else if (lat >= 30 && lat <= 31) {
      city = '上海';
      district = '浦东新区';
    } else if (lat >= 23 && lat <= 23.3) {
      city = '广州';
      if (lng >= 113.2 && lng <= 113.4) {
        district = '天河区';
      } else {
        district = '越秀区';
      }
    }

    this.setData({ city: city, locationAddress: district });
    console.log('估算地址:', city, '-', district);
  },

  // 搜索功能
  onSearchInput(e) {
    const q = e.detail.value;
    this.setData({ searchQuery: q });
    if (q.length > 0) {
      this.doSearch(q);
    } else {
      this.setData({ searchResults: [], showSearchResults: false });
    }
  },

  doSearch(query) {
    const that = this;
    const key = app.globalData.txMapKey;
    const list = [
      { title: '深圳湾公园', lat: 22.5123, lng: 113.9634, address: '深圳市南山区' },
      { title: '华侨城创意园', lat: 22.5345, lng: 113.9756, address: '深圳市南山区' },
      { title: '世界之窗', lat: 22.5413, lng: 113.9320, address: '深圳市南山区' },
      { title: '海上世界', lat: 22.4856, lng: 113.9056, address: '深圳市蛇口' },
      { title: '深圳北站', lat: 22.5991, lng: 114.0288, address: '深圳市龙华区' },
      { title: '东门步行街', lat: 22.5459, lng: 114.0108, address: '深圳市罗湖区' },
      { title: '东部华侨城', lat: 22.5529, lng: 114.0514, address: '深圳市盐田区' }
    ];

    const results = list.filter(i => i.title.includes(query) || query.includes(i.title));
    this.setData({ searchResults: results, showSearchResults: results.length > 0 });
  },

  onSelectResult(e) {
    const { lat, lng, title } = e.currentTarget.dataset;
    this.setData({
      latitude: lat,
      longitude: lng,
      locationAddress: title,
      scale: 16,
      searchQuery: '',
      searchResults: [],
      showSearchResults: false,
      'markers[0].latitude': lat,
      'markers[0].longitude': lng
    });
    // 获取该位置的地址
    this.reverseGeocode(lat, lng);
  },

  clearSearch() {
    this.setData({ searchQuery: '', searchResults: [], showSearchResults: false });
  },

  hideSearchResults() {
    setTimeout(() => this.setData({ showSearchResults: false }), 200);
  },

  // 确认位置并返回
  confirmLocation() {
    const pages = getCurrentPages();
    const indexPage = pages.find(p => p.route === 'pages/index/index');
    if (indexPage) {
      const loc = { lat: this.data.latitude, lng: this.data.longitude };
      indexPage.setData({
        location: loc,
        mapCenter: loc,
        city: this.data.city,
        address: this.data.locationAddress
      });
      // 刷新附近数据
      indexPage.onRefreshPOI && indexPage.onRefreshPOI();
    }
    wx.navigateBack();
    wx.showToast({ title: '已更新', icon: 'success' });
  },

  // 重新定位
  relocate() {
    this.getCurrentLocation();
  },

  goBack() {
    wx.navigateBack();
  }
});