// 测试GNews API
const newsApi = require('./services/newsApi.js');

async function testApi() {
  console.log('开始测试GNews API...');
  
  try {
    // 测试获取新闻列表
    console.log('测试获取新闻列表...');
    const params = {
      category: 'all',
      source: 'all',
      page: 1,
      limit: 5,
      language: 'en'
    };
    
    const result = await newsApi.getNewsList(params);
    console.log('获取新闻成功:', result);
    console.log('新闻数量:', result.list.length);
    
    if (result.list.length > 0) {
      console.log('第一条新闻:', result.list[0]);
    }
    
    console.log('测试完成!');
  } catch (error) {
    console.error('测试失败:', error);
  }
}

testApi();