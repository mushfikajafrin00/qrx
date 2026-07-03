import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, doctorsTable, appointmentsTable, subscriptionsTable, usersTable } from "@workspace/db";
import { ilike } from "drizzle-orm";
import { verifyAuthToken } from "../lib/token";
import { writeAudit, type Actor } from "../lib/admin";

const router: IRouter = Router();

async function getAuthUser(authHeader: string | undefined) {
  const claims = verifyAuthToken(authHeader);
  if (!claims) return null;
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
    return user ?? null;
  } catch {
    return null;
  }
}

router.get("/admin/stats", async (req, res): Promise<void> => {
  const admin = await getAuthUser(req.headers.authorization);
  if (!admin || admin.role !== "admin") { res.status(403).json({ error: "Admin only" }); return; }
  const allDoctors = await db.select().from(doctorsTable);
  const allAppointments = await db.select().from(appointmentsTable);
  const allSubscriptions = await db.select().from(subscriptionsTable);
  const today = new Date().toISOString().split("T")[0];

  const totalDoctors = allDoctors.length;
  const pendingDoctors = allDoctors.filter(d => d.approvalStatus === "pending").length;
  const approvedDoctors = allDoctors.filter(d => d.approvalStatus === "approved").length;
  const totalAppointments = allAppointments.length;
  const todayAppointments = allAppointments.filter(a => a.appointmentDate === today).length;
  const activeSubscriptions = allSubscriptions.filter(s => s.status === "active").length;
  const pendingPayments = allSubscriptions.filter(s => s.paymentStatus === "unpaid").length;
  const totalRevenue = allSubscriptions.filter(s => s.paymentStatus === "paid").reduce((sum, s) => sum + s.fee, 0);

  // Unique patients = unique phone numbers
  const phones = new Set(allAppointments.map(a => a.patientPhone));
  const totalPatients = phones.size;

  res.json({
    totalDoctors, pendingDoctors, approvedDoctors,
    totalAppointments, todayAppointments,
    activeSubscriptions, pendingPayments, totalRevenue, totalPatients,
  });
});

router.get("/admin/doctors", async (req, res): Promise<void> => {
  const admin = await getAuthUser(req.headers.authorization);
  if (!admin || admin.role !== "admin") { res.status(403).json({ error: "Admin only" }); return; }
  const { status, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = parseInt(page);
  const limitNum = Math.min(parseInt(limit), 100);
  const offset = (pageNum - 1) * limitNum;

  let all = await db.select().from(doctorsTable);
  if (status) all = all.filter(d => d.approvalStatus === status);
  all.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const paged = all.slice(offset, offset + limitNum).map(d => ({
    ...d,
    departmentName: null,
    specialtyName: null,
    locationName: null,
    createdAt: d.createdAt.toISOString(),
  }));

  res.json({ doctors: paged, total: all.length, page: pageNum, limit: limitNum });
});

router.post("/admin/users/reset-password", async (req, res): Promise<void> => {
  const admin = await getAuthUser(req.headers.authorization);
  if (!admin || admin.role !== "admin") {
    res.status(403).json({ error: "Only admins can reset passwords" });
    return;
  }
  const { email, newPassword } = req.body;
  if (!email || !newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
    res.status(400).json({ error: "Email and a password of at least 6 characters are required" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  await db.update(usersTable).set({ password: newPassword }).where(eq(usersTable.id, user.id));
  const actor: Actor = { userId: admin.id, role: admin.role, name: admin.name, doctorId: admin.doctorId ?? null };
  await writeAudit(actor, "reset-password", "user", user.id, user.email);
  res.json({ message: `Password reset for ${user.email}.` });
});

export default router;
