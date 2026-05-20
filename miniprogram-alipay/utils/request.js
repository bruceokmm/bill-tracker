const BASE_URL = 'https://你的后端域名.onrender.com/api';
const getBillById = (id) => request(`/bills/${id}`, 'GET');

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
        // 支付宝返回的数据在 res.data 里
        if (res.data && res.data.code === 0) {
          resolve(res.data.data);
        } else {
          reject(res.data?.msg || '请求失败');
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
  getSummary: (year, month) => request(`/bills/summary/overview?year=${year}&month=${month}`, 'GET'),
  getBillById,
};