const mongoose = require("mongoose");

/**
 * Registered users (future auth). Password must be stored hashed (e.g. bcrypt).
 */
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 320,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    displayName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    /** SHA-256 hex of reset token; unset when not in a reset flow */
    passwordResetTokenHash: {
      type: String,
      select: false,
      default: null,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
