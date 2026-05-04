const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { getConnectionState } = require("../config/database");
const { signAccessToken } = require("../utils/authTokens");
const { sendPasswordResetEmail } = require("../services/mail.service");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 12;
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

function hashResetToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken, "utf8").digest("hex");
}

/** Same response whether or not user exists — avoids email enumeration */
const FORGOT_PASSWORD_ACK = {
  message: "If an account exists for that email, reset instructions were sent.",
};

function dbReady(res) {
  if (process.env.SKIP_DB === "true" || getConnectionState() !== "connected") {
    res.status(503).json({ error: "Database is not available" });
    return false;
  }
  return true;
}

function jwtSecretOk() {
  const secret = process.env.JWT_SECRET?.trim();
  return Boolean(secret);
}

async function register(req, res) {
  if (!dbReady(res)) return;
  if (!jwtSecretOk()) {
    res.status(500).json({ error: "Server misconfiguration: JWT_SECRET is required" });
    return;
  }

  const { email: rawEmail, password, displayName = "" } = req.body || {};
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const name =
    typeof displayName === "string" ? displayName.trim().slice(0, 120) : "";

  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Valid email is required" });
  }
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  try {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({
      email,
      passwordHash,
      displayName: name,
    });

    const token = signAccessToken(user._id.toString(), user.email);
    return res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }
    console.error("[auth] register:", err.message);
    return res.status(500).json({ error: "Registration failed" });
  }
}

async function login(req, res) {
  if (!dbReady(res)) return;
  if (!jwtSecretOk()) {
    res.status(500).json({ error: "Server misconfiguration: JWT_SECRET is required" });
    return;
  }

  const { email: rawEmail, password } = req.body || {};
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signAccessToken(user._id.toString(), user.email);
    return res.json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("[auth] login:", err.message);
    return res.status(500).json({ error: "Login failed" });
  }
}

async function me(req, res) {
  if (!dbReady(res)) return;

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: "User no longer exists" });
    }
    return res.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("[auth] me:", err.message);
    return res.status(500).json({ error: "Failed to load profile" });
  }
}

async function updateMe(req, res) {
  if (!dbReady(res)) return;

  const { displayName, currentPassword, newPassword } = req.body || {};
  const wantsName = displayName !== undefined;
  const wantsPw = newPassword !== undefined;

  if (!wantsName && !wantsPw) {
    return res.status(400).json({ error: "Nothing to update" });
  }

  try {
    let user;
    if (wantsPw) {
      user = await User.findById(req.user.id).select("+passwordHash");
    } else {
      user = await User.findById(req.user.id);
    }

    if (!user) {
      return res.status(401).json({ error: "User no longer exists" });
    }

    if (wantsName) {
      const name =
        typeof displayName === "string" ? displayName.trim().slice(0, 120) : "";
      user.displayName = name;
    }

    if (wantsPw) {
      if (typeof newPassword !== "string" || newPassword.length < 8) {
        return res.status(400).json({ error: "New password must be at least 8 characters" });
      }
      if (typeof currentPassword !== "string" || !currentPassword) {
        return res.status(400).json({ error: "Current password is required to set a new password" });
      }
      const match = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!match) {
        return res.status(401).json({ error: "Current password is incorrect" });
      }
      user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    }

    await user.save();

    const fresh = await User.findById(user._id);
    return res.json({
      user: {
        id: fresh._id.toString(),
        email: fresh.email,
        displayName: fresh.displayName,
        role: fresh.role,
      },
    });
  } catch (err) {
    console.error("[auth] updateMe:", err.message);
    return res.status(500).json({ error: "Failed to update profile" });
  }
}

async function forgotPassword(req, res) {
  if (!dbReady(res)) return;

  const { email: raw } = req.body || {};
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";

  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Enter a valid email address" });
  }

  try {
    const user = await User.findOne({ email });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      user.passwordResetTokenHash = hashResetToken(rawToken);
      user.passwordResetExpires = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
      await user.save({ validateModifiedOnly: true });

      const frontendBase =
        process.env.FRONTEND_URL?.replace(/\/$/, "") ||
        process.env.APP_PUBLIC_URL?.replace(/\/$/, "") ||
        "http://localhost:3005";
      const resetUrl = `${frontendBase}/reset-password?token=${encodeURIComponent(rawToken)}`;

      const sent = await sendPasswordResetEmail({
        to: user.email,
        resetUrl,
      });
      if (!sent) {
        console.warn(
          "[auth] forgot-password: configure SMTP_* and FRONTEND_URL in .env so mail can send",
        );
      }
    }

    return res.json(FORGOT_PASSWORD_ACK);
  } catch (err) {
    console.error("[auth] forgotPassword:", err.message);
    return res.status(500).json({ error: "Could not process request" });
  }
}

async function resetPassword(req, res) {
  if (!dbReady(res)) return;

  const { token, newPassword } = req.body || {};
  let t = "";
  if (typeof token === "string") {
    const s = token.trim();
    try {
      t = decodeURIComponent(s);
    } catch {
      t = s;
    }
  }

  if (!t || t.length < 10) {
    return res.status(400).json({ error: "Invalid or expired reset link" });
  }
  if (typeof newPassword !== "string" || newPassword.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  try {
    const hash = hashResetToken(t);
    const user = await User.findOne({
      passwordResetTokenHash: hash,
      passwordResetExpires: { $gt: new Date() },
    }).select("+passwordResetTokenHash");

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired reset link" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    user.passwordResetTokenHash = null;
    user.passwordResetExpires = null;
    await user.save({ validateModifiedOnly: true });

    return res.json({ message: "Password updated. You can sign in now." });
  } catch (err) {
    console.error("[auth] resetPassword:", err.message);
    return res.status(500).json({ error: "Could not reset password" });
  }
}

module.exports = {
  register,
  login,
  me,
  updateMe,
  forgotPassword,
  resetPassword,
};
