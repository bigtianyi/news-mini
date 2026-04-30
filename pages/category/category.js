// category.js
Page({
  data: {
    categories: [
      { id: 'recommend', name: '推荐', icon: '🔥' },
      { id: 'hot', name: '热点', icon: '🔥' },
      { id: 'finance', name: '财经', icon: '💰' },
      { id: 'sports', name: '体育', icon: '⚽' },
      { id: 'entertainment', name: '娱乐', icon: '🎬' },
      { id: 'technology', name: '科技', icon: '💻' },
      { id: 'car', name: '汽车', icon: '🚗' },
      { id: 'lifestyle', name: '生活', icon: '🏠' },
      { id: 'health', name: '健康', icon: '🏥' },
      { id: 'education', name: '教育', icon: '📚' },
      { id: 'travel', name: '旅游', icon: '✈️' },
      { id: 'food', name: '美食', icon: '🍔' }
    ]
  },

  onLoad: function() {
    console.log('分类页加载');
  },

  switchCategory: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    
    // 使用全局变量传递分类参数
    const app = getApp();
    if (app && app.globalData) {
      app.globalData.currentCategory = categoryId;
    }
    
    // 切换到首页
    tt.switchTab({
      url: '/pages/index/index'
    });
  }
});