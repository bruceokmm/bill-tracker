// app.js
App({
  globalData: {
    userInfo: null,
    userId: null,        // 实际项目应该用 openId 或用户唯一标识
    apiBaseUrl: 'https://bill-tracker-api.onrender.com/api',  // 上线地址
    // apiBaseUrl: 'http://127.0.0.1:3000/api',               // 本地调试用
  },

  onLaunch(options) {
    // 小程序启动时执行
    console.log('支付宝小程序启动', options);
    
    // 尝试获取本地存储的用户标识
    const userId = my.getStorageSync({ key: 'userId' }).data;
    if (userId) {
      this.globalData.userId = userId;
    } else {
      // 生成临时用户ID（正式环境应替换为支付宝授权后的 openId）
      const tempId = 'alipay_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);
      this.globalData.userId = tempId;
      my.setStorageSync({ key: 'userId', data: tempId });
    }
  },

  onShow(options) {
    // 小程序切换到前台时执行
    console.log('小程序显示', options);
  },

  onHide() {
    // 小程序切换到后台时执行
    console.log('小程序隐藏');
  },

  // 全局方法：获取当前用户ID
  getUserId() {
    return this.globalData.userId;
  },

  // 全局方法：获取API基础地址
  getApiBaseUrl() {
    return this.globalData.apiBaseUrl;
  },
});