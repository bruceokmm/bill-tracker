const { getBills, createBill } = require('../../utils/request');
Page({
  data: { recentBills: [] },
  onShow() { this.loadRecentBills(); },
  async loadRecentBills() {
    try { 
      const bills = await getBills({ page: 1, limit: 5 });
      const formatted = bills.map(item => ({
        ...item,
        amountDisplay: (item.amount / 100).toFixed(2),
        amountPrefix: item.type === 'expense' ? '-' : '+'
      }));
      this.setData({ recentBills: formatted || [] }); 
    } catch(e) { console.error(e); }
  },
  scanQRCode() {
    wx.scanCode({ onlyFromCamera: true, success: (res) => { this.processPayment(res.result); }, fail: () => { wx.showToast({ title: '扫码取消', icon: 'none' }); } });
  },
  processPayment(qrContent) {
    wx.showModal({
      title: '确认付款', content: '是否记录本次付款？', success: async (modalRes) => {
        if (modalRes.confirm) {
          wx.showModal({ title: '请输入金额', editable: true, placeholderText: '例如: 29.90', success: async (amountRes) => {
            if (amountRes.confirm && amountRes.content) {
              const amountInFen = Math.round(parseFloat(amountRes.content) * 100);
              await createBill({ amount: amountInFen, type: 'expense', category: '扫码支付', merchant: '商户-' + Date.now(), paymentMethod: 'wechat' });
              wx.showToast({ title: '记账成功' }); this.loadRecentBills();
            }
          } });
        }
      },
    });
  },
  addManually() { wx.navigateTo({ url: '/pages/add-bill/add-bill' }); },
  goToDetail(e) { wx.navigateTo({ url: `/pages/bill-detail/bill-detail?id=${e.currentTarget.dataset.id}` }); },
});