// newsApi.js - 新闻API服务
const config = require('../config/config');

class NewsApiService {
  constructor() {
    // GNews API配置 - 从配置模块读取
    this.apiKey = config.getGNewsApiKey();
    this.baseUrl = config.getBaseUrl();
    
    // 支持的新闻源（按地区分组）
    this.newsSources = {
      // 中国
      xinhua: { id: 'xinhua', name: '新华网', nameEn: 'Xinhua', country: 'CN', language: 'zh', type: 'rss' },
      people: { id: 'people', name: '人民网', nameEn: "People's Daily", country: 'CN', language: 'zh', type: 'rss' },
      // 美国
      cnn: { id: 'cnn', name: 'CNN', nameEn: 'CNN', country: 'US', language: 'en', type: 'rss' },
      abc: { id: 'abc', name: 'ABC', nameEn: 'ABC', country: 'US', language: 'en', type: 'rss' },
      ap: { id: 'ap', name: '美联社', nameEn: 'AP', country: 'US', language: 'en', type: 'rss' },
      // 英国
      bbc: { id: 'bbc', name: 'BBC', nameEn: 'BBC', country: 'UK', language: 'en', type: 'rss' },
      reuters: { id: 'reuters', name: '路透社', nameEn: 'Reuters', country: 'UK', language: 'en', type: 'rss' },
      // 法国
      afp: { id: 'afp', name: '法新社', nameEn: 'AFP', country: 'France', language: 'fr', type: 'api' }
    };
    
    // 分类映射
    this.categoryMap = {
      business: 'business',
      entertainment: 'entertainment',
      health: 'health',
      science: 'science',
      sports: 'sports',
      technology: 'technology'
    };
    
    // 新闻缓存，限制最大缓存数量防止内存泄漏
    this.newsCache = new Map();
    this.maxCacheSize = 100;
    
    // ID计数器，避免时间戳重复
    this.idCounter = 0;
  }

  // 获取新闻列表
  async getNewsList(params = {}) {
    const {
      category = 'all',
      source = 'all',
      page = 1,
      limit = 10,
      language = 'zh'
    } = params;
    
    try {
      // 检查是否是RSS源
      if (source !== 'all' && this.newsSources[source] && this.newsSources[source].type === 'rss') {
        return await this.getNewsFromRSS(source, limit, language);
      } else {
        // 构建API请求URL
        const url = this.buildApiUrl(category, source, page, limit, language);
        
        // 发送网络请求
        const response = await this.sendRequest(url);
        
        // 处理响应数据
        const result = this.processResponse(response);
        
        return result;
      }
    } catch (error) {
      console.error('获取新闻列表失败:', error);
      
      // 失败时返回模拟数据
      return this.getMockNewsList(category, source, page, limit, language);
    }
  }

  // 获取新闻详情
  async getNewsDetail(newsId, language = 'zh') {
    try {
      // 首先从缓存中查找新闻
      if (this.newsCache.has(newsId)) {
        return this.newsCache.get(newsId);
      }
      
      // 从新闻ID中提取信息
      const parts = newsId.split('_');
      const sourceId = parts[0];
      
      // 获取相关新闻
      const result = await this.getNewsList({
        category: 'all',
        source: sourceId,
        page: 1,
        limit: 1,
        language
      });
      
      if (result.list && result.list.length > 0) {
        const news = result.list[0];
        
        // 将获取到的新闻缓存起来
        this.newsCache.set(newsId, news);
        this.cleanCache();
        
        return news;
      }
      
      throw new Error('未找到新闻详情');
    } catch (error) {
      console.error('获取新闻详情失败:', error);
      return this.getErrorNews(newsId, language);
    }
  }

  // 清理缓存，防止内存泄漏
  cleanCache() {
    if (this.newsCache.size > this.maxCacheSize) {
      const keysToDelete = [...this.newsCache.keys()].slice(0, this.newsCache.size - this.maxCacheSize);
      keysToDelete.forEach(key => this.newsCache.delete(key));
    }
  }

  // 构建API请求URL
  buildApiUrl(category, source, page, limit, language) {
    const url = `${this.baseUrl}/top-headlines`;
    
    // 构建查询参数
    const params = new URLSearchParams({
      token: this.apiKey,
      max: limit.toString(),
      page: page.toString(),
      lang: language === 'zh' ? 'zh' : 'en'
    });
    
    // 添加分类参数
    if (category !== 'all' && category !== 'recommend') {
      const gnewsCategory = this.categoryMap[category];
      if (gnewsCategory) {
        params.append('topic', gnewsCategory);
      }
    }
    
    // 添加新闻源参数
    if (source !== 'all' && this.newsSources[source]) {
      params.append('source', source);
    }
    
    return `${url}?${params.toString()}`;
  }

  // 发送网络请求
  async sendRequest(url) {
    return new Promise((resolve, reject) => {
      tt.request({
        url: url,
        method: 'GET',
        timeout: 10000,
        success: (response) => {
          if (response.statusCode !== 200) {
            reject(new Error(`HTTP错误: ${response.statusCode}`));
            return;
          }
          
          resolve(response);
        },
        fail: (error) => {
          // 根据错误类型提供更具体的错误信息
          let errorMessage = '网络请求失败';
          if (error.errMsg && error.errMsg.includes('domain not in whitelist')) {
            errorMessage = '域名未在白名单中，请检查域名配置';
          } else if (error.errMsg && error.errMsg.includes('timeout')) {
            errorMessage = '请求超时，请检查网络连接';
          } else if (error.errMsg) {
            errorMessage = error.errMsg;
          }
          
          reject(new Error(errorMessage));
        }
      });
    });
  }

  // 处理API响应
  processResponse(response) {
    const data = response.data;
    
    if (!data || !Array.isArray(data.articles)) {
      throw new Error('API响应格式错误');
    }
    
    const articles = data.articles;
    const formattedList = articles.map(article => {
      const newsItem = this.formatNewsItem(article);
      // 将新闻缓存起来，用于详情页查找
      this.newsCache.set(newsItem.id, newsItem);
      return newsItem;
    });
    
    return {
      list: formattedList,
      total: data.totalArticles || 0,
      page: 1,
      limit: articles.length
    };
  }

  // 格式化 news 数据
  formatNewsItem(item) {
    // 从 source 对象中提取名称
    let sourceId = 'unknown';
    let sourceName = '未知来源';
    
    if (item.source) {
      if (typeof item.source === 'object' && item.source.id) {
        sourceId = item.source.id;
        sourceName = item.source.name || this.getSourceName(sourceId);
      } else if (typeof item.source === 'string') {
        sourceId = item.source;
        sourceName = this.getSourceName(sourceId);
      }
    }
    
    // 清洗数据，去除乱码和无效内容
    const cleanTitle = this.cleanText(item.title || '', 100);
    const cleanDescription = this.cleanText(item.description || '', 200);
    const cleanContent = this.cleanText(item.content || cleanDescription, 5000);
    const cleanAuthor = this.cleanText(item.author || '', 50);
    const cleanSourceName = this.cleanText(sourceName, 50);
    
    // 生成唯一ID，使用 URL 哈希值确保唯一性
    const urlHash = item.url ? this.simpleHash(item.url) : Math.random().toString(36).substr(2, 9);
    const uniqueId = `${sourceId}_${urlHash}_${++this.idCounter}`;
    
    const newsItem = {
      id: uniqueId,
      title: cleanTitle,
      titleEn: cleanTitle,
      content: cleanContent,
      contentEn: cleanContent,
      summary: cleanDescription,
      summaryEn: cleanDescription,
      source: sourceId,
      sourceName: cleanSourceName,
      author: cleanAuthor,
      publishTime: item.publishedAt || new Date().toISOString(),
      images: item.image ? [item.image] : [],
      category: 'recommend',
      tags: [],
      views: Math.floor(Math.random() * 10000),
      likes: Math.floor(Math.random() * 1000),
      comments: Math.floor(Math.random() * 100),
      url: item.url || '',
      language: 'zh'
    };
    
    // 缓存新闻
    this.newsCache.set(uniqueId, newsItem);
    
    return newsItem;
  }

  // 简单哈希函数，用于生成唯一ID
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为 32 位整数
    }
    return Math.abs(hash).toString(36).substr(0, 8);
  }

  // 清洗文本，去除乱码和无效内容
  cleanText(text, maxLength = 5000) {
    if (!text) return '';
    
    // 去除HTML标签
    text = text.replace(/<[^>]*>/g, '');
    
    // 去除URL链接
    text = text.replace(/https?:\/\/[^\s]+/g, '');
    
    // 去除连续的数字和特殊字符（包括乱码）
    text = text.replace(/[0-9a-fA-F]{8,}/g, ''); // 去除8位以上的数字和字母组合
    text = text.replace(/[\x00-\x1F\x7F]/g, ''); // 去除控制字符
    text = text.replace(/\[\d+\s*chars\]/g, ''); // 去除[2495 chars]这样的标记
    text = text.replace(/[\-]{2,}/g, ''); // 去除连续的连字符
    
    // 处理空格和换行
    // 保留换行符，只去除多余的空格
    text = text.replace(/[ \t]+/g, ' ').trim();
    text = text.replace(/\n\s*/g, '\n'); // 清理换行符周围的空格
    
    // 限制长度，避免内容过长
    if (text.length > maxLength) {
      text = text.substring(0, maxLength) + '...';
    }
    
    // 确保返回有意义的内容
    if (text.length < 5) {
      return '';
    }
    
    return text;
  }

  // 获取新闻源名称
  getSourceName(sourceId) {
    const source = this.newsSources[sourceId];
    return source ? source.name : sourceId;
  }

  // 获取错误新闻对象
  getErrorNews(newsId, language) {
    return {
      id: newsId,
      title: language === 'zh' ? '新闻加载失败' : 'News loading failed',
      titleEn: 'News loading failed',
      content: language === 'zh' ? '无法加载新闻内容，请稍后重试' : 'Failed to load news content, please try again later',
      contentEn: 'Failed to load news content, please try again later',
      source: 'unknown',
      sourceName: language === 'zh' ? '未知来源' : 'Unknown Source',
      author: '',
      publishTime: new Date().toISOString(),
      images: [],
      category: 'recommend',
      tags: [],
      views: 0,
      likes: 0,
      comments: 0,
      url: '',
      language
    };
  }

  // 接收外部新闻数据
  receiveNews(newsData) {
    if (!newsData || !Array.isArray(newsData)) {
      console.error('Invalid news data format');
      return [];
    }

    return newsData.map(item => this.formatNewsItem(item));
  }

  // 从RSS源获取新闻
  async getNewsFromRSS(source, limit, language) {
    try {
      console.log('调用RSS云函数:', { source, limit, language });
      
      // 调用云函数获取RSS新闻
      const result = await new Promise((resolve, reject) => {
        tt.cloud.callFunction({
          name: 'getRSSNews',
          data: {
            source: source,
            limit: limit
          },
          success: res => {
            console.log('RSS云函数调用成功:', res);
            resolve(res.result);
          },
          fail: error => {
            console.error('RSS云函数调用失败:', error);
            reject(error);
          }
        });
      });
      
      if (result.success && result.newsList) {
        console.log('获取RSS新闻成功，共', result.newsList.length, '条');
        
        // 格式化新闻数据
        const formattedList = result.newsList.slice(0, limit).map(item => {
          const newsItem = this.formatNewsItem(item);
          // 缓存新闻
          this.newsCache.set(newsItem.id, newsItem);
          return newsItem;
        });
        
        return {
          list: formattedList,
          total: result.newsList.length,
          page: 1,
          limit: limit
        };
      } else {
        console.error('RSS返回数据格式错误:', result);
        return {
          list: [],
          total: 0,
          page: 1,
          limit: limit
        };
      }
    } catch (error) {
      console.error('获取RSS新闻失败:', error);
      return {
        list: [],
        total: 0,
        page: 1,
        limit: limit
      };
    }
  }

  // 获取本地模拟新闻数据
  getMockNewsList(category, source, page, limit, language) {
    console.log('使用本地模拟数据:', { category, source, page, limit, language });
    
    const mockNews = [
      {
        id: `mock_${Date.now()}_xinhua_1`,
        title: language === 'zh' ? '科技创新推动产业升级' : 'Tech Innovation Drives Industrial Upgrade',
        titleEn: 'Tech Innovation Drives Industrial Upgrade',
        content: language === 'zh' ? '人工智能技术快速发展，为各行各业带来新的发展机遇。' : 'AI technology is developing rapidly, bringing new opportunities to various industries.',
        contentEn: 'AI technology is developing rapidly, bringing new opportunities to various industries.',
        summary: language === 'zh' ? '科技创新推动产业升级' : 'Tech innovation drives industrial upgrade',
        summaryEn: 'Tech innovation drives industrial upgrade',
        source: 'xinhua',
        sourceName: language === 'zh' ? '新华网' : 'Xinhua',
        author: language === 'zh' ? '科技日报' : 'Tech Daily',
        publishTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        images: ['https://picsum.photos/300/200'],
        category: category === 'all' ? 'technology' : category,
        tags: ['科技', '创新'],
        views: Math.floor(Math.random() * 10000),
        likes: Math.floor(Math.random() * 1000),
        comments: Math.floor(Math.random() * 100),
        url: '',
        language: language
      },
      {
        id: `mock_${Date.now()}_bbc_1`,
        title: language === 'zh' ? '全球经济复苏态势良好' : 'Global Economic Recovery Shows Positive Trend',
        titleEn: 'Global Economic Recovery Shows Positive Trend',
        content: language === 'zh' ? '各国经济政策协调配合，全球经济复苏步伐加快。' : 'Coordinated economic policies among countries are accelerating global economic recovery.',
        contentEn: 'Coordinated economic policies among countries are accelerating global economic recovery.',
        summary: language === 'zh' ? '全球经济复苏态势良好' : 'Global economic recovery shows positive trend',
        summaryEn: 'Global economic recovery shows positive trend',
        source: 'bbc',
        sourceName: 'BBC',
        author: language === 'zh' ? '财经时报' : 'Financial Times',
        publishTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        images: ['https://picsum.photos/300/200'],
        category: category === 'all' ? 'business' : category,
        tags: ['经济', '复苏'],
        views: Math.floor(Math.random() * 8000),
        likes: Math.floor(Math.random() * 800),
        comments: Math.floor(Math.random() * 80),
        url: '',
        language: language
      },
      {
        id: `mock_${Date.now()}_cnn_1`,
        title: language === 'zh' ? '体育赛事精彩纷呈' : 'Exciting Sports Events',
        titleEn: 'Exciting Sports Events',
        content: language === 'zh' ? '各项体育赛事精彩纷呈，运动员们展现出卓越的竞技水平。' : 'Various sports events are exciting, with athletes showing excellent competitive levels.',
        contentEn: 'Various sports events are exciting, with athletes showing excellent competitive levels.',
        summary: language === 'zh' ? '体育赛事精彩纷呈' : 'Exciting sports events',
        summaryEn: 'Exciting sports events',
        source: 'cnn',
        sourceName: 'CNN',
        author: language === 'zh' ? '体育新闻' : 'Sports News',
        publishTime: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        images: ['https://picsum.photos/300/200'],
        category: category === 'all' ? 'sports' : category,
        tags: ['体育', '赛事'],
        views: Math.floor(Math.random() * 6000),
        likes: Math.floor(Math.random() * 600),
        comments: Math.floor(Math.random() * 60),
        url: '',
        language: language
      },
      {
        id: `mock_${Date.now()}_reuters_1`,
        title: language === 'zh' ? '人工智能技术取得重大突破' : 'Major Breakthrough in AI Technology',
        titleEn: 'Major Breakthrough in AI Technology',
        content: language === 'zh' ? '最新研究表明，人工智能在医疗诊断领域取得重大进展。' : 'Latest research shows significant progress in AI for medical diagnosis.',
        contentEn: 'Latest research shows significant progress in AI for medical diagnosis.',
        summary: language === 'zh' ? '人工智能技术取得重大突破' : 'Major breakthrough in AI technology',
        summaryEn: 'Major breakthrough in AI technology',
        source: 'reuters',
        sourceName: '路透社',
        author: language === 'zh' ? '科技前沿' : 'Tech Frontier',
        publishTime: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        images: ['https://picsum.photos/300/200'],
        category: category === 'all' ? 'technology' : category,
        tags: ['AI', '科技'],
        views: Math.floor(Math.random() * 12000),
        likes: Math.floor(Math.random() * 1200),
        comments: Math.floor(Math.random() * 120),
        url: '',
        language: language
      },
      {
        id: `mock_${Date.now()}_afp_1`,
        title: language === 'zh' ? '国际气候变化大会达成新共识' : 'New Consensus at International Climate Summit',
        titleEn: 'New Consensus at International Climate Summit',
        content: language === 'zh' ? '各国代表在气候变化大会上达成新的减排协议。' : 'Country representatives reach new emission reduction agreement at climate summit.',
        contentEn: 'Country representatives reach new emission reduction agreement at climate summit.',
        summary: language === 'zh' ? '国际气候变化大会达成新共识' : 'New consensus at international climate summit',
        summaryEn: 'New consensus at international climate summit',
        source: 'afp',
        sourceName: '法新社',
        author: language === 'zh' ? '国际观察' : 'Global Observer',
        publishTime: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
        images: ['https://picsum.photos/300/200'],
        category: category === 'all' ? 'science' : category,
        tags: ['气候', '环境'],
        views: Math.floor(Math.random() * 9000),
        likes: Math.floor(Math.random() * 900),
        comments: Math.floor(Math.random() * 90),
        url: '',
        language: language
      },
      {
        id: `mock_${Date.now()}_abc_1`,
        title: language === 'zh' ? '新能源汽车市场持续增长' : 'New Energy Vehicle Market Continues to Grow',
        titleEn: 'New Energy Vehicle Market Continues to Grow',
        content: language === 'zh' ? '全球新能源汽车销量再创新高，中国市场份额持续领先。' : 'Global new energy vehicle sales hit new highs, China leads in market share.',
        contentEn: 'Global new energy vehicle sales hit new highs, China leads in market share.',
        summary: language === 'zh' ? '新能源汽车市场持续增长' : 'New energy vehicle market continues to grow',
        summaryEn: 'New energy vehicle market continues to grow',
        source: 'abc',
        sourceName: 'ABC',
        author: language === 'zh' ? '汽车周刊' : 'Auto Weekly',
        publishTime: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        images: ['https://picsum.photos/300/200'],
        category: category === 'all' ? 'business' : category,
        tags: ['汽车', '新能源'],
        views: Math.floor(Math.random() * 7000),
        likes: Math.floor(Math.random() * 700),
        comments: Math.floor(Math.random() * 70),
        url: '',
        language: language
      },
      {
        id: `mock_${Date.now()}_ap_1`,
        title: language === 'zh' ? '全球粮食安全面临新挑战' : 'Global Food Security Faces New Challenges',
        titleEn: 'Global Food Security Faces New Challenges',
        content: language === 'zh' ? '联合国粮农组织警告，气候变化可能影响全球粮食供应。' : 'UN Food and Agriculture Organization warns climate change may affect global food supply.',
        contentEn: 'UN Food and Agriculture Organization warns climate change may affect global food supply.',
        summary: language === 'zh' ? '全球粮食安全面临新挑战' : 'Global food security faces new challenges',
        summaryEn: 'Global food security faces new challenges',
        source: 'ap',
        sourceName: '美联社',
        author: language === 'zh' ? '环球时报' : 'Global Times',
        publishTime: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
        images: ['https://picsum.photos/300/200'],
        category: category === 'all' ? 'health' : category,
        tags: ['粮食', '安全'],
        views: Math.floor(Math.random() * 5000),
        likes: Math.floor(Math.random() * 500),
        comments: Math.floor(Math.random() * 50),
        url: '',
        language: language
      },
      {
        id: `mock_${Date.now()}_people_1`,
        title: language === 'zh' ? '国家发布新能源发展规划' : 'National New Energy Development Plan Released',
        titleEn: 'National New Energy Development Plan Released',
        content: language === 'zh' ? '国家能源局发布新能源发展规划，推动绿色能源转型。' : 'National Energy Administration releases new energy development plan.',
        contentEn: 'National Energy Administration releases new energy development plan.',
        summary: language === 'zh' ? '国家发布新能源发展规划' : 'National new energy development plan released',
        summaryEn: 'National new energy development plan released',
        source: 'people',
        sourceName: language === 'zh' ? '人民网' : "People's Daily",
        author: language === 'zh' ? '经济日报' : 'Economic Daily',
        publishTime: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
        images: ['https://picsum.photos/300/200'],
        category: category === 'all' ? 'business' : category,
        tags: ['能源', '政策'],
        views: Math.floor(Math.random() * 8000),
        likes: Math.floor(Math.random() * 800),
        comments: Math.floor(Math.random() * 80),
        url: '',
        language: language
      }
    ];

    // 根据分类过滤数据
    let filteredNews = mockNews;
    if (category !== 'all' && category !== 'recommend') {
      filteredNews = mockNews.filter(item => item.category === category);
    }

    // 根据新闻源过滤数据
    if (source !== 'all') {
      filteredNews = filteredNews.filter(item => {
        return item.source === source || 
               item.sourceName.toLowerCase() === source.toLowerCase();
      });
    }

    return {
      list: filteredNews.slice(0, limit),
      total: filteredNews.length,
      page: page,
      limit: limit
    };
  }


}

module.exports = new NewsApiService();