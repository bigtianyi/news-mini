// detail.js
const newsApi = require('../../services/newsApi.js');
const TimeUtils = require('../../utils/timeUtils.js');

Page({
  data: {
    news: null,
    language: 'zh',
    loading: true,
    showCommentModal: false,
    commentText: '',
    commentList: []
  },

  onLoad: function(options) {
    const newsId = options.id;
    const language = options.language || 'zh';
    
    this.setData({ language });
    this.loadNewsDetail(newsId);
  },

  // 加载新闻详情
  loadNewsDetail: async function(newsId) {
    this.setData({ loading: true });
    
    try {
      const detail = await newsApi.getNewsDetail(newsId, this.data.language);
      
      if (detail) {
        // 格式化时间
        detail.publishTime = TimeUtils.formatTime(detail.publishTime, this.data.language);
        
        // 初始化收藏状态和收藏数
        detail.isFavorited = detail.isFavorited || false;
        detail.favorites = detail.favorites || Math.floor(Math.random() * 200);
        
        // 检查是否已喜欢（从本地存储读取）
        const likesList = tt.getStorageSync('userLikes') || [];
        detail.isLiked = likesList.some(item => item.id === newsId);
        detail.likes = detail.likes || Math.floor(Math.random() * 200);
        
        // 加载评论
        this.loadComments(newsId);
        
        this.setData({
          news: detail,
          loading: false
        });
        
        // 设置导航栏标题
        tt.setNavigationBarTitle({
          title: this.data.language === 'zh' ? '新闻详情' : 'News Detail'
        });
      } else {
        this.setData({ loading: false });
        tt.showToast({
          title: this.data.language === 'zh' ? '加载失败' : 'Load failed',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('加载新闻详情失败:', error);
      this.setData({ loading: false });
    }
  },

  // 加载评论
  loadComments: function(newsId) {
    // 模拟评论数据
    const mockComments = [
      {
        id: 1,
        author: '用户1',
        content: this.data.language === 'zh' ? '这篇新闻很有价值，感谢分享！' : 'This news is very valuable, thanks for sharing!',
        time: TimeUtils.formatTime(new Date(Date.now() - 3600000).toISOString(), this.data.language)
      },
      {
        id: 2,
        author: '用户2',
        content: this.data.language === 'zh' ? '我也关注这个话题很久了，期待后续报道' : 'I have also been following this topic for a long time, looking forward to follow-up reports',
        time: TimeUtils.formatTime(new Date(Date.now() - 7200000).toISOString(), this.data.language)
      }
    ];
    
    this.setData({
      commentList: mockComments
    });
  },

  // 切换语言
  switchLanguage: function() {
    const newLanguage = this.data.language === 'zh' ? 'en' : 'zh';
    this.setData({ language: newLanguage });
    
    if (this.data.news) {
      const news = { ...this.data.news };
      news.publishTime = TimeUtils.formatTime(news.publishTime, newLanguage);
      
      const commentList = this.data.commentList.map(comment => ({
        ...comment,
        time: TimeUtils.formatTime(new Date(Date.now() - (3 - comment.id) * 3600000).toISOString(), newLanguage)
      }));
      
      this.setData({
        news: news,
        commentList: commentList
      });
      
      tt.setNavigationBarTitle({
        title: newLanguage === 'zh' ? '新闻详情' : 'News Detail'
      });
    }
  },

  // 格式化时间
  formatTime: function(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString();
  },

  // 图片预览
  previewImage: function(e) {
    const current = e.currentTarget.dataset.src;
    const urls = this.data.news.images;
    
    tt.previewImage({
      current,
      urls
    });
  },

  // 分享
  onShareAppMessage: function() {
    const news = this.data.news;
    return {
      title: this.data.language === 'zh' ? news.title : news.titleEn,
      path: `/pages/detail/detail?id=${news.id}&language=${this.data.language}`
    };
  },

  // 增加浏览量
  increaseViews: function() {
    const news = this.data.news;
    if (!news) return;

    // 检查是否已经增加过（使用本地存储记录）
    const viewKey = `view_${news.id}`;
    const hasViewed = tt.getStorageSync(viewKey);
    
    if (!hasViewed) {
      // 增加浏览量
      news.views += 1;
      tt.setStorageSync(viewKey, true);
      
      this.setData({
        news: news
      });
    }
  },

  // 点赞/取消点赞（爱心喜欢）
  toggleLike: function() {
    const news = this.data.news;
    if (!news) return;

    // 切换点赞状态
    const isLiked = !news.isLiked;
    let likes = news.likes || 0;
    
    if (isLiked) {
      likes += 1;
    } else {
      likes = Math.max(0, likes - 1);
    }

    // 使用setData更新数据
    this.setData({
      'news.isLiked': isLiked,
      'news.likes': likes
    });

    // 保存到本地存储
    let likesList = tt.getStorageSync('userLikes') || [];
    
    if (isLiked) {
      // 检查是否已存在
      const exists = likesList.some(item => item.id === news.id);
      if (!exists) {
        likesList.push({
          id: news.id,
          title: news.title,
          titleEn: news.titleEn,
          sourceName: news.sourceName,
          publishTime: news.publishTime,
          images: news.images,
          content: news.content,
          language: news.language,
          likedAt: new Date().toISOString()
        });
      }
    } else {
      // 移除喜欢
      likesList = likesList.filter(item => item.id !== news.id);
    }
    
    tt.setStorageSync('userLikes', likesList);

    // 显示提示
    tt.showToast({
      title: isLiked ? (this.data.language === 'zh' ? '已喜欢 ❤️' : 'Liked ❤️') : (this.data.language === 'zh' ? '取消喜欢' : 'Unliked'),
      icon: 'success'
    });
  },

  // 显示评论
  showComments: function() {
    const news = this.data.news;
    if (!news) return;

    // 显示评论提示
    tt.showToast({
      title: this.data.language === 'zh' ? `查看 ${news.comments} 条评论` : `View ${news.comments} comments`,
      icon: 'none'
    });
  },

  // 收藏/取消收藏
  toggleFavorite: function() {
    const news = this.data.news;
    if (!news) return;

    // 切换收藏状态
    const isFavorited = !news.isFavorited;
    let favorites = news.favorites || 0;
    
    if (isFavorited) {
      favorites += 1;
    } else {
      favorites = Math.max(0, favorites - 1);
    }

    // 使用setData更新数据
    this.setData({
      'news.isFavorited': isFavorited,
      'news.favorites': favorites
    });

    // 保存到本地存储
    let collection = tt.getStorageSync('userCollection') || [];
    
    if (isFavorited) {
      // 检查是否已存在
      const exists = collection.some(item => item.id === news.id);
      if (!exists) {
        collection.push({
          id: news.id,
          title: news.title,
          titleEn: news.titleEn,
          sourceName: news.sourceName,
          publishTime: news.publishTime,
          images: news.images,
          content: news.content,
          language: news.language
        });
      }
    } else {
      // 移除收藏
      collection = collection.filter(item => item.id !== news.id);
    }
    
    tt.setStorageSync('userCollection', collection);

    // 显示提示
    tt.showToast({
      title: isFavorited ? (this.data.language === 'zh' ? '收藏成功' : 'Favorited') : (this.data.language === 'zh' ? '取消收藏' : 'Unfavorited'),
      icon: 'success'
    });
  },

  // 打开评论模态框
  openCommentModal: function() {
    this.setData({
      showCommentModal: true
    });
  },

  // 关闭评论模态框
  closeCommentModal: function() {
    this.setData({
      showCommentModal: false
    });
  },

  // 评论输入
  onCommentInput: function(e) {
    this.setData({
      commentText: e.detail.value
    });
  },

  // 提交评论
  submitComment: function() {
    const commentText = this.data.commentText.trim();
    if (!commentText) {
      tt.showToast({
        title: this.data.language === 'zh' ? '请输入评论内容' : 'Please enter comment content',
        icon: 'none'
      });
      return;
    }

    // 安全过滤，防止XSS攻击
    const safeComment = this.sanitizeText(commentText);
    if (safeComment.length < 2) {
      tt.showToast({
        title: this.data.language === 'zh' ? '评论内容太短' : 'Comment too short',
        icon: 'none'
      });
      return;
    }

    // 创建新评论
    const newComment = {
      id: Date.now(),
      author: this.data.language === 'zh' ? '我' : 'Me',
      content: safeComment,
      time: TimeUtils.formatTime(new Date().toISOString(), this.data.language)
    };

    // 更新评论列表
    const commentList = [newComment, ...this.data.commentList];
    const newsComments = this.data.news.comments + 1;
    
    this.setData({
      commentList: commentList,
      commentText: '',
      showCommentModal: false,
      'news.comments': newsComments
    });

    // 显示提示
    tt.showToast({
      title: this.data.language === 'zh' ? '评论发布成功' : 'Comment posted successfully',
      icon: 'success'
    });
  },

  // 安全过滤文本
  sanitizeText: function(text) {
    return text
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      .trim()
      .substring(0, 500); // 限制评论长度
  }
});