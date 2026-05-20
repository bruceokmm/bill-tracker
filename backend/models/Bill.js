const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  // 用户标识（支持多人使用）
  userId: {
    type: String,
    required: true,
    index: true,
  },
  // 交易金额（单位：分，避免浮点数精度问题）
  amount: {
    type: Number,
    required: true,
  },
  // 交易类型：'expense' 支出 / 'income' 收入
  type: {
    type: String,
    enum: ['expense', 'income'],
    required: true,
  },
  // 交易类别（如：餐饮、购物、交通）
  category: {
    type: String,
    required: true,
    default: '未分类',
  },
  // 商家名称或交易对方
  merchant: {
    type: String,
    default: '',
  },
  // 备注说明
  note: {
    type: String,
    default: '',
  },
  // 交易时间（用户实际消费时间）
  transactionDate: {
    type: Date,
    required: true,
    default: Date.now,
  },
  // 支付方式：wechat / alipay
  paymentMethod: {
    type: String,
    enum: ['wechat', 'alipay', 'manual'],
    default: 'manual',
  },
  // 微信/支付宝返回的订单号（用于追溯）
  orderId: {
    type: String,
    default: '',
  },
  // 创建时间和更新时间
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// 自动更新 updatedAt
billSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// 创建索引以提升查询性能
billSchema.index({ userId: 1, transactionDate: -1 });
billSchema.index({ userId: 1, category: 1 });

module.exports = mongoose.model('Bill', billSchema);