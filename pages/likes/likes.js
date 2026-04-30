// likes.js - 我的喜欢页面
const TimeUtils = require('../../utils/timeUtils.js');

Page({
  data: {
    likesList: [],
    loading: false,
    language: 'zh'
  },

  onLoad: function(options) {
    if (options && options.language) {
      this.setData({ language: options.language });
    }
    this.loadLikes();
  },

  loadLikes: function() {
    this.setData({ loading: true });

    const savedLikes = tt.getStorageSync('userLikes') || [];

    if (savedLikes.length === 0) {
      this.setData({
        likesList: [],
        loading: false
      });
      return;
    }

    const formattedList = savedLikes.map(item => ({
      ...item,
      publishTime: TimeUtils.formatTime(item.publishTime, this.data.language)
    }));

    this.setData({
      likesList: formattedList,
      loading: false
    });
  },

  onShow: function() {
    this.loadLikes();
  },

  goToDetail: function(e) {
    const newsId = e.currentTarget.dataset.id;
    tt.navigateTo({
      url: '/pages/detail/detail?id=' + newsId + '&language=' + this.data.language
    });
  },

  removeLike: function(e) {
    const newsId = e.currentTarget.dataset.id;
    const self = this;

    tt.showModal({
      title: self.data.language === 'zh' ? '提示' : 'Notice',
      content: self.data.language === 'zh' ? '确定要取消喜欢吗？' : 'Are you sure to unlike?',
      success: (res) => {
        if (res.confirm) {
          let likes = tt.getStorageSync('userLikes') || [];
          likes = likes.filter(item => item.id !== newsId);
          tt.setStorageSync('userLikes', likes);

          self.loadLikes();

          tt.showToast({
            title: self.data.language === 'zh' ? '已取消喜欢' : 'Unliked',
            icon: 'success',
            duration: 1500
          });
        }
      }
    });
  },

  clearLikes: function() {
    const self = this;
    tt.showModal({
      title: self.data.language === 'zh' ? '提示' : 'Notice',
      content: self.data.language === 'zh' ? '确定要清空所有喜欢吗？' : 'Clear all likes?',
      success: (res) => {
        if (res.confirm) {
          tt.setStorageSync('userLikes', []);
          self.loadLikes();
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
