import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, subscriptionsTable, doctorsTable, usersTable } from "@workspace/db";
import { verifyAuthToken } from "../lib/token";

const router: IRouter = Router();

const PAYMENT_STATUSES = ["free", "paid", "unpaid", "expired"] as const;
const STATUSES = ["active", "inactive", "expired"] as const;

async function getRole(auth: string | undefined): Promise<string | null> {
  const claims = verifyAuthToken(auth);
  if (!claims) return null;
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
    // Trust the persisted role, not the token's role claim.
    return user?.role ?? null;
  } catch { return null; }
}

router.get("/subscriptions", async (req, res): Promise<void> => {
  if (await getRole(req.headers.authorization) !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { status, doctorId } = req.query as Record<string, string>;
  let all = await db.select().from(subscriptionsTable);
  if (status) all = all.filter(s => s.status === status || s.paymentStatus === status);
  if (doctorId) all = all.filter(s => s.doctorId === parseInt(doctorId));

  const enriched = await Promise.all(all.map(async (s) => {
    const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, s.doctorId));
    return { ...s, doctorName: doc?.name ?? null };
  }));
  res.json(enriched);
});

router.patch("/subscriptions/:id", async (req, res): Promise<void> => {
  if (await getRole(req.headers.authorization) !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
  const { paymentStatus, status, startDate, endDate } = req.body;
  const updates: Record<string, unknown> = {};
  if (paymentStatus !== undefined) {
    if (!PAYMENT_STATUSES.includes(paymentStatus)) { res.status(400).json({ error: "Invalid paymentStatus" }); return; }
    updates.paymentStatus = paymentStatus;
  }
  if (status !== undefined) {
    if (!STATUSES.includes(status)) { res.status(400).json({ error: "Invalid status" }); return; }
    updates.status = status;
  }
  if (startDate !== undefined) updates.startDate = startDate;
  if (endDate !== undefined) updates.endDate = endDate;
  const [sub] = await db.update(subscriptionsTable).set(updates).where(eq(subscriptionsTable.id, id)).returning();
  if (!sub) { res.status(404).json({ error: "Not found" }); return; }
  const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, sub.doctorId));
  res.json({ ...sub, doctorName: doc?.name ?? null });
});

export default router;
