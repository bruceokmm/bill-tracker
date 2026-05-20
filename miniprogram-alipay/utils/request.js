const app = getApp();
const BASE_URL = app.globalData.apiBaseUrl;

const request = (url, method, data) => {
  return new Promise((resolve, reject) => {
    my.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': my.getStorageSync({ key: 'userId' }).data || 'demo_user_001',
      },
      success: (res) => {
        if (res.data && res.data.code === 0) {
          resolve(res.data.data);
        } else {
          // 唔可以用 ?. ，要改传统写法
          const errMsg = res.data && res.data.msg ? res.data.msg : '请求失败';
          reject(errMsg);
        }
      },
      fail: (err) => {
        my.showToast({ content: '网络错误', type: 'none' });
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