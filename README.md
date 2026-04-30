# 新闻抖音小程序

一个仿今日头条的新闻阅读小程序，集成GNews API获取真实新闻数据，支持多语言切换、用户登录、收藏/喜欢等互动功能。

## 功能特性

### 新闻浏览
- **真实新闻数据**：集成GNews API，获取来自BBC、CNN、ABC、路透社、美联社、法新社、新华网、人民网等国际新闻机构的真实新闻
- **新闻源分组**：按地区分组展示新闻源（中国、美国、英国、法国）
- **新闻分类**：推荐、财经、科技、体育、娱乐、健康、科学等多个分类
- **下拉刷新**：支持下拉刷新获取最新新闻
- **上拉加载**：滚动到底部自动加载更多新闻
- **图片预览**：支持新闻图片预览和轮播

### 多语言支持
- **中英文切换**：支持全局中英文双语切换
- **实时生效**：切换语言后所有内容自动更新，无需刷新页面

### 用户系统
- **账号注册**：支持字母数字组合（5-20位）注册账号，密码至少6位
- **账号登录**：本地存储验证登录状态，支持多账号切换
- **退出登录**：安全退出并清除本地数据
- **默认头像**：5款精美SVG默认头像，根据账号自动分配

### 互动功能
- **收藏**：收藏感兴趣的新闻，在"我的收藏"中集中管理
- **喜欢**：点击爱心❤️喜欢新闻，在"我的喜欢"中快速查看
- **评论**：支持发表评论，防止XSS攻击的安全过滤
- **浏览量**：自动统计并显示新闻浏览量，防重复计数
- **分享**：支持新闻分享到好友

### 个人中心
- **我的收藏**：查看、移除收藏的新闻，支持一键清空
- **我的喜欢**：查看、移除喜欢的新闻，支持一键清空
- **我的评论**：查看个人评论历史
- **消息通知**：系统消息通知中心
- **设置**：应用设置入口
- **帮助与反馈**：联系客服渠道
- **关于我们**：应用版本和信息展示
- **退出登录**：二次确认后安全退出

## 技术栈

- **前端框架**：抖音小程序原生框架
- **API集成**：GNews API
- **配置管理**：独立配置模块，支持环境变量
- **云函数**：RSS新闻获取云函数
- **数据处理**：JavaScript 异步处理
- **图标生成**：SVG + Pillow (Python)
- **本地存储**：tt.setStorageSync / tt.getStorageSync

## 快速开始

### 前提条件

- 抖音小程序开发工具
- GNews API密钥（[获取API密钥](https://gnews.io/)）
- Python 3 + Pillow（用于生成图标，可选）

### 安装步骤

1. **克隆项目**
   ```bash
   git clone https://github.com/your-username/news-miniprogram.git
   cd news-miniprogram
   ```

2. **配置API密钥**
   
   方式一：使用环境变量（推荐）
   ```bash
   # 编辑 .env.development 文件
   GNEWS_API_KEY_DEV=your_api_key_here
   ```
   
   方式二：直接修改配置文件
   ```javascript
   // config/config.js
   development: {
     gnewsApiKey: 'YOUR_GNEWS_API_KEY',
     // ...
   }
   ```

3. **导入项目**
   - 打开抖音小程序开发工具
   - 选择「导入项目」
   - 选择项目目录
   - 填写AppID（可使用测试号）
   - 点击「导入」

4. **编译运行**
   - 点击「编译」按钮
   - 在模拟器中查看效果
   - 或使用抖音扫码在真机上预览

## 使用指南

### 首页
- **分类导航**：点击顶部分类标签切换新闻分类
- **新闻源筛选**：按地区分组展示新闻源（CN/US/UK/France），点击筛选特定来源
- **语言切换**：右上角EN按钮切换中英文
- **下拉刷新**：向下拉动页面刷新新闻
- **上拉加载**：滚动到底部自动加载更多
- **查看详情**：点击新闻卡片进入详情页

### 详情页
- **语言切换**：点击右上角语言按钮切换中英文
- **图片轮播**：自动轮播新闻图片，点击可预览大图
- **互动按钮**：
  - 浏览量（点击增加）
  - 喜欢（点击添加到"我的喜欢"）
  - 收藏（点击添加到"我的收藏"）
  - 评论（点击查看和发表评论）
- **分享**：分享给好友

### 分类页
- **选择分类**：点击分类卡片切换到对应分类的新闻

### 个人中心
- **登录/注册**：点击头像进入登录页面
- **我的收藏**：查看、移除收藏的新闻
- **我的喜欢**：查看、移除喜欢的新闻
- **消息通知**：查看系统消息
- **设置**：应用设置
- **帮助与反馈**：联系客服
- **关于我们**：查看应用信息
- **退出登录**：安全退出

### 注册/登录
- **账号格式**：仅支持字母和数字，长度5-20位
- **密码要求**：至少6位
- **注册**：填写账号密码，确认后自动登录
- **登录**：输入已注册的账号密码登录

## 项目结构

```
news-miniprogram/
├── config/                 # 配置管理
│   └── config.js           # 环境变量配置模块
├── cloudfunctions/         # 云函数
│   └── getRSSNews/         # RSS新闻获取云函数
── images/                 # 图片资源
│   ├── tab_home*.png       # 首页Tab图标
│   ├── tab_category*.png   # 分类Tab图标
│   ├── tab_profile*.png    # 我的Tab图标
│   ├── icon_avatar.png     # 默认头像
│   ├── icon_collection.png # 收藏图标
│   ├── icon_like.png       # 喜欢图标
│   ├── icon_comment.png    # 评论图标
│   ├── icon_notification.png # 通知图标
│   ├── icon_settings.png   # 设置图标
│   ├── icon_help.png       # 帮助图标
│   ├── icon_about.png      # 关于图标
│   └── avatar_default_*.svg # SVG默认头像
├── pages/                  # 页面文件
│   ├── index/              # 首页（新闻列表）
│   ├── detail/             # 新闻详情页
│   ├── category/           # 分类页
│   ├── profile/            # 个人中心
│   ├── collection/         # 我的收藏
│   ├── likes/              # 我的喜欢
│   └── register/           # 注册/登录
├── services/               # 服务文件
│   ├── newsApi.js          # 新闻API服务
│   └── newsService.js      # 新闻数据服务
├── utils/                  # 工具函数
│   └── timeUtils.js        # 时间格式化工具
├── .env.development        # 开发环境配置
├── .env.production         # 生产环境配置
├── .gitignore              # Git忽略文件
├── app.js                  # 小程序入口
├── app.json                # 小程序配置
├── app.ttss                # 全局样式
├── project.config.json     # 项目配置
└── README.md               # 项目说明
```

## 配置说明

### 环境变量配置

项目使用配置管理模块 `config/config.js` 来管理API密钥等敏感信息：

```javascript
// config/config.js
const config = {
  development: {
    gnewsApiKey: process.env.GNEWS_API_KEY_DEV || 'default_key',
    baseUrl: 'https://gnews.io/api/v4'
  },
  production: {
    gnewsApiKey: process.env.GNEWS_API_KEY_PROD || 'prod_key',
    baseUrl: 'https://gnews.io/api/v4'
  }
};
```

### 网络权限配置

在 `app.json` 中配置网络请求白名单：

```json
"network": {
  "requestDomain": [
    "https://gnews.io",
    "https://picsum.photos"
  ],
  "downloadDomain": [
    "https://picsum.photos"
  ]
}
```

## 数据存储

### 本地存储键值

| 键名 | 用途 | 类型 |
|------|------|------|
| `userInfo` | 用户登录信息 | Object |
| `registeredUsers` | 注册用户列表 | Object |
| `userCollection` | 用户收藏列表 | Array |
| `userLikes` | 用户喜欢列表 | Array |
| `APP_ENV` | 应用环境标识 | String |
| `view_{newsId}` | 新闻浏览记录 | Boolean |

## 注意事项

- **API密钥安全**：不要将API密钥提交到版本控制系统，`.env.*` 文件已加入 `.gitignore`
- **请求限制**：GNews API免费版每天有100次请求限制
- **网络权限**：确保小程序有网络访问权限
- **数据清洗**：系统会自动清洗新闻数据，去除乱码和无效内容
- **错误处理**：API调用失败时会自动降级到本地模拟数据，确保基本功能可用
- **安全过滤**：评论内容经过XSS过滤处理，防止恶意脚本注入

## 贡献指南

1. **Fork 项目**
2. **创建分支**：`git checkout -b feature/AmazingFeature`
3. **提交更改**：`git commit -m 'Add some AmazingFeature'`
4. **推送到分支**：`git push origin feature/AmazingFeature`
5. **打开 Pull Request**

## 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 联系方式

- 项目链接：[https://github.com/your-username/news-miniprogram](https://github.com/your-username/news-miniprogram)
- 作者：Your Name
- Email：your.email@example.com

---

**享受阅读新闻的乐趣！** 📰
