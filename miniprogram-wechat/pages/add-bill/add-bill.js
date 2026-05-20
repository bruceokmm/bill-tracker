const { createBill, updateBill, getBillById } = require('../../utils/request');
Page({
  data: { isEdit: false, billId: null, formData: { amount: '', type: 'expense', category: '餐饮', merchant: '', note: '', transactionDate: '' }, typeOptions: ['支出','收入'], categoryOptions: ['餐饮','购物','交通','娱乐','医疗','教育','转账','其他'], dateValue: '' },
  onLoad(query) {
    if (query && query.id) { this.setData({ isEdit: true, billId: query.id }); this.loadBillDetail(); }
    else { const today = this.formatDate(new Date()); this.setData({ 'formData.transactionDate': today, dateValue: today }); }
  },
  formatDate(date) { return `${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2,'0')}-${date.getDate().toString().padStart(2,'0')}`; },
  async loadBillDetail() {
    try {
      const bill = await getBillById(this.data.billId);
      this.setData({ formData: { amount: (bill.amount/100).toString(), type: bill.type, category: bill.category, merchant: bill.merchant, note: bill.note, transactionDate: this.formatDate(new Date(bill.transactionDate)) }, dateValue: this.formatDate(new Date(bill.transactionDate)) });
    } catch(e) { wx.showToast({ title: '加载失败', icon: 'none' }); }
  },
  onTypeChange(e) { this.setData({ 'formData.type': e.detail.value === 0 ? 'expense' : 'income' }); },
  onCategoryChange(e) { this.setData({ 'formData.category': this.data.categoryOptions[e.detail.value] }); },
  onDateChange(e) { this.setData({ 'formData.transactionDate': e.detail.value, dateValue: e.detail.value }); },
  onAmountInput(e) { this.setData({ 'formData.amount': e.detail.value }); },
  onMerchantInput(e) { this.setData({ 'formData.merchant': e.detail.value }); },
  onNoteInput(e) { this.setData({ 'formData.note': e.detail.value }); },
  async handleSubmit() {
    const { amount, type, category, merchant, note, transactionDate } = this.data.formData;
    if (!amount || parseFloat(amount) <= 0) return wx.showToast({ title: '请输入有效金额', icon: 'none' });
    const amountInFen = Math.round(parseFloat(amount) * 100);
    const payload = { amount: amountInFen, type, category, merchant: merchant || '', note: note || '', transactionDate: transactionDate + 'T00:00:00.000Z' };
    wx.showLoading({ title: '保存中' });
    try {
      if (this.data.isEdit) await updateBill(this.data.billId, payload);
      else await createBill(payload);
      wx.hideLoading();
      wx.showToast({ title: this.data.isEdit ? '修改成功' : '添加成功' });
      setTimeout(() => wx.navigateBack(), 1500);
    } catch(e) { wx.hideLoading(); wx.showToast({ title: '操作失败', icon: 'none' }); }
  },
});