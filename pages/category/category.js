// pages/category/category.js
const app = getApp();

Page({
  data: {
    currentCategory: 'all',
    currentCategoryName: '全部',
    categories: [
      { id: 'park', name: '公园', icon: '/images/cat-park.png', iconActive: '/images/cat-park-active.png', count: 0 },
      { id: 'art', name: '艺术空间', icon: '/images/cat-art.png', iconActive: '/images/cat-art-active.png', count: 0 },
      { id: 'cafe', name: '咖啡甜品', icon: '/images/cat-cafe.png', iconActive: '/images/cat-cafe-active.png', count: 0 },
      { id: 'exhibit', name: '展览', icon: '/images/cat-exhibit.png', iconActive: '/images/cat-exhibit-active.png', count: 0 },
      { id: 'food', name: '夜市', icon: '/images/cat-food.png', iconActive: '/images/cat-food-active.png', count: 0 },
      { id: 'spot', name: '小众打卡', icon: '/images/cat-spot.png', iconActive: '/images/cat-spot-active.png', count: 0 },
    ],
    poiList: []
  },

  onLoad() {
    this.loadPOIList();
  },

  onShow() {
    if (this.data.currentCategory !== 'all') {
      this.loadPOIList();
    }
  },

  loadPOIList() {
    // 获取首页的数据
    const pages = getCurrentPages();
    const indexPage = pages[0];
    const allPoiList = indexPage.data.poiList || [];

    // 按分类统计数量和筛选
    const categories = this.data.categories.map(cat => {
      const count = allPoiList.filter(poi => poi.category === cat.id).length;
      return { ...cat, count };
    });

    this.setData({ categories });
    this.filterByCategory(this.data.currentCategory);
  },

  selectCategory(e) {
    const id = e.currentTarget.dataset.id;
    const category = this.data.categories.find(c => c.id === id);

    this.setData({
      currentCategory: id,
      currentCategoryName: category ? category.name : '全部'
    });

    this.filterByCategory(id);
  },

  filterByCategory(categoryId) {
    const pages = getCurrentPages();
    const indexPage = pages[0];
    const allPoiList = indexPage.data.poiList || [];

    let poiList = [];
    if (categoryId === 'all') {
      poiList = allPoiList;
    } else {
      poiList = allPoiList.filter(poi => poi.category === categoryId);
    }

    this.setData({ poiList });
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    });
  }
});