const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');

/**
 * 工具函数：获取当前用户ID（简化版本，支持多人使用）
 * 正式环境建议使用 JWT 或小程序 openId 鉴权
 */
const getUserId = (req) => {
  // 优先从请求头获取 userId
  const userId = req.headers['x-user-id'];
  if (userId) return userId;
  // 默认用户（演示用，建议改为实际登录后的 openId）
  return 'demo_user_001';
};

// ========== 创建账单 (CREATE) ==========
router.post('/', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { amount, type, category, merchant, note, transactionDate, paymentMethod, orderId } = req.body;

    // 验证必填字段
    if (!amount || !type) {
      return res.status(400).json({ code: 1, msg: '金额和类型不能为空' });
    }

    const bill = new Bill({
      userId,
      amount,
      type,
      category: category || '未分类',
      merchant: merchant || '',
      note: note || '',
      transactionDate: transactionDate || new Date(),
      paymentMethod: paymentMethod || 'manual',
      orderId: orderId || '',
    });

    await bill.save();
    res.status(201).json({ code: 0, msg: '创建成功', data: bill });
  } catch (error) {
    console.error('创建账单失败:', error);
    res.status(500).json({ code: 1, msg: '服务器错误', error: error.message });
  }
});

// ========== 查询账单列表 (READ) ==========
// 支持分页、筛选
router.get('/', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { page = 1, limit = 20, type, startDate, endDate, category } = req.query;

    const query = { userId };
    
    if (type) query.type = type;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.transactionDate = {};
      if (startDate) query.transactionDate.$gte = new Date(startDate);
      if (endDate) query.transactionDate.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [bills, total] = await Promise.all([
      Bill.find(query)
        .sort({ transactionDate: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Bill.countDocuments(query),
    ]);

    res.json({
      code: 0,
      data: bills,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('查询账单失败:', error);
    res.status(500).json({ code: 1, msg: '服务器错误' });
  }
});

// ========== 获取单条账单详情 ==========
router.get('/:id', async (req, res) => {
  try {
    const userId = getUserId(req);
    const bill = await Bill.findOne({ _id: req.params.id, userId });
    
    if (!bill) {
      return res.status(404).json({ code: 1, msg: '账单不存在' });
    }
    res.json({ code: 0, data: bill });
  } catch (error) {
    res.status(500).json({ code: 1, msg: '服务器错误' });
  }
});

// ========== 更新账单 (UPDATE) ==========
router.put('/:id', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { amount, type, category, merchant, note, transactionDate } = req.body;
    
    const bill = await Bill.findOne({ _id: req.params.id, userId });
    if (!bill) {
      return res.status(404).json({ code: 1, msg: '账单不存在' });
    }

    if (amount !== undefined) bill.amount = amount;
    if (type !== undefined) bill.type = type;
    if (category !== undefined) bill.category = category;
    if (merchant !== undefined) bill.merchant = merchant;
    if (note !== undefined) bill.note = note;
    if (transactionDate !== undefined) bill.transactionDate = new Date(transactionDate);
    
    await bill.save();
    res.json({ code: 0, msg: '更新成功', data: bill });
  } catch (error) {
    res.status(500).json({ code: 1, msg: '服务器错误' });
  }
});

// ========== 删除账单 (DELETE) ==========
router.delete('/:id', async (req, res) => {
  try {
    const userId = getUserId(req);
    const result = await Bill.deleteOne({ _id: req.params.id, userId });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ code: 1, msg: '账单不存在' });
    }
    res.json({ code: 0, msg: '删除成功' });
  } catch (error) {
    res.status(500).json({ code: 1, msg: '服务器错误' });
  }
});

// ========== 汇总统计 (SUMMARY) ==========
router.get('/summary/overview', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { year, month } = req.query;
    
    // 构建日期范围
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);
    
    // 聚合查询
    const result = await Bill.aggregate([
      { $match: { userId, transactionDate: { $gte: startDate, $lte: endDate } } },
      { $group: {
        _id: '$type',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
      } },
    ]);
    
    // 按类别分组统计
    const categoryStats = await Bill.aggregate([
      { $match: { userId, transactionDate: { $gte: startDate, $lte: endDate } } },
      { $group: {
        _id: { type: '$type', category: '$category' },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
      } },
    ]);
    
    let totalExpense = 0;
    let totalIncome = 0;
    let expenseCount = 0;
    let incomeCount = 0;
    
    result.forEach(item => {
      if (item._id === 'expense') {
        totalExpense = item.totalAmount;
        expenseCount = item.count;
      } else if (item._id === 'income') {
        totalIncome = item.totalAmount;
        incomeCount = item.count;
      }
    });
    
    res.json({
      code: 0,
      data: {
        period: { year, month },
        summary: {
          totalExpense,
          totalIncome,
          balance: totalIncome - totalExpense,
          expenseCount,
          incomeCount,
        },
        categoryStats,
      },
    });
  } catch (error) {
    console.error('汇总失败:', error);
    res.status(500).json({ code: 1, msg: '服务器错误' });
  }
});

// ========== 微信扫码支付回调接口 ==========
router.post('/webhook/wechat', async (req, res) => {
  // 微信支付成功后的异步回调
  // 接收微信服务器发来的支付结果，自动生成账单
  try {
    const { out_trade_no, transaction_id, total_fee, buyer_user_id, success_time } = req.body;
    
    const bill = new Bill({
      userId: buyer_user_id || 'system',
      amount: total_fee,  // 单位：分
      type: 'expense',
      category: '扫码支付',
      merchant: '微信支付',
      note: `订单号：${out_trade_no}`,
      transactionDate: new Date(success_time),
      paymentMethod: 'wechat',
      orderId: transaction_id,
    });
    
    await bill.save();
    // 必须返回 success，否则微信会重复回调
    res.status(200).send('success');
  } catch (error) {
    console.error('处理微信回调失败:', error);
    res.status(500).send('failure');
  }
});

// ========== 支付宝扫码支付回调接口 ==========
router.post('/webhook/alipay', async (req, res) => {
  try {
    const { out_trade_no, trade_no, total_amount, buyer_id, gmt_payment } = req.body;
    
    const bill = new Bill({
      userId: buyer_id || 'system',
      amount: Math.round(parseFloat(total_amount) * 100),  // 转分为单位
      type: 'expense',
      category: '扫码支付',
      merchant: '支付宝',
      note: `订单号：${out_trade_no}`,
      transactionDate: new Date(gmt_payment),
      paymentMethod: 'alipay',
      orderId: trade_no,
    });
    
    await bill.save();
    res.status(200).send('success');
  } catch (error) {
    console.error('处理支付宝回调失败:', error);
    res.status(500).send('failure');
  }
});

module.exports = router;