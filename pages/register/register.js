// register.js - 注册登录页面
Page({
  data: {
    isLogin: true, // true=登录, false=注册
    account: '',
    password: '',
    confirmPassword: '',
    language: 'zh',
    error: '',
    showError: false
  },

  onLoad: function(options) {
    if (options && options.language) {
      this.setData({ language: options.language });
    }
  },

  onAccountInput: function(e) {
    this.setData({ account: e.detail.value, error: '', showError: false });
  },

  onPasswordInput: function(e) {
    this.setData({ password: e.detail.value, error: '', showError: false });
  },

  onConfirmPasswordInput: function(e) {
    this.setData({ confirmPassword: e.detail.value, error: '', showError: false });
  },

  toggleMode: function() {
    this.setData({
      isLogin: !this.data.isLogin,
      account: '',
      password: '',
      confirmPassword: '',
      error: '',
      showError: false
    });
  },

  validateAccount: function(account) {
    const regex = /^[a-zA-Z0-9]{5,20}$/;
    return regex.test(account);
  },

  submit: function() {
    const { isLogin, account, password, confirmPassword, language } = this.data;

    // 验证账号格式
    if (!account) {
      this.setData({
        error: language === 'zh' ? '请输入账号' : 'Please enter account',
        showError: true
      });
      return;
    }

    if (!this.validateAccount(account)) {
      this.setData({
        error: language === 'zh'
          ? '账号格式错误：仅支持字母和数字，长度5-20位'
          : 'Invalid account: only letters and numbers, 5-20 characters',
        showError: true
      });
      return;
    }

    // 验证密码
    if (!password) {
      this.setData({
        error: language === 'zh' ? '请输入密码' : 'Please enter password',
        showError: true
      });
      return;
    }

    if (password.length < 6) {
      this.setData({
        error: language === 'zh' ? '密码至少6位' : 'Password must be at least 6 characters',
        showError: true
      });
      return;
    }

    if (!isLogin) {
      // 注册模式：验证确认密码
      if (password !== confirmPassword) {
        this.setData({
          error: language === 'zh' ? '两次密码输入不一致' : 'Passwords do not match',
          showError: true
        });
        return;
      }
    }

    // 处理登录/注册逻辑
    if (isLogin) {
      this.doLogin(account, password);
    } else {
      this.doRegister(account, password);
    }
  },

  doLogin: function(account, password) {
    const { language } = this.data;

    // 从本地存储获取已注册用户
    const users = tt.getStorageSync('registeredUsers') || {};

    if (!users[account]) {
      this.setData({
        error: language === 'zh' ? '账号不存在' : 'Account not found',
        showError: true
      });
      return;
    }

    if (users[account].password !== password) {
      this.setData({
        error: language === 'zh' ? '密码错误' : 'Incorrect password',
        showError: true
      });
      return;
    }

    // 登录成功
    const userInfo = {
      account: account,
      nickname: account,
      nicknameEn: account,
      avatar: '/images/icon_avatar.png',
      userId: 'user_' + account
    };

    tt.setStorageSync('userInfo', userInfo);

    tt.showToast({
      title: language === 'zh' ? '登录成功' : 'Login successful',
      icon: 'success',
      duration: 1500
    });

    // 返回上一页
    setTimeout(() => {
      tt.navigateBack();
    }, 1500);
  },

  doRegister: function(account, password) {
    const { language } = this.data;

    // 从本地存储获取已注册用户
    const users = tt.getStorageSync('registeredUsers') || {};

    // 检查账号是否已存在
    if (users[account]) {
      this.setData({
        error: language === 'zh' ? '账号已存在' : 'Account already exists',
        showError: true
      });
      return;
    }

    // 保存新用户
    users[account] = {
      password: password,
      createdAt: new Date().toISOString()
    };

    tt.setStorageSync('registeredUsers', users);

    // 自动登录
    const userInfo = {
      account: account,
      nickname: account,
      nicknameEn: account,
      avatar: '/images/icon_avatar.png',
      userId: 'user_' + account
    };

    tt.setStorageSync('userInfo', userInfo);

    tt.showToast({
      title: language === 'zh' ? '注册成功' : 'Registration successful',
      icon: 'success',
      duration: 1500
    });

    // 返回上一页
    setTimeout(() => {
      tt.navigateBack();
    }, 1500);
  }
});
