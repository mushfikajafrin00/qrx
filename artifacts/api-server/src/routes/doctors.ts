import { Router, type IRouter } from "express";
import { eq, ilike, and, or } from "drizzle-orm";
import { db, doctorsTable, usersTable, departmentsTable, specialtiesTable, locationsTable, subscriptionsTable, countriesTable, citiesTable } from "@workspace/db";
import { verifyAuthToken } from "../lib/token";
import { getActor, writeAudit } from "../lib/admin";

const router: IRouter = Router();

function calcSubscriptionFee(years: number): number {
  if (years <= 5) return 0;
  if (years <= 10) return 500;
  return 1000;
}

async function enrichDoctor(doc: typeof doctorsTable.$inferSelect) {
  const [dept] = doc.departmentId ? await db.select().from(departmentsTable).where(eq(departmentsTable.id, doc.departmentId)) : [null];
  const [spec] = doc.specialtyId ? await db.select().from(specialtiesTable).where(eq(specialtiesTable.id, doc.specialtyId)) : [null];
  const [loc] = doc.locationId ? await db.select().from(locationsTable).where(eq(locationsTable.id, doc.locationId)) : [null];
  const [country] = doc.countryId ? await db.select().from(countriesTable).where(eq(countriesTable.id, doc.countryId)) : [null];
  const [city] = doc.cityId ? await db.select().from(citiesTable).where(eq(citiesTable.id, doc.cityId)) : [null];
  return {
    ...doc,
    departmentName: dept?.name ?? null,
    specialtyName: spec?.name ?? null,
    locationName: loc?.name ?? null,
    countryName: country?.name ?? null,
    countryCode: country?.code ?? null,
    cityName: city?.name ?? null,
    createdAt: doc.createdAt.toISOString(),
    lastActiveAt: doc.lastActiveAt?.toISOString() ?? null,
  };
}

// Public: list approved doctors
router.get("/doctors", async (req, res): Promise<void> => {
  const { search, departmentId, specialtyId, locationId, countryId, cityId, featured, onlineOnly, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = parseInt(page);
  const limitNum = Math.min(parseInt(limit), 100);
  const offset = (pageNum - 1) * limitNum;

  const conditions: ReturnType<typeof eq>[] = [eq(doctorsTable.approvalStatus, "approved")];
  if (departmentId) conditions.push(eq(doctorsTable.departmentId, parseInt(departmentId)));
  if (specialtyId) conditions.push(eq(doctorsTable.specialtyId, parseInt(specialtyId)));
  if (locationId) conditions.push(eq(doctorsTable.locationId, parseInt(locationId)));
  if (countryId) conditions.push(eq(doctorsTable.countryId, parseInt(countryId)));
  if (cityId) conditions.push(eq(doctorsTable.cityId, parseInt(cityId)));
  if (featured === "true") conditions.push(eq(doctorsTable.isFeatured, true));
  if (onlineOnly === "true") conditions.push(eq(doctorsTable.onlineStatus, "online"));

  let allDocs = await db.select().from(doctorsTable).where(and(...conditions));
  if (search) {
    const searchLower = search.toLowerCase();
    allDocs = allDocs.filter(d =>
      d.name.toLowerCase().includes(searchLower) ||
      (d.degree && d.degree.toLowerCase().includes(searchLower)) ||
      (d.chamberAddress && d.chamberAddress.toLowerCase().includes(searchLower))
    );
  }

  const enriched = await Promise.all(allDocs.slice(offset, offset + limitNum).map(enrichDoctor));
  res.json({ doctors: enriched, total: allDocs.length, page: pageNum, limit: limitNum });
});

// Register doctor
router.post("/doctors", async (req, res): Promise<void> => {
  const { name, email, password, degree, bmdcNumber, bmdcValidityYears, phone, photoUrl,
    departmentId, specialtyId, locationId, countryId, cityId, timezone,
    experience, chamberAddress, visitingTime, chamberAddress2, visitingTime2, consultationFee, about, services, education,
    onlineConsultationAvailable, emergencyAvailable } = req.body;

  if (!name || !email || !password || !degree || !bmdcNumber || !bmdcValidityYears) {
    res.status(400).json({ error: "Required fields missing" }); return;
  }

  const rawMonths = req.body.months !== undefined ? Number(req.body.months) : null;
  const months = (rawMonths !== null && Number.isInteger(rawMonths) && rawMonths >= 1 && rawMonths <= 120)
    ? rawMonths : null;
  const fee = calcSubscriptionFee(parseInt(bmdcValidityYears));
  const [user] = await db.insert(usersTable).values({ email, password, name, role: "doctor" }).returning();
  const [doc] = await db.insert(doctorsTable).values({
    userId: user.id, name, email, phone, photoUrl, degree, bmdcNumber,
    bmdcValidityYears: parseInt(bmdcValidityYears), subscriptionFee: fee,
    departmentId: departmentId ? parseInt(departmentId) : null,
    specialtyId: specialtyId ? parseInt(specialtyId) : null,
    locationId: locationId ? parseInt(locationId) : null,
    countryId: countryId ? parseInt(countryId) : null,
    cityId: cityId ? parseInt(cityId) : null,
    timezone, experience: experience ? parseInt(experience) : null,
    chamberAddress, visitingTime, chamberAddress2, visitingTime2,
    consultationFee: consultationFee ? parseInt(consultationFee) : null,
    about, services, education, approvalStatus: "pending",
    onlineConsultationAvailable: !!onlineConsultationAvailable,
    emergencyAvailable: !!emergencyAvailable,
    onlineStatus: "offline",
  }).returning();

  await db.update(usersTable).set({ doctorId: doc.id }).where(eq(usersTable.id, user.id));
  // Use months selected during registration; fee is per-month × months if months provided
  await db.insert(subscriptionsTable).values({
    doctorId: doc.id, bmdcValidityYears: parseInt(bmdcValidityYears),
    fee: fee === 0 ? 0 : (months ? fee * months : fee),
    months: fee === 0 ? null : months,
    paymentStatus: fee === 0 ? "free" : "unpaid", status: "inactive",
  });

  res.status(201).json(await enrichDoctor(doc));
});

// Doctor's own subscription (self-service)
router.get("/doctors/me/subscription", async (req, res): Promise<void> => {
  const auth = req.headers.authorization;
  if (!auth) { res.status(401).json({ error: "Not authenticated" }); return; }
  try {
    const claims = verifyAuthToken(auth);
    if (!claims) { res.status(401).json({ error: "Invalid token" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
    if (!user?.doctorId) { res.status(404).json({ error: "Doctor not found" }); return; }
    const [sub] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.doctorId, user.doctorId));
    if (!sub) { res.status(404).json({ error: "Subscription not found" }); return; }
    res.json(sub);
  } catch { res.status(401).json({ error: "Invalid token" }); }
});

// Get authenticated doctor profile
router.get("/doctors/me/profile", async (req, res): Promise<void> => {
  const auth = req.headers.authorization;
  if (!auth) { res.status(401).json({ error: "Not authenticated" }); return; }
  try {
    const claims = verifyAuthToken(auth);
    if (!claims) { res.status(401).json({ error: "Invalid token" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
    if (!user?.doctorId) { res.status(404).json({ error: "Doctor not found" }); return; }
    const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, user.doctorId));
    if (!doc) { res.status(404).json({ error: "Doctor not found" }); return; }
    // Update last active
    await db.update(doctorsTable).set({ lastActiveAt: new Date() }).where(eq(doctorsTable.id, doc.id));
    res.json(await enrichDoctor(doc));
  } catch { res.status(401).json({ error: "Invalid token" }); }
});

router.get("/doctors/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, id));
  if (!doc) { res.status(404).json({ error: "Doctor not found" }); return; }
  res.json(await enrichDoctor(doc));
});

// Update doctor
router.patch("/doctors/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const updates: Record<string, unknown> = {};
  const fields = ["name","phone","photoUrl","degree","experience","chamberAddress","visitingTime","chamberAddress2","visitingTime2","consultationFee",
    "about","services","education","isFeatured","isVerified","approvalStatus","departmentId","specialtyId","locationId",
    "countryId","cityId","timezone","onlineConsultationAvailable","emergencyAvailable","onlineStatus"];
  fields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  const [doc] = await db.update(doctorsTable).set(updates).where(eq(doctorsTable.id, id)).returning();
  if (!doc) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichDoctor(doc));
});

// Doctor self-update status
router.post("/doctor/status", async (req, res): Promise<void> => {
  const auth = req.headers.authorization;
  if (!auth) { res.status(401).json({ error: "Not authenticated" }); return; }
  try {
    const claims = verifyAuthToken(auth);
    if (!claims) { res.status(401).json({ error: "Invalid token" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
    if (!user?.doctorId) { res.status(404).json({ error: "Doctor not found" }); return; }
    const { status, breakUntil } = req.body;
    if (!["online","offline","busy","vacation"].includes(status)) { res.status(400).json({ error: "Invalid status" }); return; }
    await db.update(doctorsTable).set({
      onlineStatus: status,
      lastActiveAt: new Date(),
      breakUntil: (status === "busy" && breakUntil) ? new Date(breakUntil as string) : null,
    }).where(eq(doctorsTable.id, user.doctorId));
    res.json({ status, message: "Status updated" });
  } catch { res.status(401).json({ error: "Invalid token" }); }
});

// List online doctors
router.get("/doctors/online", async (_req, res): Promise<void> => {
  const docs = await db.select().from(doctorsTable).where(and(eq(doctorsTable.approvalStatus, "approved"), eq(doctorsTable.onlineStatus, "online")));
  const enriched = await Promise.all(docs.map(enrichDoctor));
  res.json(enriched);
});

// Approve doctor (admin only)
router.post("/doctors/:id/approve", async (req, res): Promise<void> => {
  const actor = await getActor(req.headers.authorization);
  if (actor.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const id = parseInt(req.params.id);
  const [doc] = await db.update(doctorsTable).set({ approvalStatus: "approved", isVerified: true }).where(eq(doctorsTable.id, id)).returning();
  if (!doc) { res.status(404).json({ error: "Not found" }); return; }
  await db.update(subscriptionsTable).set({ status: "active" }).where(eq(subscriptionsTable.doctorId, id));
  await writeAudit(actor, "approve", "doctor", id, doc.name);
  res.json(await enrichDoctor(doc));
});

// Reject doctor (admin only)
router.post("/doctors/:id/reject", async (req, res): Promise<void> => {
  const actor = await getActor(req.headers.authorization);
  if (actor.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const id = parseInt(req.params.id);
  const [doc] = await db.update(doctorsTable).set({ approvalStatus: "rejected" }).where(eq(doctorsTable.id, id)).returning();
  if (!doc) { res.status(404).json({ error: "Not found" }); return; }
  await writeAudit(actor, "reject", "doctor", id, doc.name);
  res.json(await enrichDoctor(doc));
});

// Feature doctor (admin only)
router.post("/doctors/:id/feature", async (req, res): Promise<void> => {
  const actor = await getActor(req.headers.authorization);
  if (actor.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const id = parseInt(req.params.id);
  const { isFeatured } = req.body;
  const [doc] = await db.update(doctorsTable).set({ isFeatured }).where(eq(doctorsTable.id, id)).returning();
  if (!doc) { res.status(404).json({ error: "Not found" }); return; }
  await writeAudit(actor, isFeatured ? "feature" : "unfeature", "doctor", id, doc.name);
  res.json(await enrichDoctor(doc));
});

export default router;
