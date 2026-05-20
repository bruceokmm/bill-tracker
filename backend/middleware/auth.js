module.exports = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    // 允许匿名用户，但分配默认ID
    req.userId = 'demo_user_001';
  } else {
    req.userId = userId;
  }
  next();
};