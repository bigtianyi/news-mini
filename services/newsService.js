// newsService.js - 新闻数据服务
class NewsService {
  constructor() {
    this.newsSources = {
      xinhua: {
        id: 'xinhua',
        name: '新华网',
        nameEn: 'Xinhua News',
        country: 'CN',
        language: 'zh'
      },
      bbc: {
        id: 'bbc',
        name: 'BBC',
        nameEn: 'BBC News',
        country: 'UK',
        language: 'en'
      },
      cnn: {
        id: 'cnn',
        name: 'CNN',
        nameEn: 'CNN News',
        country: 'US',
        language: 'en'
      },
      abc: {
        id: 'abc',
        name: 'ABC',
        nameEn: 'ABC News',
        country: 'US',
        language: 'en'
      }
    };

    this.categories = {
      recommend: { id: 'recommend', name: '推荐', nameEn: 'Recommend' },
      hot: { id: 'hot', name: '热点', nameEn: 'Hot' },
      finance: { id: 'finance', name: '财经', nameEn: 'Finance' },
      sports: { id: 'sports', name: '体育', nameEn: 'Sports' },
      entertainment: { id: 'entertainment', name: '娱乐', nameEn: 'Entertainment' },
      technology: { id: 'technology', name: '科技', nameEn: 'Technology' },
      world: { id: 'world', name: '国际', nameEn: 'World' },
      politics: { id: 'politics', name: '时政', nameEn: 'Politics' }
    };
  }

  // 获取新闻列表
  async getNewsList(options = {}) {
    const {
      category = 'recommend',
      source = 'all',
      page = 1,
      pageSize = 10,
      language = 'zh'
    } = options;

    try {
      const mockNews = this.getMockNews(category, source, page, pageSize, language);
      return mockNews;
    } catch (error) {
      console.error('获取新闻失败:', error);
      return [];
    }
  }

  // 获取新闻详情
  async getNewsDetail(newsId, language = 'zh') {
    try {
      const mockDetail = this.getMockNewsDetail(newsId, language);
      return mockDetail;
    } catch (error) {
      console.error('获取新闻详情失败:', error);
      return null;
    }
  }

  // 获取新闻源列表
  getNewsSources() {
    return Object.values(this.newsSources);
  }

  // 获取分类列表
  getCategories(language = 'zh') {
    return Object.values(this.categories).map(cat => ({
      ...cat,
      displayName: language === 'zh' ? cat.name : cat.nameEn
    }));
  }

  // 模拟新闻数据
  getMockNews(category, source, page, pageSize, language) {
    const newsList = [];
    const sources = ['xinhua', 'bbc', 'cnn', 'abc'];
    const sourceNames = {
      xinhua: language === 'zh' ? '新华网' : 'Xinhua',
      bbc: 'BBC',
      cnn: 'CNN',
      abc: 'ABC'
    };

    const newsData = {
      zh: {
        recommend: ['习近平出席金砖国家领导人会晤', '中国经济持续向好发展', '全球气候变化大会达成新共识', '科技创新推动产业升级', '国际合作促进世界和平'],
        hot: ['今日热点：国际形势新动态', '社会关注：民生问题新进展', '网络热议：科技发展新趋势', '舆论焦点：环境保护新举措', '热门话题：教育改革新方案'],
        finance: ['股市行情：A股三大指数上涨', '货币政策：央行降准释放流动性', '房地产市场：调控政策持续优化', '金融科技：数字人民币试点扩大', '国际贸易：进出口数据创新高'],
        sports: ['奥运会：中国代表团再创佳绩', '世界杯：精彩比赛回顾', 'NBA：新赛季火热开启', '网球大满贯：中国选手突破', '电竞产业：快速发展新趋势'],
        entertainment: ['电影市场：国产影片表现亮眼', '音乐节：现场演出精彩纷呈', '电视剧：热播剧集引发讨论', '综艺节目：创新形式受欢迎', '明星动态：艺人发展新动向'],
        technology: ['人工智能：大模型技术新突破', '5G应用：网络建设全面推进', '新能源汽车：市场占有率提升', '航天科技：空间站建设新进展', '量子计算：研究成果显著'],
        world: ['中美关系：两国元首会晤', '欧洲局势：欧盟政策新动向', '亚太地区：区域合作深化', '中东和平：谈判取得进展', '非洲发展：经济合作加强'],
        politics: ['全国人大：重要会议召开', '政府工作报告：政策解读', '外交活动：国际合作深化', '法治建设：法律体系完善', '党的建设：从严治党推进']
      },
      en: {
        recommend: ['Global Summit Meeting', 'Economic Development', 'International Cooperation', 'Technology Innovation', 'World Peace'],
        hot: ['Breaking News Today', 'Social Media Trends', 'Viral Stories', 'Current Events', 'Trending Topics'],
        finance: ['Stock Market Analysis', 'Monetary Policy Update', 'Real Estate Trends', 'Financial Technology', 'International Trade'],
        sports: ['Olympic Games Updates', 'World Cup Highlights', 'NBA Season Preview', 'Tennis Grand Slam', 'Esports Industry Growth'],
        entertainment: ['Movie Box Office Results', 'Music Festival Coverage', 'TV Show Ratings', 'Celebrity News', 'Entertainment Trends'],
        technology: ['AI Development', '5G Network Progress', 'Electric Vehicles', 'Space Exploration', 'Quantum Computing'],
        world: ['US-China Relations', 'European Union Policies', 'Asia-Pacific Cooperation', 'Middle East Peace Talks', 'African Development'],
        politics: ['Government Policies', 'Diplomatic Relations', 'Legal System Reform', 'Political Developments', 'International Affairs']
      }
    };

    const categoryNews = newsData[language][category] || newsData[language].recommend;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    for (let i = start; i < end && i < categoryNews.length; i++) {
      const newsSource = source === 'all' ? sources[Math.floor(Math.random() * sources.length)] : source;
      newsList.push({
        id: `${newsSource}_${page}_${i}`,
        title: categoryNews[i],
        titleEn: newsData.en[category][i] || categoryNews[i],
        content: language === 'zh' ? '这是新闻内容...' : 'This is news content...',
        contentEn: 'This is news content...',
        summary: language === 'zh' ? '这是新闻摘要...' : 'This is news summary...',
        summaryEn: 'This is news summary...',
        source: newsSource,
        sourceName: sourceNames[newsSource],
        author: language === 'zh' ? '记者' : 'Reporter',
        publishTime: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
        images: [`https://picsum.photos/400/300?random=${Date.now()}_${i}`],
        category: category,
        tags: [category],
        views: Math.floor(Math.random() * 10000),
        likes: Math.floor(Math.random() * 1000),
        comments: Math.floor(Math.random() * 100),
        language: language
      });
    }

    return {
      list: newsList,
      total: categoryNews.length,
      page: page,
      pageSize: pageSize
    };
  }

  // 模拟新闻详情
  getMockNewsDetail(newsId, language = 'zh') {
    const [source, page, index] = newsId.split('_');
    const sourceNames = {
      xinhua: language === 'zh' ? '新华网' : 'Xinhua',
      bbc: 'BBC',
      cnn: 'CNN',
      abc: 'ABC'
    };

    return {
      id: newsId,
      title: language === 'zh' ? '新闻标题' : 'News Title',
      titleEn: 'News Title',
      content: language === 'zh' ? '这是新闻详情内容...' : 'This is news detail content...',
      contentEn: 'This is news detail content...',
      source: source,
      sourceName: sourceNames[source] || source,
      author: language === 'zh' ? '记者' : 'Reporter',
      publishTime: new Date().toISOString(),
      images: [`https://picsum.photos/400/300?random=${Date.now()}`],
      category: 'recommend',
      tags: ['新闻', '资讯'],
      views: 10000,
      likes: 500,
      comments: 100,
      language: language
    };
  }
}

module.exports = new NewsService();