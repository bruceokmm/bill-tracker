const { getBillById, deleteBill } = require('../../utils/request');
Page({
  data: { billId: null, bill: null, amountYuan: '0.00', typeText: '', formattedDate: '' },
  onLoad(query) { if (query.id) this.setData({ billId: query.id }, () => this.loadBillDetail()); else wx.navigateBack(); },
  async loadBillDetail() {
    try {
      const bill = await getBillById(this.data.billId);
      const amountYuan = (bill.amount / 100).toFixed(2);
      const typeText = bill.type === 'expense' ? '支出' : '收入';
      const date = new Date(bill.transactionDate);
      const formattedDate = `${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2,'0')}-${date.getDate().toString().padStart(2,'0')} ${date.getHours().toString().padStart(2,'0')}:${date.getMinutes().toString().padStart(2,'0')}`;
      this.setData({ bill, amountYuan, typeText, formattedDate });
    } catch(e) { wx.showToast({ title: '加载失败', icon: 'none' }); setTimeout(() => wx.navigateBack(), 1500); }
  },
  goToEdit() { wx.navigateTo({ url: `/pages/add-bill/add-bill?id=${this.data.billId}` }); },
  handleDelete() {
    wx.showModal({
      title: '确认删除', content: '删除后无法恢复', success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中' });
          await deleteBill(this.data.billId);
          wx.hideLoading();
          wx.showToast({ title: '删除成功' });
          setTimeout(() => wx.navigateBack(), 1500);
        }
      },
    });
  },
});