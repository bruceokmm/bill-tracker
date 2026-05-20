// pages/bill-detail/bill-detail.js
const { getBillById, deleteBill } = require('../../utils/request');

Page({
  data: {
    billId: null,
    bill: null,
    loading: true,
    // 用于显示的格式化金额（元）
    amountYuan: '0.00',
    // 类型文本
    typeText: '',
    // 日期格式化
    formattedDate: '',
  },

  onLoad(query) {
    if (query && query.id) {
      this.setData({ billId: query.id });
      this.loadBillDetail();
    } else {
      my.showToast({ content: '参数错误', type: 'none' });
      setTimeout(() => {
        my.navigateBack();
      }, 1500);
    }
  },

  async loadBillDetail() {
    this.setData({ loading: true });
    try {
      const bill = await getBillById(this.data.billId);
      // 金额由分转元，保留两位小数
      const amountYuan = (bill.amount / 100).toFixed(2);
      const typeText = bill.type === 'expense' ? '支出' : '收入';
      const formattedDate = this.formatDateTime(new Date(bill.transactionDate));
      this.setData({
        bill,
        amountYuan,
        typeText,
        formattedDate,
        loading: false,
      });
    } catch (err) {
      console.error('加载详情失败', err);
      my.showToast({ content: '加载失败', type: 'none' });
      this.setData({ loading: false });
      setTimeout(() => {
        my.navigateBack();
      }, 1500);
    }
  },

  formatDateTime(date) {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    const h = date.getHours().toString().padStart(2, '0');
    const min = date.getMinutes().toString().padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}`;
  },

  // 跳转到编辑页面
  goToEdit() {
    my.navigateTo({
      url: `/pages/add-bill/add-bill?id=${this.data.billId}`,
    });
  },

  // 删除账单
  async handleDelete() {
    my.confirm({
      title: '确认删除',
      content: '删除后无法恢复，确定删除吗？',
      success: async (res) => {
        if (res.confirm) {
          my.showLoading({ content: '删除中...' });
          try {
            await deleteBill(this.data.billId);
            my.hideLoading();
            my.showToast({ content: '删除成功' });
            // 延迟后返回上一页（通常会刷新列表）
            setTimeout(() => {
              my.navigateBack();
            }, 1500);
          } catch (err) {
            my.hideLoading();
            my.showToast({ content: '删除失败', type: 'none' });
          }
        }
      },
    });
  },
});