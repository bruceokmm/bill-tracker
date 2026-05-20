const { getBills, deleteBill } = require('../../utils/request');
Page({
  data: { bills: [], page: 1, loading: false, hasMore: true, selectedType: '', selectedCategory: '', typeOptions: ['全部','支出','收入'], categoryOptions: ['全部','餐饮','购物','交通','娱乐','医疗','教育','转账','其他'] },
  onLoad() { this.loadBills(); },
  async loadBills(reset = true) {
    if (this.data.loading || (!reset && !this.data.hasMore)) return;
    if (reset) this.setData({ page: 1, bills: [], hasMore: true });
    this.setData({ loading: true });
    try {
      const params = { page: this.data.page, limit: 20, type: this.data.selectedType === '支出' ? 'expense' : (this.data.selectedType === '收入' ? 'income' : ''), category: this.data.selectedCategory === '全部' ? '' : this.data.selectedCategory };
      const res = await getBills(params);
      const newBills = reset ? res : [...this.data.bills, ...res];
const formattedBills = newBills.map(item => ({
  ...item,
  amountDisplay: (item.amount / 100).toFixed(2),
  amountPrefix: item.type === 'expense' ? '-' : '+'
}));
this.setData({ bills: formattedBills, hasMore:res.length ===20,loading:false,page:this.data.page + 1 });
      this.setData({ bills: newBills, hasMore: res.length === 20, loading: false, page: this.data.page + 1 });
    } catch(e) { this.setData({ loading: false }); wx.showToast({ title: '加载失败', icon: 'none' }); }
  },
  onReachBottom() { this.loadBills(false); },
  onTypeChange(e) { this.setData({ selectedType: this.data.typeOptions[e.detail.value] === '全部' ? '' : this.data.typeOptions[e.detail.value] }, () => this.loadBills(true)); },
  onCategoryChange(e) { this.setData({ selectedCategory: this.data.categoryOptions[e.detail.value] }, () => this.loadBills(true)); },
  goToDetail(e) { wx.navigateTo({ url: `/pages/bill-detail/bill-detail?id=${e.currentTarget.dataset.id}` }); },
});