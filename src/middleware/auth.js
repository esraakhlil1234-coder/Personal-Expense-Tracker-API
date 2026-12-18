const jwt = require('jsonwebtoken');
const User = require('../models/user');

const auth = async (req, res, next) => {
  try {
    const authorization = req.header('Authorization') || '';
    const token = authorization.replace(/^Bearer\s+/i, '').trim();

    if (!token || token === authorization.trim()) {
      return res.status(401).send({ error: 'Please authenticate' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({
      _id: decoded._id,
      tokens: token
    });

    if (!user) {
      return res.status(401).send({ error: 'Please authenticate' });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).send({ error: 'Please authenticate' });
  }
};

module.exports = auth;
