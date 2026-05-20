const { getBills, createBill } = require('../../utils/request');

Page({
  data: {
    recentBills: [],
  },

  onShow() {
    this.loadRecentBills();
  },

  async loadRecentBills() {
    try {
      const bills = await getBills({ page: 1, limit: 5 });
      this.setData({ recentBills: bills || [] });
    } catch (err) {
      console.error('加载账单失败', err);
    }
  },

  // 支付宝扫码
  scanQRCode() {
    my.scan({
      type: 'qr',   // 扫码类型，支持 qr/bar
      success: (res) => {
        // res.code 是扫描结果
        const qrContent = res.code;
        this.processPayment(qrContent);
      },
      fail: () => {
        my.showToast({ content: '扫码取消', type: 'none' });
      },
    });
  },

  // 模拟支付处理（同微信逻辑，但改用 my.showModal）
  processPayment(qrContent) {
    my.confirm({
      title: '确认付款',
      content: '是否记录本次付款？',
      success: async (confirmRes) => {
        if (confirmRes.confirm) {
          // 支付宝的模态框不支持直接输入，改用 my.prompt
          my.prompt({
            title: '请输入金额',
            message: '单位：元',
            placeholder: '例如 29.90',
            success: async (promptRes) => {
              if (promptRes.ok && promptRes.inputValue) {
                const amountInFen = Math.round(parseFloat(promptRes.inputValue) * 100);
                await createBill({
                  amount: amountInFen,
                  type: 'expense',
                  category: '扫码支付',
                  merchant: '商户-' + Date.now(),
                  paymentMethod: 'alipay',
                });
                my.showToast({ content: '记账成功' });
                this.loadRecentBills();
              }
            },
          });
        }
      },
    });
  },

  addManually() {
    my.navigateTo({ url: '/pages/add-bill/add-bill' });
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    my.navigateTo({ url: `/pages/bill-detail/bill-detail?id=${id}` });
  },
});