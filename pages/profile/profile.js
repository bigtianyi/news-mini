// profile.js
Page({
  data: {
    userInfo: null,
    isLoggedIn: false,
    stats: {
      follow: 0,
      fans: 0,
      collect: 0
    },
    likesCount: 0,
    menuItems: [
      {
        id: 'collection',
        icon: '/images/icon_collection.png',
        title: '我的收藏',
        titleEn: 'My Collection'
      },
      {
        id: 'likes',
        icon: '/images/icon_like.png',
        title: '我的喜欢',
        titleEn: 'My Likes'
      },
      {
        id: 'comment',
        icon: '/images/icon_comment.png',
        title: '我的评论',
        titleEn: 'My Comments'
      },
      {
        id: 'notification',
        icon: '/images/icon_notification.png',
        title: '消息通知',
        titleEn: 'Notifications',
        badge: 0
      },
      {
        id: 'settings',
        icon: '/images/icon_settings.png',
        title: '设置',
        titleEn: 'Settings'
      }
    ],
    bottomItems: [
      {
        id: 'help',
        icon: '/images/icon_help.png',
        title: '帮助与反馈',
        titleEn: 'Help & Feedback'
      },
      {
        id: 'about',
        icon: '/images/icon_about.png',
        title: '关于我们',
        titleEn: 'About Us'
      }
    ],
    language: 'zh'
  },

  onLoad: function(options) {
    console.log('个人中心页加载');
    if (options && options.language) {
      this.setData({ language: options.language });
    }
    this.checkLoginStatus();
  },

  onShow: function() {
    this.checkLoginStatus();
    this.updateStats();
  },

  updateStats: function() {
    const collection = tt.getStorageSync('userCollection') || [];
    const likes = tt.getStorageSync('userLikes') || [];
    this.setData({
      'stats.collect': collection.length,
      likesCount: likes.length
    });
  },

  checkLoginStatus: function() {
    const userInfo = tt.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        userInfo: userInfo,
        isLoggedIn: true
      });
    } else {
      this.setData({
        isLoggedIn: false
      });
    }
  },

  login: function() {
    tt.navigateTo({
      url: '/pages/register/register?language=' + this.data.language
    });
  },

  logout: function() {
    const self = this;
    tt.showModal({
      title: this.data.language === 'zh' ? '提示' : 'Notice',
      content: this.data.language === 'zh' ? '确定要退出登录吗？' : 'Are you sure to logout?',
      success: (res) => {
        if (res.confirm) {
          tt.removeStorageSync('userInfo');
          self.setData({
            userInfo: null,
            isLoggedIn: false,
            stats: {
              follow: 0,
              fans: 0,
              collect: 0
            }
          });
          tt.showToast({
            title: self.data.language === 'zh' ? '已退出登录' : 'Logged out',
            icon: 'success',
            duration: 1500
          });
        }
      }
    });
  },

  onMenuItemTap: function(e) {
    const itemId = e.currentTarget.dataset.id;

    if (!this.data.isLoggedIn && itemId !== 'help' && itemId !== 'about') {
      tt.showToast({
        title: this.data.language === 'zh' ? '请先登录' : 'Please login first',
        icon: 'none',
        duration: 1500
      });
      this.login();
      return;
    }

    switch (itemId) {
      case 'collection':
        this.goToCollection();
        break;
      case 'likes':
        this.goToLikes();
        break;
      case 'comment':
        this.goToComments();
        break;
      case 'notification':
        this.goToNotifications();
        break;
      case 'settings':
        this.goToSettings();
        break;
      case 'help':
        this.showHelp();
        break;
      case 'about':
        this.showAbout();
        break;
    }
  },

  goToCollection: function() {
    tt.navigateTo({
      url: '/pages/collection/collection?language=' + this.data.language
    });
  },

  goToLikes: function() {
    tt.navigateTo({
      url: '/pages/likes/likes?language=' + this.data.language
    });
  },

  goToComments: function() {
    tt.showModal({
      title: this.data.language === 'zh' ? '我的评论' : 'My Comments',
      content: this.data.language === 'zh' ? '暂无评论内容' : 'No comments yet',
      showCancel: false
    });
  },

  goToNotifications: function() {
    tt.showModal({
      title: this.data.language === 'zh' ? '消息通知' : 'Notifications',
      content: this.data.language === 'zh' ? '暂无新消息' : 'No new messages',
      showCancel: false
    });
  },

  goToSettings: function() {
    tt.showModal({
      title: this.data.language === 'zh' ? '设置' : 'Settings',
      content: this.data.language === 'zh' ? '设置功能开发中...' : 'Settings under development...',
      showCancel: false
    });
  },

  showHelp: function() {
    tt.showModal({
      title: this.data.language === 'zh' ? '帮助与反馈' : 'Help & Feedback',
      content: this.data.language === 'zh'
        ? '如有问题，请联系客服或发送邮件至 support@newsapp.com'
        : 'If you have any questions, please contact support or email support@newsapp.com',
      showCancel: false
    });
  },

  showAbout: function() {
    tt.showModal({
      title: this.data.language === 'zh' ? '关于我们' : 'About Us',
      content: this.data.language === 'zh'
        ? '新闻 v1.0.0\n\n一款基于抖音小程序的新闻阅读应用\n支持多语言、多新闻源\n\n© 2026 News App'
        : 'News v1.0.0\n\nA news reading app based on Douyin mini-program\nMulti-language & multi-source support\n\n© 2026 News App',
      showCancel: false
    });
  }
});
