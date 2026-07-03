import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Lang = "en" | "bn";

const T = {
  en: {
    home: "Home", findDoctor: "Find a Doctor", shop: "Shop",
    trackQueue: "Track Queue", forDoctors: "For Doctors", blog: "Blog", menuLinks: "Menu Links",
    login: "Login", register: "Register", logout: "Logout",
    dashboard: "Dashboard", appointments: "Appointments",
    queue: "Queue", prescriptions: "Prescriptions",
    patients: "Patients", profile: "Profile", settings: "Settings",
    bookAppointment: "Book Appointment", viewDetails: "View Details",
    online: "Online", offline: "Offline", busy: "Busy", vacation: "Vacation",
    onBreak: "On Break", returnIn: "Return in",
    switchLang: "বাংলা",
    // Prescription
    patientInfo: "Patient Information",
    loadFromQueue: "Load from Queue",
    todayAppointments: "Today's Appointments",
    searchPatient: "Search patient...",
    name: "Name", age: "Age", phone: "Phone", gender: "Gender",
    vitals: "Vitals", chiefComplaint: "Chief Complaint",
    examination: "Examination", diagnosis: "Diagnosis",
    medicines: "Medicines", investigations: "Investigations",
    advice: "Advice", followUp: "Follow-up Date",
    notes: "Private Notes", savePrescription: "Save Prescription",
    newPrescription: "New Prescription", printSavePdf: "Print / Save PDF",
    serving: "Now Serving", waiting: "Waiting", next: "Next Patient",
    skip: "Skip", markSeen: "Mark Seen", recall: "Recall",
    queuePanel: "Queue Panel",
    // Subscription
    subFree: "Free (1–5 years BMDC)", sub500: "৳500 (6–10 years)", sub1000: "৳1000 (>10 years)",
    // Auth / account menu
    createAccount: "Create Account", myOrders: "My Orders",
    adminDashboard: "Admin Dashboard", doctorDashboard: "Doctor Dashboard",
    userMenu: "User", logOut: "Log out",
    switchToLight: "Switch to Light Mode", switchToDark: "Switch to Dark Mode",
    // Dashboard chrome
    notifications: "Notifications", markAllRead: "Mark all read",
    noNotifications: "No notifications", loading: "Loading...",
    roleAdmin: "Admin", roleDoctor: "Doctor", roleAssistant: "Assistant", rolePatient: "Patient",
    // Dashboard nav
    liveQueue: "Live Queue", notices: "Notices", availability: "Availability",
    friends: "Friends", messages: "Messages", assistants: "Assistants",
    myProfile: "My Profile", bookings: "Bookings", allDoctors: "All Doctors",
    pendingApprovals: "Pending Approvals", subscriptions: "Subscriptions",
    reviews: "Reviews", emailLogs: "Email Logs", smsLogs: "SMS Logs",
    departments: "Departments", specialties: "Specialties",
    locations: "Locations", banners: "Banners",
    adminHub: "Admin Hub", advertisements: "Advertisements",
    prescriptionRepo: "Prescriptions", auditLogs: "Audit Logs",
    dataMigration: "Data Migration", patientTimeline: "Patient Timeline",
    dataImport: "Data Import",
    queueDevices: "Display Devices",
    allRightsReserved: "All rights reserved.",
    // Login page
    signIn: "Sign In", signInDesc: "Enter your credentials to access your dashboard",
    email: "Email", password: "Password", signingIn: "Signing in...",
    testCredentials: "Test credentials:", notRegistered: "Not registered?",
    registerAsDoctor: "Register as Doctor",
    loginFailed: "Login failed", invalidCredentials: "Invalid email or password.",
    // Register page
    createAnAccount: "Create an Account",
    registerSubtitle: "Join to book appointments and order from our shop",
    signUp: "Sign Up", signUpDesc: "Free account — no subscription needed",
    fullName: "Full Name", fullNamePlaceholder: "Your full name",
    emailAddress: "Email Address", optional: "(optional)",
    min6chars: "Min. 6 characters", creatingAccount: "Creating account...",
    alreadyHaveAccount: "Already have an account?", signInLink: "Sign in",
    areYouDoctor: "Are you a doctor?",
    fillRequired: "Please fill in all required fields",
    passwordMin: "Password must be at least 6 characters",
    accountCreated: "Account created!", welcomeQrx: "Welcome to QRX.",
    registrationFailed: "Registration failed",
    // Password reset & account
    changePassword: "Change Password", currentPassword: "Current Password",
    newPassword: "New Password", confirmPassword: "Confirm New Password",
    passwordsDoNotMatch: "Passwords do not match",
    passwordChanged: "Password changed successfully",
    passwordChangeFailed: "Failed to change password",
    currentPasswordWrong: "Current password is incorrect",
    saving: "Saving...", saved: "Saved",
    forgotPassword: "Forgot password?",
    forgotPasswordDesc: "Enter your email and we'll send you a reset link",
    sendResetLink: "Send Reset Link", sending: "Sending...",
    resetLinkSent: "If an account exists for that email, a reset link has been sent.",
    backToLogin: "Back to login",
    resetPassword: "Reset Password",
    resetPasswordDesc: "Choose a new password for your account",
    passwordResetSuccess: "Password reset — you can now sign in",
    resetLinkInvalid: "This reset link is invalid or has expired",
    accountSettingsDesc: "Manage your account and password",
    accountInfo: "Account Information",
    tvDisplay: "TV Display",
    nextPatientCalled: "Next patient called", noWaitingPatients: "No waiting patients",
    markedSeen: "Marked as seen", patientSkipped: "Patient skipped",
    patientRecalled: "Patient recalled", errorGeneric: "Something went wrong",
    noPatientServing: "No patient is being served right now",
    completedToday: "Completed Today",
    // Queue display
    patientQueueDisplay: "Patient Queue Display",
    connectingToQueue: "Connecting to queue...",
    queueDisplayHint: "Add ?doctorId=1 to the URL to show a specific doctor's queue",
    doctorOnBreak: "Doctor on Break", estimatedReturn: "Estimated return:",
    pleaseWaitReturn: "Please wait — the doctor will return shortly",
    noPatientCurrently: "No patient currently", waitingQueue: "Waiting Queue",
    patientsWaitingSuffix: "patient(s) waiting", noPatientsWaiting: "No patients waiting",
    nextUp: "Next", autoRefresh: "Auto-refreshes every 10 seconds", liveUpdates: "Live updates via WebSocket",
    // Patient portal
    myAppointments: "My Appointments", myPrescriptions: "My Prescriptions",
    myAppointmentsDesc: "View all your booked appointments",
    myPrescriptionsDesc: "View your prescriptions and scan QR codes",
    profileDesc: "Update your personal information and password",
    welcomeBack: "Welcome back",
    totalAppointments: "Total Appointments", totalPrescriptions: "Total Prescriptions",
    upcomingAppointments: "Upcoming Appointments", recentPrescriptions: "Recent Prescriptions",
    pastAppointments: "Past Appointments",
    noUpcomingAppointments: "No upcoming appointments",
    noAppointmentsYet: "No appointments yet", bookFirstAppointment: "Book your first appointment with a doctor",
    noPrescriptions: "No prescriptions yet", noPrescriptionsDesc: "Prescriptions from your doctor visits will appear here",
    addPhonePrompt: "Add your phone number to view appointments & prescriptions",
    addPhoneDesc: "Appointments are linked to your phone number. Add it in your profile to see them here.",
    updateProfile: "Update Profile", saveChanges: "Save Changes",
    quickActions: "Quick Actions", viewAll: "View all",
    dateOfBirth: "Date of Birth", bloodGroup: "Blood Group", address: "Address",
    selectGender: "Select gender", selectBloodGroup: "Select blood group",
    showQr: "Show QR", verify: "Verify", scanToVerify: "Scan to verify this prescription",
  },
  bn: {
    home: "হোম", findDoctor: "ডাক্তার খুঁজুন", shop: "শপ",
    trackQueue: "কিউ ট্র্যাক", forDoctors: "ডাক্তারদের জন্য", blog: "ব্লগ", menuLinks: "মেনু লিংক",
    login: "লগইন", register: "নিবন্ধন", logout: "লগআউট",
    dashboard: "ড্যাশবোর্ড", appointments: "অ্যাপয়েন্টমেন্ট",
    queue: "কিউ", prescriptions: "প্রেসক্রিপশন",
    patients: "রোগী", profile: "প্রোফাইল", settings: "সেটিংস",
    bookAppointment: "অ্যাপয়েন্টমেন্ট করুন", viewDetails: "বিস্তারিত দেখুন",
    online: "অনলাইন", offline: "অফলাইন", busy: "ব্যস্ত", vacation: "ছুটিতে",
    onBreak: "বিরতিতে", returnIn: "ফিরবেন",
    switchLang: "English",
    // Prescription
    patientInfo: "রোগীর তথ্য",
    loadFromQueue: "কিউ থেকে লোড করুন",
    todayAppointments: "আজকের অ্যাপয়েন্টমেন্ট",
    searchPatient: "রোগী খুঁজুন...",
    name: "নাম", age: "বয়স", phone: "ফোন", gender: "লিঙ্গ",
    vitals: "ভাইটালস", chiefComplaint: "মূল অভিযোগ",
    examination: "পরীক্ষা", diagnosis: "রোগ নির্ণয়",
    medicines: "ওষুধ", investigations: "পরীক্ষা-নিরীক্ষা",
    advice: "পরামর্শ", followUp: "ফলো-আপ তারিখ",
    notes: "প্রাইভেট নোট", savePrescription: "প্রেসক্রিপশন সেভ করুন",
    newPrescription: "নতুন প্রেসক্রিপশন", printSavePdf: "প্রিন্ট / PDF সেভ করুন",
    serving: "এখন দেখা হচ্ছে", waiting: "অপেক্ষারত", next: "পরবর্তী রোগী",
    skip: "বাদ দিন", markSeen: "দেখা হয়েছে", recall: "ডাকুন",
    queuePanel: "কিউ প্যানেল",
    subFree: "বিনামূল্যে (১–৫ বছর)", sub500: "৳৫০০ (৬–১০ বছর)", sub1000: "৳১০০০ (>১০ বছর)",
    // Auth / account menu
    createAccount: "অ্যাকাউন্ট তৈরি করুন", myOrders: "আমার অর্ডার",
    adminDashboard: "অ্যাডমিন ড্যাশবোর্ড", doctorDashboard: "ডাক্তার ড্যাশবোর্ড",
    userMenu: "ব্যবহারকারী", logOut: "লগআউট",
    switchToLight: "লাইট মোডে যান", switchToDark: "ডার্ক মোডে যান",
    // Dashboard chrome
    notifications: "নোটিফিকেশন", markAllRead: "সব পঠিত করুন",
    noNotifications: "কোনো নোটিফিকেশন নেই", loading: "লোড হচ্ছে...",
    roleAdmin: "অ্যাডমিন", roleDoctor: "ডাক্তার", roleAssistant: "সহকারী", rolePatient: "পেশেন্ট",
    // Dashboard nav
    liveQueue: "লাইভ কিউ", notices: "নোটিশ", availability: "সময়সূচী",
    friends: "বন্ধু", messages: "বার্তা", assistants: "সহকারী",
    myProfile: "আমার প্রোফাইল", bookings: "বুকিং", allDoctors: "সকল ডাক্তার",
    pendingApprovals: "অনুমোদন বাকি", subscriptions: "সাবস্ক্রিপশন",
    reviews: "রিভিউ", emailLogs: "ইমেইল লগ", smsLogs: "এসএমএস লগ",
    departments: "বিভাগ", specialties: "বিশেষত্ব",
    locations: "অবস্থান", banners: "ব্যানার",
    adminHub: "অ্যাডমিন হাব", advertisements: "বিজ্ঞাপন",
    prescriptionRepo: "প্রেসক্রিপশন", auditLogs: "অডিট লগ",
    dataMigration: "ডেটা মাইগ্রেশন", patientTimeline: "রোগীর টাইমলাইন",
    dataImport: "ডেটা ইম্পোর্ট",
    queueDevices: "ডিসপ্লে ডিভাইস",
    allRightsReserved: "সর্বস্বত্ব সংরক্ষিত।",
    // Login page
    signIn: "সাইন ইন", signInDesc: "আপনার ড্যাশবোর্ডে প্রবেশ করতে তথ্য দিন",
    email: "ইমেইল", password: "পাসওয়ার্ড", signingIn: "সাইন ইন হচ্ছে...",
    testCredentials: "টেস্ট ক্রেডেনশিয়াল:", notRegistered: "নিবন্ধিত নন?",
    registerAsDoctor: "ডাক্তার হিসেবে নিবন্ধন",
    loginFailed: "লগইন ব্যর্থ", invalidCredentials: "ভুল ইমেইল বা পাসওয়ার্ড।",
    // Register page
    createAnAccount: "একটি অ্যাকাউন্ট তৈরি করুন",
    registerSubtitle: "অ্যাপয়েন্টমেন্ট বুক করতে এবং শপ থেকে অর্ডার করতে যোগ দিন",
    signUp: "সাইন আপ", signUpDesc: "ফ্রি অ্যাকাউন্ট — কোনো সাবস্ক্রিপশন লাগবে না",
    fullName: "পূর্ণ নাম", fullNamePlaceholder: "আপনার পূর্ণ নাম",
    emailAddress: "ইমেইল ঠিকানা", optional: "(ঐচ্ছিক)",
    min6chars: "সর্বনিম্ন ৬ অক্ষর", creatingAccount: "অ্যাকাউন্ট তৈরি হচ্ছে...",
    alreadyHaveAccount: "ইতিমধ্যে অ্যাকাউন্ট আছে?", signInLink: "সাইন ইন",
    areYouDoctor: "আপনি কি ডাক্তার?",
    fillRequired: "অনুগ্রহ করে সব প্রয়োজনীয় তথ্য পূরণ করুন",
    passwordMin: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে",
    changePassword: "পাসওয়ার্ড পরিবর্তন", currentPassword: "বর্তমান পাসওয়ার্ড",
    newPassword: "নতুন পাসওয়ার্ড", confirmPassword: "নতুন পাসওয়ার্ড নিশ্চিত করুন",
    passwordsDoNotMatch: "পাসওয়ার্ড মিলছে না",
    passwordChanged: "পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে",
    passwordChangeFailed: "পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে",
    currentPasswordWrong: "বর্তমান পাসওয়ার্ড ভুল",
    saving: "সংরক্ষণ হচ্ছে...", saved: "সংরক্ষিত",
    forgotPassword: "পাসওয়ার্ড ভুলে গেছেন?",
    forgotPasswordDesc: "আপনার ইমেইল দিন, আমরা একটি রিসেট লিঙ্ক পাঠাব",
    sendResetLink: "রিসেট লিঙ্ক পাঠান", sending: "পাঠানো হচ্ছে...",
    resetLinkSent: "যদি এই ইমেইলে অ্যাকাউন্ট থাকে, একটি রিসেট লিঙ্ক পাঠানো হয়েছে।",
    backToLogin: "লগইনে ফিরে যান",
    resetPassword: "পাসওয়ার্ড রিসেট",
    resetPasswordDesc: "আপনার অ্যাকাউন্টের জন্য নতুন পাসওয়ার্ড নির্বাচন করুন",
    passwordResetSuccess: "পাসওয়ার্ড রিসেট হয়েছে — এখন সাইন ইন করতে পারেন",
    resetLinkInvalid: "এই রিসেট লিঙ্কটি অবৈধ বা মেয়াদোত্তীর্ণ",
    accountSettingsDesc: "আপনার অ্যাকাউন্ট এবং পাসওয়ার্ড পরিচালনা করুন",
    accountInfo: "অ্যাকাউন্ট তথ্য",
    tvDisplay: "টিভি ডিসপ্লে",
    nextPatientCalled: "পরবর্তী রোগী ডাকা হয়েছে", noWaitingPatients: "অপেক্ষমাণ রোগী নেই",
    markedSeen: "দেখা হয়েছে চিহ্নিত", patientSkipped: "রোগী বাদ দেওয়া হয়েছে",
    patientRecalled: "রোগী পুনরায় ডাকা হয়েছে", errorGeneric: "কিছু একটা ভুল হয়েছে",
    noPatientServing: "এই মুহূর্তে কোনো রোগী দেখা হচ্ছে না",
    completedToday: "আজ সম্পন্ন",
    accountCreated: "অ্যাকাউন্ট তৈরি হয়েছে!", welcomeQrx: "QRX-এ স্বাগতম।",
    registrationFailed: "নিবন্ধন ব্যর্থ",
    // Queue display
    patientQueueDisplay: "রোগীর সিরিয়াল প্রদর্শন",
    connectingToQueue: "কিউতে সংযোগ হচ্ছে...",
    queueDisplayHint: "নির্দিষ্ট ডাক্তারের কিউ দেখাতে URL-এ ?doctorId=1 যোগ করুন",
    doctorOnBreak: "ডাক্তার বিরতিতে", estimatedReturn: "ফিরে আসার সম্ভাব্য সময়:",
    pleaseWaitReturn: "অনুগ্রহ করে অপেক্ষা করুন — ডাক্তার শীঘ্রই ফিরবেন",
    noPatientCurrently: "এখন কোনো রোগী নেই", waitingQueue: "অপেক্ষমাণ কিউ",
    patientsWaitingSuffix: "জন অপেক্ষমাণ", noPatientsWaiting: "কোনো রোগী অপেক্ষমাণ নেই",
    nextUp: "পরবর্তী", autoRefresh: "প্রতি ১০ সেকেন্ডে স্বয়ংক্রিয় রিফ্রেশ", liveUpdates: "ওয়েবসকেটের মাধ্যমে লাইভ আপডেট",
    // Patient portal
    myAppointments: "আমার অ্যাপয়েন্টমেন্ট", myPrescriptions: "আমার প্রেসক্রিপশন",
    myAppointmentsDesc: "আপনার সকল অ্যাপয়েন্টমেন্ট দেখুন",
    myPrescriptionsDesc: "প্রেসক্রিপশন দেখুন এবং QR কোড স্ক্যান করুন",
    profileDesc: "ব্যক্তিগত তথ্য ও পাসওয়ার্ড আপডেট করুন",
    welcomeBack: "স্বাগতম",
    totalAppointments: "মোট অ্যাপয়েন্টমেন্ট", totalPrescriptions: "মোট প্রেসক্রিপশন",
    upcomingAppointments: "আসন্ন অ্যাপয়েন্টমেন্ট", recentPrescriptions: "সাম্প্রতিক প্রেসক্রিপশন",
    pastAppointments: "পূর্ববর্তী অ্যাপয়েন্টমেন্ট",
    noUpcomingAppointments: "কোনো আসন্ন অ্যাপয়েন্টমেন্ট নেই",
    noAppointmentsYet: "এখনো কোনো অ্যাপয়েন্টমেন্ট নেই", bookFirstAppointment: "একজন ডাক্তারের সাথে প্রথম অ্যাপয়েন্টমেন্ট করুন",
    noPrescriptions: "এখনো কোনো প্রেসক্রিপশন নেই", noPrescriptionsDesc: "ডাক্তারের দেওয়া প্রেসক্রিপশন এখানে দেখাবে",
    addPhonePrompt: "অ্যাপয়েন্টমেন্ট ও প্রেসক্রিপশন দেখতে ফোন নম্বর যোগ করুন",
    addPhoneDesc: "অ্যাপয়েন্টমেন্ট ফোন নম্বর দিয়ে যুক্ত থাকে। প্রোফাইলে যোগ করুন।",
    updateProfile: "প্রোফাইল আপডেট করুন", saveChanges: "পরিবর্তন সংরক্ষণ করুন",
    quickActions: "দ্রুত কাজ", viewAll: "সব দেখুন",
    dateOfBirth: "জন্ম তারিখ", bloodGroup: "রক্তের গ্রুপ", address: "ঠিকানা",
    selectGender: "লিঙ্গ নির্বাচন করুন", selectBloodGroup: "রক্তের গ্রুপ নির্বাচন করুন",
    showQr: "QR দেখুন", verify: "যাচাই করুন", scanToVerify: "প্রেসক্রিপশন যাচাই করতে স্ক্যান করুন",
  }
} as const;

type TKey = keyof typeof T.en;

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TKey) => string;
  isBn: boolean;
}

const LanguageContext = createContext<LangContextValue>({
  lang: "en", setLang: () => {}, t: (k) => k, isBn: false,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem("rxm_lang");
      if (saved === "bn" || saved === "en") return saved;
    } catch {}
    return "en";
  });

  // IP-based default: Bangladesh IP → Bangla, international → English.
  // Only applies when the user has not explicitly chosen a language yet.
  useEffect(() => {
    try {
      if (localStorage.getItem("rxm_lang")) return;
    } catch {}
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}api/locations/detect`)
      .then((r) => r.json())
      .then((d: { country?: string; detected?: boolean }) => {
        if (cancelled) return;
        try {
          if (localStorage.getItem("rxm_lang")) return;
        } catch {}
        // Bangladesh-focused app: default to Bangla whenever the country
        // resolves to BD — this includes the backend's uncertain fallback
        // ({ country: "BD", detected: false }). Only an explicitly resolved
        // non-BD country switches to the international English default.
        const detectedLang = d?.country === "BD" ? "bn" : "en";
        setLangState(detectedLang);
        // Persist the geo-derived default so returning visitors keep it without
        // re-detecting on every load.
        try {
          localStorage.setItem("rxm_lang", detectedLang);
        } catch {}
      })
      .catch(() => {
        if (cancelled) return;
        // Total lookup failure is an uncertain path: lean Bangla for this
        // BD-focused product, but do NOT persist so a later successful detect
        // can still correct an international visitor.
        try {
          if (localStorage.getItem("rxm_lang")) return;
        } catch {}
        setLangState("bn");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("rxm_lang", l); } catch {}
  };

  const t = (key: TKey): string => T[lang][key] ?? T.en[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, isBn: lang === "bn" }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
export { T };
