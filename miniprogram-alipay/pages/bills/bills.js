const { getBills, deleteBill } = require('../../utils/request');

Page({
  data: {
    bills: [],
    page: 1,
    loading: false,
    hasMore: true,
    typeOptions: ['全部', '支出', '收入'],
    selectedType: '',
    categoryOptions: ['全部', '餐饮', '购物', '交通', '娱乐', '其他'],
    selectedCategory: '',
  },

  onLoad() {
    this.loadBills();
  },

  async loadBills(reset = true) {
    if (this.data.loading) return;
    if (reset) {
      this.setData({ page: 1, bills: [], hasMore: true });
    }
    if (!this.data.hasMore) return;

    this.setData({ loading: true });
    try {
      const params = {
        page: this.data.page,
        limit: 20,
        type: this.data.selectedType === '支出' ? 'expense' : (this.data.selectedType === '收入' ? 'income' : ''),
        category: this.data.selectedCategory === '全部' ? '' : this.data.selectedCategory,
      };
      const res = await getBills(params);
      const newBills = reset ? res : [...this.data.bills, ...res];
      this.setData({
        bills: newBills,
        hasMore: res.length === 20,
        loading: false,
        page: this.data.page + 1,
      });
    } catch (err) {
      my.showToast({ content: '加载失败', type: 'none' });
      this.setData({ loading: false });
    }
  },

  onReachBottom() {
    this.loadBills(false);
  },

  onTypeChange(e) {
    const idx = e.detail.value;
    const type = this.data.typeOptions[idx];
    this.setData({ selectedType: type === '全部' ? '' : type });
    this.loadBills(true);
  },

  onCategoryChange(e) {
    const idx = e.detail.value;
    const category = this.data.categoryOptions[idx];
    this.setData({ selectedCategory: category });
    this.loadBills(true);
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    my.navigateTo({ url: `/pages/bill-detail/bill-detail?id=${id}` });
  },

  // 左滑删除可使用 touch 事件或使用支付宝提供的 swipe-action 组件，此处简化
  async onDelete(e) {
    const id = e.currentTarget.dataset.id;
    my.confirm({
      title: '确认删除',
      content: '删除后无法恢复',
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteBill(id);
            my.showToast({ content: '删除成功' });
            this.loadBills(true);
          } catch (err) {
            my.showToast({ content: '删除失败', type: 'none' });
          }
        }
      },
    });
  },
});