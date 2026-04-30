// app.js
const config = require('./config/config');

App({
  onLaunch: function() {
    // 小程序启动时执行
    console.log('小程序启动');
    // 初始化配置并验证
    this.initConfig();
    // 验证API密钥配置
    const isValid = config.validate();
    if (!isValid) {
      console.warn('配置验证失败，将使用模拟数据');
    }
    // 初始化数据
    this.initData();
  },
  onShow: function() {
    // 小程序显示时执行
    console.log('小程序显示');
  },
  onHide: function() {
    // 小程序隐藏时执行
    console.log('小程序隐藏');
  },
  onError: function(msg) {
    // 小程序错误时执行
    console.log('小程序错误:', msg);
  },
  initData: function() {
    // 初始化数据
    this.globalData = {
      userInfo: null,
      newsCategories: [
        { id: 'recommend', name: '推荐' },
        { id: 'hot', name: '热点' },
        { id: 'finance', name: '财经' },
        { id: 'sports', name: '体育' },
        { id: 'entertainment', name: '娱乐' },
        { id: 'technology', name: '科技' },
        { id: 'car', name: '汽车' },
        { id: 'lifestyle', name: '生活' }
      ],
      currentCategory: 'recommend'
    };
  },
  globalData: {
    userInfo: null,
    newsCategories: [],
    currentCategory: 'recommend'
  }
});