// pages/add-bill/add-bill.js
const { createBill, updateBill, getBills } = require('../../utils/request');

Page({
  data: {
    isEdit: false,           // 是否为编辑模式
    billId: null,
    formData: {
      amount: '',
      type: 'expense',       // expense / income
      category: '餐饮',
      merchant: '',
      note: '',
      transactionDate: '',
    },
    typeOptions: ['支出', '收入'],
    categoryOptions: ['餐饮', '购物', '交通', '娱乐', '医疗', '教育', '转账', '其他'],
    dateValue: '',
  },

  onLoad(query) {
    // 如果传入了 id，则为编辑模式
    if (query && query.id) {
      this.setData({ isEdit: true, billId: query.id });
      this.loadBillDetail(query.id);
    } else {
      // 初始化日期为今天
      const today = this.formatDate(new Date());
      this.setData({
        'formData.transactionDate': today,
        dateValue: today,
      });
    }
  },

  async loadBillDetail(id) {
    try {
      // 需要先在 request.js 中导出 getBillById 方法，或者直接用 getBills 获取单条
      // 简单起见，我们在 request.js 补充一个 getBillById 方法
      const bill = await getBillById(id);
      this.setData({
        formData: {
          amount: (bill.amount / 100).toString(),
          type: bill.type,
          category: bill.category,
          merchant: bill.merchant,
          note: bill.note,
          transactionDate: this.formatDate(new Date(bill.transactionDate)),
        },
        dateValue: this.formatDate(new Date(bill.transactionDate)),
      });
    } catch (err) {
      my.showToast({ content: '加载失败', type: 'none' });
      console.error(err);
    }
  },

  formatDate(date) {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  onTypeChange(e) {
    const idx = e.detail.value;
    const typeValue = idx === 0 ? 'expense' : 'income';
    this.setData({ 'formData.type': typeValue });
  },

  onCategoryChange(e) {
    const idx = e.detail.value;
    const category = this.data.categoryOptions[idx];
    this.setData({ 'formData.category': category });
  },

  onDateChange(e) {
    const date = e.detail.value;
    this.setData({
      'formData.transactionDate': date,
      dateValue: date,
    });
  },

  onAmountInput(e) {
    this.setData({ 'formData.amount': e.detail.value });
  },

  onMerchantInput(e) {
    this.setData({ 'formData.merchant': e.detail.value });
  },

  onNoteInput(e) {
    this.setData({ 'formData.note': e.detail.value });
  },

  async handleSubmit() {
    const { amount, type, category, merchant, note, transactionDate } = this.data.formData;
    if (!amount || parseFloat(amount) <= 0) {
      my.showToast({ content: '请输入有效金额', type: 'none' });
      return;
    }
    const amountInFen = Math.round(parseFloat(amount) * 100);
    const payload = {
      amount: amountInFen,
      type,
      category,
      merchant: merchant || '',
      note: note || '',
      transactionDate: transactionDate + 'T00:00:00.000Z',
    };

    my.showLoading({ content: '保存中...' });
    try {
      if (this.data.isEdit) {
        await updateBill(this.data.billId, payload);
        my.showToast({ content: '修改成功' });
      } else {
        await createBill(payload);
        my.showToast({ content: '添加成功' });
      }
      setTimeout(() => {
        my.navigateBack();
      }, 1500);
    } catch (err) {
      my.hideLoading();
      my.showToast({ content: err || '操作失败', type: 'none' });
    }
  },
});