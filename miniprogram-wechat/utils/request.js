const app = getApp();
const BASE_URL = app.globalData.apiBaseUrl;

const request = (url, method, data) => {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'x-user-id': wx.getStorageSync('userId') || 'demo_user_001',
      },
      success: (res) => {
        if (res.data.code === 0) resolve(res.data.data);
        else reject(res.data.msg || '请求失败');
      },
      fail: (err) => {
        wx.showToast({ title: '网络错误', icon: 'none' });
        reject(err);
      },
    });
  });
};

module.exports = {
  getBills: (params) => request('/bills', 'GET', params),
  createBill: (data) => request('/bills', 'POST', data),
  updateBill: (id, data) => request(`/bills/${id}`, 'PUT', data),
  deleteBill: (id) => request(`/bills/${id}`, 'DELETE'),
  getBillById: (id) => request(`/bills/${id}`, 'GET'),
  getSummary: (year, month) => request(`/bills/summary/overview?year=${year}&month=${month}`, 'GET'),
};