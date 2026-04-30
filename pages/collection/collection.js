// collection.js - 我的收藏页面
const newsApi = require('../../services/newsApi.js');
const TimeUtils = require('../../utils/timeUtils.js');

Page({
  data: {
    collectionList: [],
    loading: false,
    language: 'zh'
  },

  onLoad: function(options) {
    if (options && options.language) {
      this.setData({ language: options.language });
    }
    this.loadCollection();
  },

  loadCollection: function() {
    this.setData({ loading: true });

    const savedCollection = tt.getStorageSync('userCollection') || [];

    if (savedCollection.length === 0) {
      this.setData({
        collectionList: [],
        loading: false
      });
      return;
    }

    const formattedList = savedCollection.map(item => ({
      ...item,
      publishTime: TimeUtils.formatTime(item.publishTime, this.data.language)
    }));

    this.setData({
      collectionList: formattedList,
      loading: false
    });
  },

  onShow: function() {
    this.loadCollection();
  },

  goToDetail: function(e) {
    const newsId = e.currentTarget.dataset.id;
    tt.navigateTo({
      url: `/pages/detail/detail?id=${newsId}&language=${this.data.language}`
    });
  },

  removeCollection: function(e) {
    const newsId = e.currentTarget.dataset.id;
    const self = this;

    tt.showModal({
      title: self.data.language === 'zh' ? '提示' : 'Notice',
      content: self.data.language === 'zh' ? '确定要取消收藏吗？' : 'Are you sure to remove this?',
      success: (res) => {
        if (res.confirm) {
          let collection = tt.getStorageSync('userCollection') || [];
          collection = collection.filter(item => item.id !== newsId);
          tt.setStorageSync('userCollection', collection);

          self.loadCollection();

          tt.showToast({
            title: self.data.language === 'zh' ? '已取消收藏' : 'Removed',
            icon: 'success',
            duration: 1500
          });
        }
      }
    });
  },

  clearCollection: function() {
    const self = this;
    tt.showModal({
      title: self.data.language === 'zh' ? '提示' : 'Notice',
      content: self.data.language === 'zh' ? '确定要清空所有收藏吗？' : 'Clear all collections?',
      success: (res) => {
        if (res.confirm) {
          tt.setStorageSync('userCollection', []);
          self.loadCollection();
          tt.showToast({
            title: self.data.language === 'zh' ? '已清空' : 'Cleared',
            icon: 'success',
            duration: 1500
          });
        }
      }
    });
  }
});
