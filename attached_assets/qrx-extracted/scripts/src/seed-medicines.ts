import { sql } from "drizzle-orm";
import { db, pool, medicinesTable, type InsertMedicine } from "@workspace/db";

/**
 * Repeatable seed of common Bangladesh-market medicines.
 * Re-running replaces the dataset (idempotent) and ensures fast prefix/substring
 * search via pg_trgm GIN indexes.
 */

const MEDICINES: InsertMedicine[] = [
  // Paracetamol / analgesics & antipyretics
  { brandName: "Napa", genericName: "Paracetamol", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Beximco Pharmaceuticals" },
  { brandName: "Napa Extra", genericName: "Paracetamol + Caffeine", strength: "500 mg + 65 mg", dosageForm: "Tablet", manufacturer: "Beximco Pharmaceuticals" },
  { brandName: "Napa Extend", genericName: "Paracetamol", strength: "665 mg", dosageForm: "Tablet", manufacturer: "Beximco Pharmaceuticals" },
  { brandName: "Napa Syrup", genericName: "Paracetamol", strength: "120 mg/5 ml", dosageForm: "Syrup", manufacturer: "Beximco Pharmaceuticals" },
  { brandName: "Ace", genericName: "Paracetamol", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Ace Plus", genericName: "Paracetamol + Caffeine", strength: "500 mg + 65 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Ace XR", genericName: "Paracetamol", strength: "665 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Fast", genericName: "Paracetamol", strength: "500 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Renova", genericName: "Paracetamol", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Drug International" },
  { brandName: "Xpa", genericName: "Paracetamol", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Aristopharma" },
  { brandName: "Reset", genericName: "Paracetamol", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Eskayef Pharmaceuticals" },

  // NSAIDs
  { brandName: "Tory", genericName: "Etoricoxib", strength: "90 mg", dosageForm: "Tablet", manufacturer: "Beximco Pharmaceuticals" },
  { brandName: "Etorix", genericName: "Etoricoxib", strength: "60 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Algirex", genericName: "Etoricoxib", strength: "120 mg", dosageForm: "Tablet", manufacturer: "Renata" },
  { brandName: "Diclofen", genericName: "Diclofenac Sodium", strength: "50 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Voltalin", genericName: "Diclofenac Sodium", strength: "100 mg", dosageForm: "Tablet (SR)", manufacturer: "Novartis (Bangladesh)" },
  { brandName: "Clofenac", genericName: "Diclofenac Sodium", strength: "50 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Aceclo", genericName: "Aceclofenac", strength: "100 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Anlec", genericName: "Aceclofenac", strength: "100 mg", dosageForm: "Tablet", manufacturer: "Aristopharma" },
  { brandName: "Naprosyn", genericName: "Naproxen", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Beximco Pharmaceuticals" },
  { brandName: "Napro A", genericName: "Naproxen + Esomeprazole", strength: "500 mg + 20 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Ibufen", genericName: "Ibuprofen", strength: "400 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Profen", genericName: "Ibuprofen", strength: "400 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Ketorol", genericName: "Ketorolac Tromethamine", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Renata" },

  // PPIs / antacids / GI
  { brandName: "Sergel", genericName: "Esomeprazole", strength: "20 mg", dosageForm: "Capsule", manufacturer: "Healthcare Pharmaceuticals" },
  { brandName: "Sergel", genericName: "Esomeprazole", strength: "40 mg", dosageForm: "Capsule", manufacturer: "Healthcare Pharmaceuticals" },
  { brandName: "Maxpro", genericName: "Esomeprazole", strength: "20 mg", dosageForm: "Capsule", manufacturer: "Renata" },
  { brandName: "Maxpro", genericName: "Esomeprazole", strength: "40 mg", dosageForm: "Capsule", manufacturer: "Renata" },
  { brandName: "Esonix", genericName: "Esomeprazole", strength: "20 mg", dosageForm: "Capsule", manufacturer: "ACME Laboratories" },
  { brandName: "Nexum", genericName: "Esomeprazole", strength: "20 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Losectil", genericName: "Omeprazole", strength: "20 mg", dosageForm: "Capsule", manufacturer: "Eskayef Pharmaceuticals" },
  { brandName: "Seclo", genericName: "Omeprazole", strength: "20 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "PPI", genericName: "Omeprazole", strength: "20 mg", dosageForm: "Capsule", manufacturer: "ACME Laboratories" },
  { brandName: "Pantonix", genericName: "Pantoprazole", strength: "20 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Pantonix", genericName: "Pantoprazole", strength: "40 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Pantid", genericName: "Pantoprazole", strength: "20 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Rabe", genericName: "Rabeprazole", strength: "20 mg", dosageForm: "Tablet", manufacturer: "Healthcare Pharmaceuticals" },
  { brandName: "Finix", genericName: "Rabeprazole", strength: "20 mg", dosageForm: "Tablet", manufacturer: "Aristopharma" },
  { brandName: "Antacid Plus", genericName: "Aluminium Hydroxide + Magnesium Hydroxide", strength: "", dosageForm: "Suspension", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Avlosulfon", genericName: "Domperidone", strength: "10 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Motigut", genericName: "Domperidone", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Eskayef Pharmaceuticals" },
  { brandName: "Domstal", genericName: "Domperidone", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Emistat", genericName: "Ondansetron", strength: "4 mg", dosageForm: "Tablet", manufacturer: "Aristopharma" },
  { brandName: "Onset", genericName: "Ondansetron", strength: "8 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Filmet", genericName: "Metronidazole", strength: "400 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Flagyl", genericName: "Metronidazole", strength: "400 mg", dosageForm: "Tablet", manufacturer: "Sanofi" },

  // Antibiotics
  { brandName: "Amoxin", genericName: "Amoxicillin", strength: "500 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Moxacil", genericName: "Amoxicillin", strength: "500 mg", dosageForm: "Capsule", manufacturer: "ACME Laboratories" },
  { brandName: "Fimoxyl", genericName: "Amoxicillin", strength: "250 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Amocil", genericName: "Amoxicillin", strength: "125 mg/5 ml", dosageForm: "Suspension", manufacturer: "Beximco Pharmaceuticals" },
  { brandName: "Moxaclav", genericName: "Amoxicillin + Clavulanic Acid", strength: "500 mg + 125 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Curam", genericName: "Amoxicillin + Clavulanic Acid", strength: "625 mg", dosageForm: "Tablet", manufacturer: "Sandoz" },
  { brandName: "Fimoxyclav", genericName: "Amoxicillin + Clavulanic Acid", strength: "1 g", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Cef-3", genericName: "Cefixime", strength: "200 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Cef3", genericName: "Cefixime", strength: "400 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Roxim", genericName: "Cefixime", strength: "200 mg", dosageForm: "Capsule", manufacturer: "ACME Laboratories" },
  { brandName: "Denvar", genericName: "Cefixime", strength: "100 mg/5 ml", dosageForm: "Suspension", manufacturer: "Aristopharma" },
  { brandName: "Cef-P", genericName: "Cefpodoxime", strength: "200 mg", dosageForm: "Tablet", manufacturer: "Aristopharma" },
  { brandName: "Maxcef", genericName: "Cefuroxime", strength: "500 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Sefur", genericName: "Cefuroxime", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Ceftron", genericName: "Ceftriaxone", strength: "1 g", dosageForm: "Injection", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Triaxone", genericName: "Ceftriaxone", strength: "1 g", dosageForm: "Injection", manufacturer: "ACME Laboratories" },
  { brandName: "Azin", genericName: "Azithromycin", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Azithro", genericName: "Azithromycin", strength: "500 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Zimax", genericName: "Azithromycin", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Zithrin", genericName: "Azithromycin", strength: "250 mg", dosageForm: "Tablet", manufacturer: "Opsonin Pharma" },
  { brandName: "Cipro A", genericName: "Ciprofloxacin", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Ciprocin", genericName: "Ciprofloxacin", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Neofloxin", genericName: "Ciprofloxacin", strength: "250 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Levoxin", genericName: "Levofloxacin", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Lebac", genericName: "Levofloxacin", strength: "500 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Moxaflox", genericName: "Moxifloxacin", strength: "400 mg", dosageForm: "Tablet", manufacturer: "Aristopharma" },
  { brandName: "Doxicap", genericName: "Doxycycline", strength: "100 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Cixon", genericName: "Cephradine", strength: "500 mg", dosageForm: "Capsule", manufacturer: "Opsonin Pharma" },
  { brandName: "Flucloxin", genericName: "Flucloxacillin", strength: "500 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },

  // Antihistamines / allergy / cough-cold
  { brandName: "Fexo", genericName: "Fexofenadine", strength: "120 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Fexo", genericName: "Fexofenadine", strength: "180 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Fenadin", genericName: "Fexofenadine", strength: "120 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Alatrol", genericName: "Cetirizine", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Cetisoft", genericName: "Cetirizine", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Eskayef Pharmaceuticals" },
  { brandName: "Rinox", genericName: "Cetirizine", strength: "5 mg/5 ml", dosageForm: "Syrup", manufacturer: "ACME Laboratories" },
  { brandName: "Deslor", genericName: "Desloratadine", strength: "5 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Loratin", genericName: "Loratadine", strength: "10 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Monas", genericName: "Montelukast", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Montene", genericName: "Montelukast", strength: "10 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Adryl", genericName: "Diphenhydramine", strength: "100 mg/5 ml", dosageForm: "Syrup", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Tusska", genericName: "Dextromethorphan", strength: "10 mg/5 ml", dosageForm: "Syrup", manufacturer: "ACME Laboratories" },
  { brandName: "Ambrox", genericName: "Ambroxol", strength: "30 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Mucolyt", genericName: "Bromhexine", strength: "8 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },

  // Respiratory / asthma
  { brandName: "Salbutil", genericName: "Salbutamol", strength: "4 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Ventolin", genericName: "Salbutamol", strength: "100 mcg/puff", dosageForm: "Inhaler", manufacturer: "GlaxoSmithKline" },
  { brandName: "Azmasol", genericName: "Salbutamol", strength: "100 mcg/puff", dosageForm: "Inhaler", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Sultolin", genericName: "Salbutamol", strength: "2 mg/5 ml", dosageForm: "Syrup", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Theophin", genericName: "Theophylline", strength: "200 mg", dosageForm: "Tablet (SR)", manufacturer: "Eskayef Pharmaceuticals" },
  { brandName: "Bextram", genericName: "Montelukast + Levocetirizine", strength: "10 mg + 5 mg", dosageForm: "Tablet", manufacturer: "Beximco Pharmaceuticals" },

  // Diabetes
  { brandName: "Comet", genericName: "Metformin", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Comet", genericName: "Metformin", strength: "850 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Metfo", genericName: "Metformin", strength: "500 mg", dosageForm: "Tablet (XR)", manufacturer: "ACME Laboratories" },
  { brandName: "Diabet", genericName: "Gliclazide", strength: "80 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Comprid", genericName: "Glimepiride", strength: "2 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Secrin", genericName: "Glimepiride", strength: "2 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Dynagliptin", genericName: "Vildagliptin", strength: "50 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Sitago", genericName: "Sitagliptin", strength: "50 mg", dosageForm: "Tablet", manufacturer: "Aristopharma" },
  { brandName: "Empa", genericName: "Empagliflozin", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Maxima", genericName: "Insulin (Human, 70/30)", strength: "100 IU/ml", dosageForm: "Injection", manufacturer: "Eskayef Pharmaceuticals" },

  // Cardiovascular / antihypertensives
  { brandName: "Amdocal", genericName: "Amlodipine", strength: "5 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Amdocal", genericName: "Amlodipine", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Amlovas", genericName: "Amlodipine", strength: "5 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Camlodin", genericName: "Amlodipine", strength: "5 mg", dosageForm: "Tablet", manufacturer: "Eskayef Pharmaceuticals" },
  { brandName: "Bisocor", genericName: "Bisoprolol", strength: "5 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Indever", genericName: "Propranolol", strength: "10 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Atenol", genericName: "Atenolol", strength: "50 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Cardizem", genericName: "Diltiazem", strength: "60 mg", dosageForm: "Tablet", manufacturer: "Beximco Pharmaceuticals" },
  { brandName: "Olmesan", genericName: "Olmesartan", strength: "20 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Provas", genericName: "Valsartan", strength: "80 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Angiotrol", genericName: "Losartan Potassium", strength: "50 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Losartan", genericName: "Losartan Potassium", strength: "50 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Ramace", genericName: "Ramipril", strength: "5 mg", dosageForm: "Capsule", manufacturer: "Aristopharma" },
  { brandName: "Enaril", genericName: "Enalapril", strength: "5 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Lasix", genericName: "Furosemide", strength: "40 mg", dosageForm: "Tablet", manufacturer: "Sanofi" },
  { brandName: "Frusema", genericName: "Furosemide", strength: "40 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Indapa", genericName: "Indapamide", strength: "1.5 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },

  // Statins / lipid
  { brandName: "Atova", genericName: "Atorvastatin", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Atova", genericName: "Atorvastatin", strength: "20 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Lipitor", genericName: "Atorvastatin", strength: "10 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Rosuva", genericName: "Rosuvastatin", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Rosulip", genericName: "Rosuvastatin", strength: "20 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Ezna", genericName: "Ezetimibe", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Eskayef Pharmaceuticals" },

  // Antiplatelet / anticoagulant
  { brandName: "Ecosprin", genericName: "Aspirin", strength: "75 mg", dosageForm: "Tablet", manufacturer: "Beximco Pharmaceuticals" },
  { brandName: "Disprin", genericName: "Aspirin", strength: "300 mg", dosageForm: "Tablet", manufacturer: "Reckitt Benckiser" },
  { brandName: "Clopid", genericName: "Clopidogrel", strength: "75 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Antiplat", genericName: "Clopidogrel", strength: "75 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Rivedge", genericName: "Rivaroxaban", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },

  // Vitamins / supplements
  { brandName: "Calbo D", genericName: "Calcium + Vitamin D3", strength: "500 mg + 200 IU", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Caldox", genericName: "Calcium + Vitamin D3", strength: "500 mg + 200 IU", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "D-Rise", genericName: "Cholecalciferol (Vitamin D3)", strength: "40000 IU", dosageForm: "Capsule", manufacturer: "Eskayef Pharmaceuticals" },
  { brandName: "Vitamin D3", genericName: "Cholecalciferol", strength: "2000 IU", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Filwel Gold", genericName: "Multivitamin + Multimineral", strength: "", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Vitazen", genericName: "Multivitamin", strength: "", dosageForm: "Syrup", manufacturer: "ACME Laboratories" },
  { brandName: "Zinc-B", genericName: "Zinc Sulphate", strength: "20 mg/5 ml", dosageForm: "Syrup", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Ferous", genericName: "Ferrous Fumarate + Folic Acid", strength: "200 mg + 0.2 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Folison", genericName: "Folic Acid", strength: "5 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "B-50", genericName: "Vitamin B Complex", strength: "", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Neuro-B", genericName: "Vitamin B1 + B6 + B12", strength: "", dosageForm: "Tablet", manufacturer: "Eskayef Pharmaceuticals" },

  // Steroids
  { brandName: "Decason", genericName: "Dexamethasone", strength: "0.5 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Cortan", genericName: "Prednisolone", strength: "5 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Predo", genericName: "Prednisolone", strength: "5 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Deflux", genericName: "Deflazacort", strength: "6 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Betason", genericName: "Betamethasone", strength: "0.5 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },

  // Gastro / others
  { brandName: "Algin", genericName: "Algeldrate + Simethicone", strength: "", dosageForm: "Suspension", manufacturer: "ACME Laboratories" },
  { brandName: "Entacyd Plus", genericName: "Antacid + Simethicone", strength: "", dosageForm: "Suspension", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Norix", genericName: "Norfloxacin", strength: "400 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Imodium", genericName: "Loperamide", strength: "2 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Orsaline-N", genericName: "Oral Rehydration Salts", strength: "", dosageForm: "Powder", manufacturer: "ACME Laboratories" },

  // Antifungal / antiviral / antiparasitic
  { brandName: "Flugal", genericName: "Fluconazole", strength: "150 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Fungidal", genericName: "Fluconazole", strength: "50 mg", dosageForm: "Capsule", manufacturer: "ACME Laboratories" },
  { brandName: "Itra", genericName: "Itraconazole", strength: "100 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Aciclo", genericName: "Aciclovir", strength: "400 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Almex", genericName: "Albendazole", strength: "400 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Helmin", genericName: "Albendazole", strength: "400 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },

  // Psychiatry / neuro
  { brandName: "Disopan", genericName: "Clonazepam", strength: "0.5 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Epitra", genericName: "Clonazepam", strength: "0.5 mg", dosageForm: "Tablet", manufacturer: "Renata" },
  { brandName: "Sertral", genericName: "Sertraline", strength: "50 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Fluxen", genericName: "Fluoxetine", strength: "20 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Escit", genericName: "Escitalopram", strength: "10 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Pregab600", genericName: "Pregabalin", strength: "75 mg", dosageForm: "Capsule", manufacturer: "ACME Laboratories" },
  { brandName: "Gabapen", genericName: "Gabapentin", strength: "300 mg", dosageForm: "Capsule", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Epival", genericName: "Sodium Valproate", strength: "200 mg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },
  { brandName: "Mycal", genericName: "Levetiracetam", strength: "500 mg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },

  // Thyroid / hormone
  { brandName: "Thyrox", genericName: "Levothyroxine", strength: "50 mcg", dosageForm: "Tablet", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Thyrin", genericName: "Levothyroxine", strength: "100 mcg", dosageForm: "Tablet", manufacturer: "ACME Laboratories" },

  // Topical / eye / ENT
  { brandName: "Pevisone", genericName: "Econazole + Triamcinolone", strength: "", dosageForm: "Cream", manufacturer: "ACME Laboratories" },
  { brandName: "Fungidal HC", genericName: "Miconazole + Hydrocortisone", strength: "", dosageForm: "Cream", manufacturer: "ACME Laboratories" },
  { brandName: "Moisderm", genericName: "Emollient", strength: "", dosageForm: "Cream", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Optimox", genericName: "Moxifloxacin", strength: "0.5%", dosageForm: "Eye Drop", manufacturer: "Square Pharmaceuticals" },
  { brandName: "Ciprocin Eye", genericName: "Ciprofloxacin", strength: "0.3%", dosageForm: "Eye Drop", manufacturer: "Square Pharmaceuticals" },
];

async function main() {
  console.log(`Seeding ${MEDICINES.length} medicines...`);

  // Fast prefix/substring search via trigram GIN indexes.
  await db.execute(sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`);

  // Idempotent: replace the entire dataset on each run.
  await db.delete(medicinesTable);

  // Insert in chunks to keep statements small.
  const chunkSize = 100;
  for (let i = 0; i < MEDICINES.length; i += chunkSize) {
    await db.insert(medicinesTable).values(MEDICINES.slice(i, i + chunkSize));
  }

  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS medicines_brand_trgm_idx ON medicines USING gin (brand_name gin_trgm_ops)`,
  );
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS medicines_generic_trgm_idx ON medicines USING gin (generic_name gin_trgm_ops)`,
  );

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(medicinesTable);
  console.log(`Done. Medicines in database: ${count}`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
