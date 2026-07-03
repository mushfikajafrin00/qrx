import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, passwordResetTokensTable } from "@workspace/db";
import crypto from "crypto";
import { sendEmail } from "../lib/messaging";
import { createAuthToken, verifyAuthToken } from "../lib/token";

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user || user.password !== password) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = createAuthToken(user.id, user.role);
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      doctorId: user.doctorId,
      createdAt: user.createdAt,
    },
    token,
  });
});

router.post("/auth/register", async (req, res): Promise<void> => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: "Name, email and password required" });
    return;
  }
  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(409).json({ error: "Email already in use" });
    return;
  }
  const [user] = await db.insert(usersTable).values({
    name, email, password, role: "patient",
  }).returning();
  const token = createAuthToken(user.id, user.role);
  res.status(201).json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role, doctorId: user.doctorId, createdAt: user.createdAt },
    token,
  });
});

router.post("/auth/logout", async (_req, res): Promise<void> => {
  res.json({ message: "Logged out successfully" });
});

const APP_URL = process.env.APP_URL || "https://qrx.com.bd";

router.post("/auth/forgot-password", async (req, res): Promise<void> => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: "Email required" });
    return;
  }
  const generic = { message: "If an account exists for that email, a password reset link has been sent." };
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.json(generic);
    return;
  }
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await db.insert(passwordResetTokensTable).values({ userId: user.id, token, expiresAt, used: false });

  const resetLink = `${APP_URL}/reset-password?token=${token}`;
  const subject = "QRX Password Reset";
  const body = `Hello ${user.name},\n\nWe received a request to reset your QRX password. Click the link below to set a new password. This link expires in 1 hour.\n\n${resetLink}\n\nIf you did not request this, you can safely ignore this email.\n\n— QRX`;
  await sendEmail(user.email, subject, body);

  res.json(generic);
});

router.post("/auth/reset-password", async (req, res): Promise<void> => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) {
    res.status(400).json({ error: "Token and new password required" });
    return;
  }
  if (typeof newPassword !== "string" || newPassword.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters" });
    return;
  }
  const [resetToken] = await db.select().from(passwordResetTokensTable).where(eq(passwordResetTokensTable.token, token));
  if (!resetToken || resetToken.used || resetToken.expiresAt.getTime() < Date.now()) {
    res.status(400).json({ error: "Invalid or expired token" });
    return;
  }
  await db.update(usersTable).set({ password: newPassword }).where(eq(usersTable.id, resetToken.userId));
  await db.update(passwordResetTokensTable).set({ used: true }).where(eq(passwordResetTokensTable.id, resetToken.id));
  res.json({ message: "Your password has been reset. You can now log in with your new password." });
});

router.post("/auth/change-password", async (req, res): Promise<void> => {
  const auth = req.headers.authorization;
  if (!auth) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  let userId: number;
  try {
    const claims = verifyAuthToken(auth);
    if (!claims) throw new Error("bad token");
    userId = claims.userId;
  } catch {
    res.status(401).json({ error: "Invalid token" });
    return;
  }
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: "Current and new password required" });
    return;
  }
  if (typeof newPassword !== "string" || newPassword.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }
  if (user.password !== currentPassword) {
    res.status(401).json({ error: "Current password is incorrect" });
    return;
  }
  await db.update(usersTable).set({ password: newPassword }).where(eq(usersTable.id, userId));
  res.json({ message: "Your password has been changed." });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const auth = req.headers.authorization;
  if (!auth) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    const claims = verifyAuthToken(auth);
    if (!claims) { res.status(401).json({ error: "Invalid token" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }
    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      doctorId: user.doctorId,
      createdAt: user.createdAt,
    });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;
