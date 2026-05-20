App({
  globalData: {
    userId: null,
    apiBaseUrl: 'https://你的render域名.onrender.com/api', // 上线改这里
  },
  onLaunch() {
    let userId = wx.getStorageSync('userId');
    if (!userId) {
      userId = 'wx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);
      wx.setStorageSync('userId', userId);
    }
    this.globalData.userId = userId;
  },
  getUserId() { return this.globalData.userId; },
  getApiBaseUrl() { return this.globalData.apiBaseUrl; },
});