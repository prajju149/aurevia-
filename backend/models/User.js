const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true,
      unique: true
    },

    password: {
      type: String,
      required: true,
      minlength: 6 // hashed in auth routes
    },

    role: {
      type: String,
      enum: ['student', 'admin', 'institution'],
      default: 'student'
    },

    institution: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
