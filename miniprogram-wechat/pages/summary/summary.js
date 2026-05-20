const { getSummary } = require('../../utils/request');

Page({
  data: {
    currentYear: 2026,
    currentMonth: 5,
    summary: {
      totalExpense: '0.00',
      totalIncome: '0.00',
      balance: '0.00',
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
    const [year, month] = e.detail.value.split('-');
    this.setData({
      currentYear: parseInt(year),
      currentMonth: parseInt(month),
    });
    this.loadSummary();
  },

  async loadSummary() {
    wx.showLoading({ title: '加载中' });
    try {
      const data = await getSummary(this.data.currentYear, this.data.currentMonth);
      // 格式化金额：分转元，保留两位小数
      const totalExpense = (data.summary.totalExpense / 100).toFixed(2);
      const totalIncome = (data.summary.totalIncome / 100).toFixed(2);
      const balance = (data.summary.balance / 100).toFixed(2);
      const expenseCategories = data.categoryStats
        .filter(c => c._id.type === 'expense')
        .map(c => ({
          ...c,
          totalAmountFormatted: (c.totalAmount / 100).toFixed(2),
        }));

      this.setData({
        summary: {
          totalExpense,
          totalIncome,
          balance,
          expenseCount: data.summary.expenseCount,
          incomeCount: data.summary.incomeCount,
        },
        expenseCategories,
      });
    } catch (e) {
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },
});