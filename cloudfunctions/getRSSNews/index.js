// 云函数入口文件 index.js
const cloud = require('wx-server-sdk');
const RSSParser = require('rss-parser');
const parser = new RSSParser();

cloud.init();

// 支持的RSS源配置
const rssSources = {
  bbc: 'http://feeds.bbci.co.uk/news/rss.xml',
  cnn: 'http://rss.cnn.com/rss/edition.rss',
  reuters: 'http://feeds.feedburner.com/reuters/CNTopNews',
  abc: 'http://feeds.abcnews.com/abcnews/allnews',
  ap: 'https://rss.ap.org/api/v1/feed.rss'
};

exports.main = async (event, context) => {
  const { feedUrl, source } = event;
  
  // 参数校验
  if (!feedUrl && !source) {
    return {
      success: false,
      message: '请提供有效的RSS地址或新闻源'
    };
  }
  
  // 如果提供了source参数，使用预配置的RSS地址
  let targetUrl = feedUrl;
  if (source && rssSources[source]) {
    targetUrl = rssSources[source];
  }
  
  if (!targetUrl) {
    return {
      success: false,
      message: '请提供有效的RSS地址或新闻源'
    };
  }

  // 校验URL安全性，防止注入
  if (!targetUrl.match(/^https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)) {
    return {
      success: false,
      message: '无效的RSS地址'
    };
  }

  try {
    console.log('开始解析RSS源:', targetUrl);
    
    // 解析RSS源
    const feed = await parser.parseURL(targetUrl);
    
    // 格式化新闻数据
    const formattedNews = feed.items.map((item, index) => ({
      id: `${source || 'rss'}_${simpleHash(item.link || '')}_${index}_${Date.now()}`,
      title: item.title || '',
      titleEn: item.title || '',
      content: item.content || item.contentSnippet || '',
      contentEn: item.content || item.contentSnippet || '',
      summary: item.contentSnippet || '',
      summaryEn: item.contentSnippet || '',
      source: source || 'rss',
      sourceName: feed.title || 'RSS',
      author: item.creator || '',
      publishTime: item.isoDate || new Date().toISOString(),
      images: item.enclosure ? [item.enclosure.url] : [],
      category: 'recommend',
      tags: item.categories || [],
      views: Math.floor(Math.random() * 10000),
      likes: Math.floor(Math.random() * 1000),
      comments: Math.floor(Math.random() * 100),
      url: item.link || '',
      language: 'en'
    }));
    
    console.log('解析成功，获取到', formattedNews.length, '条新闻');
    
    return {
      success: true,
      newsList: formattedNews
    };
  } catch (error) {
    console.error('解析RSS失败:', error);
    return {
      success: false,
      message: error.message
    };
  }
};

// 简单哈希函数
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36).substr(0, 8);
}