import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, usersTable, appointmentsTable, prescriptionsTable, prescriptionItemsTable, doctorsTable } from "@workspace/db";
import { verifyAuthToken } from "../lib/token";

const router: IRouter = Router();

function getPatientUser(auth: string | undefined) {
  if (!auth) return null;
  try {
    const claims = verifyAuthToken(auth);
    if (!claims || claims.role !== "patient") return null;
    return claims;
  } catch {
    return null;
  }
}

router.get("/patient/profile", async (req, res): Promise<void> => {
  const claims = getPatientUser(req.headers.authorization);
  if (!claims) { res.status(401).json({ error: "Unauthorized" }); return; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json({
    id: user.id, name: user.name, email: user.email, role: user.role,
    phone: user.phone, dateOfBirth: user.dateOfBirth, gender: user.gender,
    bloodGroup: user.bloodGroup, address: user.address, createdAt: user.createdAt,
  });
});

router.patch("/patient/profile", async (req, res): Promise<void> => {
  const claims = getPatientUser(req.headers.authorization);
  if (!claims) { res.status(401).json({ error: "Unauthorized" }); return; }
  const { name, phone, dateOfBirth, gender, bloodGroup, address } = req.body;
  const [updated] = await db.update(usersTable)
    .set({ name, phone, dateOfBirth, gender, bloodGroup, address, updatedAt: new Date() })
    .where(eq(usersTable.id, claims.userId))
    .returning();
  res.json({
    id: updated.id, name: updated.name, email: updated.email, role: updated.role,
    phone: updated.phone, dateOfBirth: updated.dateOfBirth, gender: updated.gender,
    bloodGroup: updated.bloodGroup, address: updated.address,
  });
});

router.get("/patient/appointments", async (req, res): Promise<void> => {
  const claims = getPatientUser(req.headers.authorization);
  if (!claims) { res.status(401).json({ error: "Unauthorized" }); return; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  if (!user.phone) { res.json({ appointments: [] }); return; }

  const appts = await db
    .select({
      id: appointmentsTable.id,
      patientName: appointmentsTable.patientName,
      patientPhone: appointmentsTable.patientPhone,
      appointmentDate: appointmentsTable.appointmentDate,
      appointmentTime: appointmentsTable.appointmentTime,
      serialNo: appointmentsTable.serialNo,
      status: appointmentsTable.status,
      complaint: appointmentsTable.complaint,
      trackingToken: appointmentsTable.trackingToken,
      createdAt: appointmentsTable.createdAt,
      doctorName: doctorsTable.name,
      doctorSpecialty: doctorsTable.specialtyId,
      chamberAddress: doctorsTable.chamberAddress,
    })
    .from(appointmentsTable)
    .leftJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
    .where(eq(appointmentsTable.patientPhone, user.phone))
    .orderBy(desc(appointmentsTable.createdAt))
    .limit(50);

  res.json({ appointments: appts });
});

router.get("/patient/prescriptions", async (req, res): Promise<void> => {
  const claims = getPatientUser(req.headers.authorization);
  if (!claims) { res.status(401).json({ error: "Unauthorized" }); return; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  if (!user.phone) { res.json({ prescriptions: [] }); return; }

  const rxList = await db
    .select({
      id: prescriptionsTable.id,
      referenceNo: prescriptionsTable.referenceNo,
      patientName: prescriptionsTable.patientName,
      patientPhone: prescriptionsTable.patientPhone,
      patientAge: prescriptionsTable.patientAge,
      diagnosis: prescriptionsTable.diagnosis,
      chiefComplaint: prescriptionsTable.chiefComplaint,
      followUpDate: prescriptionsTable.followUpDate,
      createdAt: prescriptionsTable.createdAt,
      doctorName: doctorsTable.name,
      doctorSpecialty: doctorsTable.specialtyId,
    })
    .from(prescriptionsTable)
    .leftJoin(doctorsTable, eq(prescriptionsTable.doctorId, doctorsTable.id))
    .where(eq(prescriptionsTable.patientPhone, user.phone))
    .orderBy(desc(prescriptionsTable.createdAt))
    .limit(50);

  res.json({ prescriptions: rxList });
});

router.get("/patient/prescriptions/:id", async (req, res): Promise<void> => {
  const claims = getPatientUser(req.headers.authorization);
  if (!claims) { res.status(401).json({ error: "Unauthorized" }); return; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, claims.userId));
  if (!user || !user.phone) { res.status(403).json({ error: "Forbidden" }); return; }

  const [rx] = await db
    .select()
    .from(prescriptionsTable)
    .leftJoin(doctorsTable, eq(prescriptionsTable.doctorId, doctorsTable.id))
    .where(and(eq(prescriptionsTable.id, parseInt(req.params.id)), eq(prescriptionsTable.patientPhone, user.phone)));

  if (!rx) { res.status(404).json({ error: "Prescription not found" }); return; }

  const items = await db.select().from(prescriptionItemsTable)
    .where(eq(prescriptionItemsTable.prescriptionId, parseInt(req.params.id)));

  res.json({ prescription: rx.prescriptions, doctor: rx.doctors, items });
});

export default router;
