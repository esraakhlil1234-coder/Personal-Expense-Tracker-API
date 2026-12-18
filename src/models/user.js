const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    validate(value) {
      if (!validator.isEmail(value)) {
        throw new Error('Email is invalid');
      }
    }
  },
  password: {
    type: String,
    required: true,
    trim: true,
    minlength: 8,
    validate(value) {
      // At least one uppercase, lowercase, number and special character.
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/.test(value)) {
        throw new Error(
          'Password must contain uppercase, lowercase, number, and special character (!@#$%^&*)'
        );
      }
    }
  },
  age: {
    type: Number,
    default: 18,
    validate(value) {
      if (value <= 0) throw new Error('Age must be greater than 0');
    }
  },
  monthlyBudget: {
    type: Number,
    default: 0,
    validate(value) {
      if (value < 0) throw new Error('Monthly budget cannot be negative');
    }
  },
  tokens: [{
    type: String,
    required: true
  }]
});

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 8);
  }
});

userSchema.statics.findByCredentials = async function (email, password) {
  const user = await this.findOne({ email: email.toLowerCase().trim() });
  if (!user) throw new Error('Unable to login');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error('Unable to login');

  return user;
};

userSchema.methods.generateToken = async function () {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is missing');

  const token = jwt.sign(
    { _id: this._id.toString() },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  this.tokens = this.tokens.concat(token);
  await this.save();
  return token;
};

userSchema.methods.toJSON = function () {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.tokens;
  return userObject;
};

module.exports = mongoose.model('User', userSchema);
