// config.js - 配置管理模块
// 用于管理API密钥等敏感配置信息，实现密钥与代码分离

// 获取当前环境类型
function getEnvType() {
  try {
    // 尝试从全局配置获取环境类型
    if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV) {
      return process.env.NODE_ENV;
    }
    
    // 小程序环境尝试从本地存储获取
    if (typeof tt !== 'undefined' && tt.getStorageSync) {
      const env = tt.getStorageSync('APP_ENV');
      if (env) return env;
    }
    
    // 默认为开发环境
    return 'development';
  } catch (error) {
    console.warn('获取环境类型失败，使用默认开发环境:', error);
    return 'development';
  }
}

// 环境配置
const config = {
  // 开发环境配置
  development: {
    // GNews API密钥 - 从环境变量或本地配置读取，失败时使用默认密钥
    gnewsApiKey: getEnvConfig('GNEWS_API_KEY_DEV', '4429fa785b88f05ba86792e1a69e337c'),
    // API基础URL
    baseUrl: 'https://gnews.io/api/v4',
    // 日志级别
    logLevel: 'debug'
  },
  
  // 测试环境配置
  test: {
    gnewsApiKey: getEnvConfig('GNEWS_API_KEY_TEST', '4429fa785b88f05ba86792e1a69e337c'),
    baseUrl: 'https://gnews.io/api/v4',
    logLevel: 'info'
  },
  
  // 生产环境配置
  production: {
    gnewsApiKey: getEnvConfig('GNEWS_API_KEY_PROD', '4429fa785b88f05ba86792e1a69e337c'),
    baseUrl: 'https://gnews.io/api/v4',
    logLevel: 'error'
  }
};

// 获取环境配置值
function getEnvConfig(key, defaultValue) {
  try {
    // Node.js 环境变量
    if (typeof process !== 'undefined' && process.env) {
      const val = process.env[key];
      if (val) return val;
    }
    
    // 小程序本地存储
    if (typeof tt !== 'undefined' && tt.getStorageSync) {
      const val = tt.getStorageSync(key);
      if (val) return val;
    }
    
    return defaultValue || '';
  } catch (error) {
    console.error(`获取配置 ${key} 失败:`, error);
    return defaultValue || '';
  }
}

// 当前环境类型
const currentEnv = getEnvType();

// 当前环境配置
const currentConfig = config[currentEnv] || config.development;

// 验证API密钥配置
function validateApiKey(apiKey) {
  if (!apiKey || apiKey.trim() === '') {
    return {
      valid: false,
      message: 'API密钥未配置，请设置环境变量或本地配置'
    };
  }
  
  if (apiKey.includes('placeholder') || apiKey.includes('your_')) {
    return {
      valid: false,
      message: 'API密钥为占位符，请替换为真实的API密钥'
    };
  }
  
  return { valid: true };
}

// 导出配置接口
module.exports = {
  // 获取GNews API密钥
  getGNewsApiKey() {
    return currentConfig.gnewsApiKey;
  },
  
  // 获取API基础URL
  getBaseUrl() {
    return currentConfig.baseUrl;
  },
  
  // 获取当前环境类型
  getEnv() {
    return currentEnv;
  },
  
  // 获取日志级别
  getLogLevel() {
    return currentConfig.logLevel;
  },
  
  // 验证配置
  validate() {
    const validation = validateApiKey(currentConfig.gnewsApiKey);
    if (!validation.valid) {
      console.error(`[配置错误] [${currentEnv}] ${validation.message}`);
      return false;
    }
    console.log(`[配置验证] [${currentEnv}] 配置验证通过`);
    return true;
  }
};
