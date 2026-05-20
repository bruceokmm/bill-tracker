const { getSummary } = require('../../utils/request');

Page({
  data: {
    currentYear: 2026,
    currentMonth: 5,
    summary: {
      totalExpense: 0,
      totalIncome: 0,
      balance: 0,
      expenseCount: 0,
      incomeCount: 0,
    },
    expenseCategories: [],
  },

  onLoad() {
    const now = new Date();
    this.setData({
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth() + 1,
    });
    this.loadSummary();
  },

  onMonthChange(e) {
    // 支付宝 picker 返回 value 格式 "2026-05"
    const [year, month] = e.detail.value.split('-');
    this.setData({ currentYear: parseInt(year), currentMonth: parseInt(month) });
    this.loadSummary();
  },

  async loadSummary() {
    my.showLoading({ content: '加载中...' });
    try {
      const data = await getSummary(this.data.currentYear, this.data.currentMonth);
      this.setData({
        summary: data.summary,
        expenseCategories: data.categoryStats.filter(c => c._id.type === 'expense'),
      });
    } catch (err) {
      my.alert({ title: '错误', content: err });
    } finally {
      my.hideLoading();
    }
  },
});