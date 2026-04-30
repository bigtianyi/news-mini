// index.js
const newsApi = require('../../services/newsApi.js');
const TimeUtils = require('../../utils/timeUtils.js');

Page({
  data: {
    categories: [],
    newsSources: [],
    currentCategory: 'recommend',
    currentSource: 'all',
    language: 'zh',
    newsList: [],
    loading: false,
    page: 1,
    limit: 10,
    hasMore: true
  },

  onLoad: function() {
    // 初始化数据
    this.initData();
    this.loadNews();
  },

  onShow: function() {
    // 从全局变量读取分类选择
    const app = getApp();
    if (app && app.globalData && app.globalData.currentCategory) {
      const globalCategory = app.globalData.currentCategory;
      if (globalCategory !== this.data.currentCategory) {
        this.setData({
          currentCategory: globalCategory,
          page: 1,
          newsList: [],
          hasMore: true
        });
        this.loadNews();
      }
      // 清除全局变量，避免重复使用
      app.globalData.currentCategory = null;
    }
  },

  onPullDownRefresh: function() {
    this.setData({ 
      page: 1, 
      newsList: [],
      hasMore: true
    });
    this.loadNews();
  },

  // 初始化数据
  initData: function() {
    const categories = [
      { id: 'all', name: '推荐', nameEn: 'Recommend' },
      { id: 'business', name: '财经', nameEn: 'Finance' },
      { id: 'technology', name: '科技', nameEn: 'Technology' },
      { id: 'sports', name: '体育', nameEn: 'Sports' },
      { id: 'entertainment', name: '娱乐', nameEn: 'Entertainment' },
      { id: 'health', name: '健康', nameEn: 'Health' },
      { id: 'science', name: '科学', nameEn: 'Science' }
    ];

    // 新闻源按地区分组
    const newsSourceGroups = [
      {
        name: 'zh',
        nameEn: 'China',
        sources: [
          { id: 'xinhua', name: '新华网', nameEn: 'Xinhua', country: 'CN' },
          { id: 'people', name: '人民网', nameEn: 'People\'s Daily', country: 'CN' }
        ]
      },
      {
        name: 'us',
        nameEn: 'US',
        sources: [
          { id: 'cnn', name: 'CNN', nameEn: 'CNN', country: 'US' },
          { id: 'abc', name: 'ABC', nameEn: 'ABC', country: 'US' },
          { id: 'ap', name: '美联社', nameEn: 'AP', country: 'US' }
        ]
      },
      {
        name: 'uk',
        nameEn: 'UK',
        sources: [
          { id: 'bbc', name: 'BBC', nameEn: 'BBC', country: 'UK' },
          { id: 'reuters', name: '路透社', nameEn: 'Reuters', country: 'UK' }
        ]
      },
      {
        name: 'fr',
        nameEn: 'France',
        sources: [
          { id: 'afp', name: '法新社', nameEn: 'AFP', country: 'France' }
        ]
      }
    ];

    // 扁平化列表用于兼容旧逻辑
    const newsSources = newsSourceGroups.flatMap(group => group.sources);

    this.setData({
      categories,
      newsSources,
      newsSourceGroups
    });
  },

  // 加载新闻
  loadNews: async function() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({ loading: true });

    try {
      const params = {
        category: this.data.currentCategory,
        source: this.data.currentSource === 'all' ? 'all' : this.data.currentSource,
        page: this.data.page,
        limit: this.data.limit,
        language: this.data.language
      };

      const result = await newsApi.getNewsList(params);
      
      if (!result.list || result.list.length === 0) {
        tt.showToast({
          title: this.data.language === 'zh' ? '没有更多新闻' : 'No more news',
          icon: 'none',
          duration: 1500
        });
        this.setData({ 
          loading: false,
          hasMore: false 
        });
        tt.stopPullDownRefresh();
        return;
      }
      
      let formattedList = result.list.map(item => ({
        ...item,
        publishTime: TimeUtils.formatTime(item.publishTime, this.data.language)
      }));

      // 前端过滤新闻源
      if (this.data.currentSource !== 'all') {
        const filteredList = formattedList.filter(item => {
          return item.source === this.data.currentSource || 
                 item.sourceName.toLowerCase() === this.data.currentSource.toLowerCase();
        });
        
        if (filteredList.length === 0) {
          tt.showToast({
            title: this.data.language === 'zh' ? '该来源暂无新闻' : 'No news from this source',
            icon: 'none',
            duration: 1500
          });
        }
        
        formattedList = filteredList;
      }

      const newList = this.data.page === 1 ? formattedList : [...this.data.newsList, ...formattedList];
      
      this.setData({
        newsList: newList,
        loading: false,
        hasMore: result.list.length >= this.data.limit
      });

    } catch (error) {
      console.error('加载新闻失败:', error);
      this.setData({ loading: false });
      tt.showToast({
        title: this.data.language === 'zh' ? '加载失败，请重试' : 'Load failed, please retry',
        icon: 'none',
        duration: 2000
      });
    }

    tt.stopPullDownRefresh();
  },

  // 加载更多
  loadMore: function() {
    if (!this.data.loading && this.data.hasMore) {
      this.setData({ page: this.data.page + 1 });
      this.loadNews();
    }
  },

  // 切换分类
  switchCategory: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    this.setData({
      currentCategory: categoryId,
      page: 1,
      newsList: [],
      hasMore: true
    });
    tt.stopPullDownRefresh();
    this.loadNews();
  },

  // 切换新闻源
  switchSource: function(e) {
    const sourceId = e.currentTarget.dataset.source;
    this.setData({
      currentSource: sourceId,
      page: 1,
      newsList: [],
      hasMore: true
    });
    tt.stopPullDownRefresh();
    this.loadNews();
  },

  // 切换语言
  switchLanguage: function() {
    const newLanguage = this.data.language === 'zh' ? 'en' : 'zh';
    this.setData({
      language: newLanguage,
      page: 1,
      newsList: [],
      hasMore: true
    });
    tt.stopPullDownRefresh();
    this.loadNews();
  },

  // 跳转到详情页
  goToDetail: function(e) {
    const newsId = e.currentTarget.dataset.id;
    tt.navigateTo({
      url: `/pages/detail/detail?id=${newsId}&language=${this.data.language}`
    });
  },

  // 接收外部新闻数据接口
  receiveExternalNews: function(newsData) {
    if (!newsData || !Array.isArray(newsData)) {
      console.error('Invalid news data format');
      return;
    }

    const formattedNews = newsApi.receiveNews(newsData);
    const currentList = this.data.newsList;
    
    this.setData({
      newsList: [...formattedNews, ...currentList]
    });
  }
});