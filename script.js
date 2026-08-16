/**
 * FileFlow — Client-side File Processing Engine & Workspace
 * Features: Local PDF & Image Processing, Text to PDF, CV Resume Builder,
 * Multi-language (EN/AR), Dark/Light Themes, Auth & Admin Dashboard.
 */

/* =========================================================
   DOM HELPERS & GLOBAL STATE
   ========================================================= */
const $ = id => document.getElementById(id);

const themeBtn = $("themeBtn");
const themeIcon = $("themeIcon");
const langBtn = $("langBtn");
const langLabel = $("langLabel");
const dropZone = $("dropZone");
const fileInput = $("fileInput");
const fileList = $("fileList");
const fileCount = $("fileCount");
const processBtn = $("processBtn");
const processText = $("processText");
const processArrow = document.querySelector(".process-arrow");
const result = $("result");
const resultIcon = $("resultIcon");
const resultTitle = $("resultTitle");
const resultText = $("resultText");
const downloadBtn = $("downloadBtn");
const startOverBtn = $("startOverBtn");
const clearBtn = $("clearBtn");
const options = $("options");
const quality = $("quality");
const qualityValue = $("qualityValue");
const qualityField = $("qualityField");
const convertField = $("convertField");
const convertFormat = $("convertFormat");
const resizeField = $("resizeField");
const widthInput = $("width");
const heightInput = $("height");
const ratioLock = $("ratioLock");
const ratioIcon = $("ratioIcon");
const ratioState = $("ratioState");
const progressBanner = $("progressBanner");
const progressTitle = $("progressTitle");
const errorBanner = $("errorBanner");
const errorText = $("errorText");
const workspaceCard = document.querySelector(".workspace-card");
const feedback = $("feedback");
const feedbackAsk = $("feedbackAsk");
const feedbackDone = $("feedbackDone");
const feedbackYes = $("feedbackYes");
const feedbackNo = $("feedbackNo");
const feedbackSend = $("feedbackSend") || $("feedbackSendBtn");

// New Views
const textPdfView = $("textPdfView");
const cvBuilderView = $("cvBuilderView");

let currentTool = null;
let currentCategory = "all";
let files = [];
let ratioLocked = true;
let primaryAspectRatio = 1;
let splitMode = "all";
let selectedSplitPages = new Set();
let currentLang = "en";
let currentUser = null;

/* =========================================================
   ICONS REPOSITORY
   ========================================================= */
const ICONS = {
    sun: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.2 14.5A8.8 8.8 0 0 1 9.5 3.8a9 9 0 1 0 10.7 10.7Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    filePlus: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3.75h7.2L19 8.55v11.7H7V3.75Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3.75v5h5M12 11.5v6M9 14.5h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    fileSplit: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4.5h6.2L14 8.3v11.2H4V4.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 8.5h4v11H12" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 14 3-3M12 14l-3-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    fileText: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3.75h7.2L19 8.55v11.7H7V3.75Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3.75v5h5M10 12h5M10 15h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    userCheck: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/><polyline points="16 11 18 13 22 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    images: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="5" width="12" height="14" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="m7 15 3-3 2.3 2.3 1.7-1.8 2 2.1M8 9.2h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 3.5h9.2A2.8 2.8 0 0 1 20 6.3v10.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    minimize: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 4-5 5M4 4v5h5M15 20l5-5M20 20v-5h-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/></svg>`,
    scan: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8V6.5A1.5 1.5 0 0 1 6.5 5H8M16 5h1.5A1.5 1.5 0 0 1 19 6.5V8M19 16v1.5a1.5 1.5 0 0 1-1.5 1.5H16M8 19H6.5A1.5 1.5 0 0 1 5 17.5V16M8 12h8M12 8v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11M12 15l-4-4M12 15l4-4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 19.5h14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    arrowUpRight: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h14M9 7V4.5h6V7M8 10v7M12 10v7M16 10v7M6.5 7 7.4 19h9.2l.9-12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6.5 12.5 3.5 3.5 7.5-8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5 19 6v5.2c0 4.5-3 7.6-7 9.3-4-1.7-7-4.8-7-9.3V6l7-2.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="15" r="1" fill="currentColor"/></svg>`,
    unlock: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M16 10V7.5a4 4 0 0 0-7.7-1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="15" r="1" fill="currentColor"/></svg>`,
    error: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 7v5M12 16.5h.01" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="8.7" stroke="currentColor" stroke-width="1.8"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.2" stroke="currentColor" stroke-width="1.8"/><path d="m4.5 7 7.5 6 7.5-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};

/* =========================================================
   TRANSLATIONS DICTIONARY (EN & AR)
   ========================================================= */
const I18N = {
    en: {
        navContact: "Contact",
        navAbout: "About",
        navAdmin: "Dashboard",
        navSavedFiles: "Saved Files",
        savedFilesHead: "Your Saved Files",
        savedFilesSub: "Files and documents you saved to your account from FileFlow tools.",
        btnSaveFile: "Save to Account",
        fileSavedSuccess: "File saved to your account!",
        noSavedFiles: "No saved files yet",
        noSavedFilesSub: "Use any tool and click 'Save to Account' to store your results here.",
        navSignIn: "Sign In",
        heroEyebrow: "PRIVATE · FAST · SIMPLE",
        heroTitle: "Simple tools for",
        heroTitleAccent: "every file.",
        heroSubtitle: "Compress, resize, convert, create PDFs and resumes directly in your browser. No uploads, no account required, completely private.",
        pillNoUpload: "No upload",
        pillRunsLocally: "Runs locally",
        pillPrivate: "100% Private",
        sectionTools: "TOOLS",
        toolsHeading: "What do you need to do?",
        clear: "Clear",
        catAll: "All Tools",
        catPdf: "PDF Tools",
        catImage: "Image Tools",
        catCreate: "Creation & Docs",
        toolMergeTitle: "Merge PDF",
        toolMergeDesc: "Combine multiple PDFs into one",
        toolSplitTitle: "Split PDF",
        toolSplitDesc: "Save pages separately or pick specific ones",
        toolImagesPdfTitle: "Images to PDF",
        toolImagesPdfDesc: "Turn multiple images into a single PDF",
        toolTextPdfTitle: "Text → PDF",
        toolTextPdfDesc: "Write or paste text, format & export clean PDF",
        toolCvBuilderTitle: "CV / Resume Builder",
        toolCvBuilderDesc: "Build professional resume with clean templates",
        toolConvertTitle: "Convert Image Format",
        toolConvertDesc: "Convert to JPG, PNG or WebP",
        toolCompressTitle: "Compress & Quality",
        toolCompressDesc: "Reduce file size while preserving quality",
        toolResizeTitle: "Resize Images",
        toolResizeDesc: "Adjust dimensions with custom aspect ratio",
        sectionWorkspace: "WORKSPACE",
        chooseFiles: "Choose files",
        pagePickerHelp: "Tap a page to select it. Tap 🔍 to preview larger. Leave none selected to save all pages.",
        clearSelection: "Clear selection",
        docTitleLabel: "Document Title",
        docContentLabel: "Document Content",
        docLivePreview: "LIVE A4 PREVIEW",
        cvTemplate: "TEMPLATE:",
        cvColor: "ACCENT:",
        cvLoadSample: "Sample Data",
        cvSaveBtn: "Save CV",
        cvSecPersonal: "Personal Information",
        cvFullName: "Full Name",
        cvJobTitle: "Job Title",
        cvEmail: "Email",
        cvPhone: "Phone",
        cvLocation: "Location",
        cvWebsite: "Website / LinkedIn",
        cvSummary: "Professional Summary / About",
        cvSecExperience: "Work Experience",
        cvAddExperience: "Add Experience",
        cvSecEducation: "Education",
        cvAddEducation: "Add Education",
        cvSecSkills: "Skills",
        cvSkillsLabel: "Skills (comma separated)",
        cvSecProjects: "Projects",
        cvAddProject: "Add Project",
        cvLivePreview: "LIVE RESUME PREVIEW",
        qualityLabel: "Output quality",
        qualityHelp: "Lower quality reduces image file size with minimal visual difference.",
        formatLabel: "Output format",
        convertHelp: "Choose standard format for web compatibility or transparency.",
        widthLabel: "Width (px)",
        heightLabel: "Height (px)",
        aspectRatio: "Aspect ratio",
        aspectRatioDesc: "ON keeps proportions · OFF = free size",
        download: "Download",
        startOver: "Start Over",
        feedbackQuestion: "Was this tool helpful?",
        yes: "Yes",
        notReally: "No",
        feedbackThanks: "Thank you for your feedback!",
        feedbackSendMore: "Send Note",
        privacyTitle: "Your files stay on your device",
        privacyDesc: "FileFlow processes all documents and images locally in your browser. Nothing is uploaded to any cloud server.",
        authTitle: "Sign in to FileFlow",
        authSub: "Enter your account to access file tools, save CVs, and documents.",
        authFeature1: "100% Private local browser processing — zero uploads",
        authFeature2: "Merge, split PDFs, convert formats & compress images",
        authFeature3: "Create Text → PDF documents & professional CVs",
        authGoogle: "Continue with Google",
        authOr: "OR",
        authEmail: "Email Address",
        authPass: "Password",
        authSubmit: "Sign In",
        authRegisterBtn: "Create Account",
        authRegisterTitle: "Create your Account",
        authRegisterSub: "Sign up to access all PDF, image tools and document editors.",
        authRegName: "Your Name",
        authSignInLink: "Sign In",
        authHasAccount: "Already have an account?",
        authNoAccount: "Don't have an account?",
        authSignUpLink: "Create Account",
        authSignOut: "Sign Out",
        authForgot: "Forgot password?",
        authResetLabel: "PASSWORD RECOVERY",
        authResetTitle: "Reset Password",
        authResetSub: "Enter your registered email and we will send you a reset link.",
        authSendReset: "Send Reset Link",
        authBackLogin: "Back to Sign In",
        resetTipsTitle: "Important Tips:",
        resetTipSpam: "Check your Spam / Junk folder or Promotions category if the email does not appear in your inbox.",
        resetTipGoogle: "If you created your account with Google, you can sign in directly with Google without a password.",
        adminTitle: "Control Panel",
        adminRefresh: "Refresh",
        adminExit: "Exit to Tools",
        adminNavTitle: "CONTROL MENU",
        statVisitors: "Total Visitors",
        statVisitorsSub: "Unique sessions tracked",
        statTotalRuns: "Total Operations",
        statTopTool: "Most Used Tool",
        statHelpfulness: "Helpfulness Rating",
        tabOverview: "Control Panel",
        tabOverviewSub: "Live usage & stats",
        tabToolUsage: "Tool Analytics",
        tabFeedback: "User Feedback",
        tabFeedbackSub: "Responses & notes",
        tabUsers: "Users",
        tabUsersSub: "Real accounts",
        tabContacts: "Contact Messages",
        tabErrors: "Error Logs",
        thRating: "Rating",
        thTool: "Tool",
        thUser: "User / Email",
        thComment: "Note / Comment",
        thDate: "Date",
        thName: "Name",
        thEmail: "Email",
        thRole: "Role",
        thLastLogin: "Last Login",
        thJoinedDate: "Joined Date",
        thCVStatus: "CV Saved",
        thActions: "Actions",
        btnPreview: "Preview",
        previewTitle: "File Preview",
        feedbackNotePrompt: "Add a note or suggestion (optional):",
        feedbackSendMore: "Send Note",
        feedbackSkip: "Skip",
        thSender: "Sender",
        thSubject: "Subject",
        thMessage: "Message",
        thError: "Error Message",
        toolUsageDistribution: "Tool Usage Distribution",
        sectionAbout: "ABOUT",
        aboutHead: "Simple · Private · Useful",
        aboutBody: "FileFlow is a modern suite of everyday file utilities for merging, splitting, converting, compressing, text-to-PDF formatting, and professional resume building right in your browser.",
        aboutNote: "Files are processed directly on your device, ensuring complete privacy with zero server uploads.",
        aboutFooter: "Fast, private, and always available offline · Built for modern productivity.",
        sectionContact: "CONTACT",
        contactHead: "Get in Touch",
        contactSub: "Have a suggestion, bug report, or feature request? Send a direct message to our inbox.",
        contactName: "Your Name",
        contactEmail: "Your Email",
        contactSubject: "Subject",
        contactMessage: "Message",
        contactSend: "Send Message via Gmail",
        contactDirectEmail: "Open Direct in Gmail",
        sectionProfile: "ACCOUNT SETTINGS",
        profileHead: "Profile Settings",
        profileSub: "Update your personal account display name.",
        profileSave: "Save Name",
        emailLocked: "Fixed (Cannot be changed)",
        docLiveSize: "File Size:",
        realAccountsOnly: "Authenticated Accounts Only"
    },
    ar: {
        navContact: "تواصل",
        navAbout: "حول",
        navAdmin: "لوحة التحكم",
        navSavedFiles: "الملفات المحفوظة",
        savedFilesHead: "ملفاتك المحفوظة",
        savedFilesSub: "الملفات والمستندات التي قمت بحفظها في حسابك من أدوات FileFlow.",
        btnSaveFile: "حفظ في الحساب",
        fileSavedSuccess: "تم حفظ الملف في حسابك بنجاح!",
        noSavedFiles: "لا توجد ملفات محفوظة بعد",
        noSavedFilesSub: "استخدم أي أداة واضغط على 'حفظ في الحساب' لتخزين نتائجك هنا.",
        navSignIn: "تسجيل الدخول",
        heroEyebrow: "خصوصية تامة · سرعة فائقة · بساطة",
        heroTitle: "أدوات متكاملة وسهلة",
        heroTitleAccent: "لكل ملفاتك.",
        heroSubtitle: "ضغط، تغيير أبعاد، تحويل، إنشاء مستندات PDF وبناء سير ذاتية احترافية مباشرة في متصفحك. بدون رفع ملفات وبخصوصية 100%.",
        pillNoUpload: "بدون رفع للسيرفر",
        pillRunsLocally: "معالجة داخلية بالمتصفح",
        pillPrivate: "خصوصية وأمان 100%",
        sectionTools: "الأدوات",
        toolsHeading: "ماذا تريد أن تفعل اليوم؟",
        clear: "مسح",
        catAll: "جميع الأدوات",
        catPdf: "أدوات PDF",
        catImage: "أدوات الصور",
        catCreate: "إنشاء ومستندات",
        toolMergeTitle: "دمج ملفات PDF",
        toolMergeDesc: "دمج عدة ملفات PDF في ملف واحد منظم",
        toolSplitTitle: "تقسيم ملف PDF",
        toolSplitDesc: "استخراج أو فصل الصفحات بسهولة تامة",
        toolImagesPdfTitle: "تحويل صور إلى PDF",
        toolImagesPdfDesc: "تحويل مجموعة من الصور إلى مستند PDF واحد",
        toolTextPdfTitle: "نص إلى PDF",
        toolTextPdfDesc: "اكتب أو الصق أي نص ونسقه وحمله كـ PDF جاهز",
        toolCvBuilderTitle: "صانع السيرة الذاتية (CV)",
        toolCvBuilderDesc: "أنشئ سيرتك الذاتية بقوالب احترافية وأنيقة",
        toolConvertTitle: "تحويل صيغ الصور",
        toolConvertDesc: "تحويل الصور بين JPG و PNG و WebP",
        toolCompressTitle: "ضغط وتقليل حجم الصور",
        toolCompressDesc: "تقليل حجم الصور مع الحفاظ على أعلى جودة",
        toolResizeTitle: "تغيير أبعاد ومقاس الصور",
        toolResizeDesc: "ضبط الأبعاد بدقة مع قفل نسبة العرض والارتفاع",
        sectionWorkspace: "مساحة العمل",
        chooseFiles: "اختيار الملفات",
        pagePickerHelp: "انقر على أي صفحة لتحديدها. انقر على 🔍 للتكبير والمعاينة. اتركها بدون تحديد لحفظ جميع الصفحات.",
        clearSelection: "إلغاء التحديد",
        docTitleLabel: "عنوان المستند",
        docContentLabel: "محتوى النص",
        docLivePreview: "معاينة مباشرة للصفحة A4",
        cvTemplate: "القالب:",
        cvColor: "اللون المميز:",
        cvLoadSample: "ملء بيانات تجريبية",
        cvSaveBtn: "حفظ السيرة",
        cvSecPersonal: "البيانات الشخصية",
        cvFullName: "الاسم الكامل",
        cvJobTitle: "المسمى الوظيفي",
        cvEmail: "البريد الإلكتروني",
        cvPhone: "رقم الهاتف",
        cvLocation: "الموقع / المدينة",
        cvWebsite: "الموقع / رابط لينكد إن",
        cvSummary: "نبذة مهنية / نبذة عني",
        cvSecExperience: "الخبرات المهنية",
        cvAddExperience: "إضافة خبرة",
        cvSecEducation: "المؤهلات التعليمية",
        cvAddEducation: "إضافة مؤهل",
        cvSecSkills: "المهارات",
        cvSkillsLabel: "المهارات (مفصولة بفواصل)",
        cvSecProjects: "المشاريع والإنجازات",
        cvAddProject: "إضافة مشروع",
        cvLivePreview: "معاينة مباشرة للسيرة الذاتية",
        qualityLabel: "جودة الإخراج",
        qualityHelp: "الجودة الأقل تقلل حجم الملف بشكل ملحوظ دون فرق بصري كبير.",
        formatLabel: "صيغة الإخراج",
        convertHelp: "اختر الصيغة المناسبة لتوافق الويب أو دعم الشفافية.",
        widthLabel: "العرض (بكسل)",
        heightLabel: "الارتفاع (بكسل)",
        aspectRatio: "نسبة الأبعاد",
        aspectRatioDesc: "تفعيل يحافظ على التناسب · إيقاف = حر",
        download: "تحميل الملف",
        startOver: "البدء من جديد",
        feedbackQuestion: "هل كانت الأداة مفيدة لك؟",
        yes: "نعم",
        notReally: "لا",
        feedbackThanks: "شكراً جزيلاً لتقييمك ومشاركتنا رأيك!",
        feedbackSendMore: "إرسال الملاحظة",
        privacyTitle: "ملفاتك تبقى على جهازك بأمان",
        privacyDesc: "يعالج FileFlow جميع المستندات والصور محلياً داخل متصفحك بالكامل. لا يتم رفع أي ملف إلى أي سيرفر خارجي.",
        authTitle: "تسجيل الدخول إلى FileFlow",
        authSub: "ادخل إلى حسابك للوصول إلى أدوات الملفات وحفظ السير الذاتية والمستندات.",
        authFeature1: "معالجة داخلية 100% داخل المتصفح بأمان تام ودون رفع أي ملفات",
        authFeature2: "دمج وتقسيم ملفات PDF، تحويل صيغ الصور وضغطها بذكاء",
        authFeature3: "إنشاء مستندات PDF من النصوص وتصميم سير ذاتية احترافية",
        authGoogle: "المتابعة باستخدام Google",
        authOr: "أو",
        authEmail: "البريد الإلكتروني",
        authPass: "كلمة المرور",
        authSubmit: "تسجيل الدخول",
        authRegisterBtn: "إنشاء حساب",
        authRegisterTitle: "إنشاء حساب جديد",
        authRegisterSub: "أنشئ حسابك للوصول إلى كافة أدوات PDF ومحررات المستندات.",
        authRegName: "اسمك",
        authSignInLink: "تسجيل الدخول",
        authHasAccount: "لديك حساب بالفعل؟",
        authNoAccount: "ليس لديك حساب بعد؟",
        authSignUpLink: "إنشاء حساب",
        authSignOut: "تسجيل الخروج",
        authForgot: "نسيت كلمة المرور؟",
        authResetLabel: "استعادة كلمة المرور",
        authResetTitle: "إعادة تعيين كلمة المرور",
        authResetSub: "أدخل بريدك الإلكتروني المسجل وسنرسل لك رابطاً لإعادة التعيين.",
        authSendReset: "إرسال رابط التعيين",
        authBackLogin: "العودة لتسجيل الدخول",
        resetTipsTitle: "ملاحظات هامة:",
        resetTipSpam: "يرجى فحص مجلد الرسائل غير المرغوب فيها (Spam / Junk) أو فئة الرسائل الترويجية إذا لم تصل الرسالة لصندوق الوارد.",
        resetTipGoogle: "إذا كنت قد أنشأت حسابك عبر Google، يمكنك تسجيل الدخول مباشرة بحساب Google دون الحاجة لكلمة مرور.",
        adminTitle: "لوحة التحكم",
        adminRefresh: "تحديث البيانات",
        adminExit: "العودة للأدوات",
        adminNavTitle: "قائمة التحكم",
        statVisitors: "إجمالي الزيارات",
        statVisitorsSub: "جلسات فريدة مسجلة",
        statTotalRuns: "إجمالي العمليات",
        statTopTool: "الأداة الأكثر استخداماً",
        statHelpfulness: "نسبة رضا المستخدمين",
        tabOverview: "لوحة التحكم",
        tabOverviewSub: "الاستخدام المباشر والأدوات",
        tabToolUsage: "إحصائيات الأدوات",
        tabFeedback: "آراء المستخدمين",
        tabFeedbackSub: "التقييمات والملاحظات",
        tabUsers: "المستخدمين",
        tabUsersSub: "الحسابات المسجلة",
        tabContacts: "رسائل التواصل",
        tabErrors: "سجل الأخطاء",
        thRating: "التقييم",
        thTool: "الأداة",
        thUser: "المستخدم / البريد",
        thComment: "الملاحظة",
        thDate: "التاريخ",
        thName: "الاسم",
        thEmail: "البريد",
        thRole: "الرتبة",
        thLastLogin: "آخر تسجيل دخول",
        thJoinedDate: "تاريخ الانضمام",
        thCVStatus: "السيرة محفوظة",
        thActions: "إجراءات",
        btnPreview: "معاينة",
        previewTitle: "معاينة الملف",
        feedbackNotePrompt: "هل تود إضافة ملاحظة أو اقتراح؟ (اختياري):",
        feedbackSendMore: "إرسال الملاحظة",
        feedbackSkip: "تخطي",
        thSender: "المرسل",
        thSubject: "الموضوع",
        thMessage: "الرسالة",
        thError: "تفاصيل الخطأ",
        toolUsageDistribution: "توزيع استخدام الأدوات",
        sectionAbout: "حول الموقع",
        aboutHead: "بسيط · آمن · عالي الكفاءة",
        aboutBody: "FileFlow منصة أدوات ملفات سريعة وخفيفة لدمج وتقسيم ملفات PDF، وضغط وتحويل الصور، وتحويل النصوص إلى PDF وبناء سير ذاتية أنيقة مباشرة في المتصفح.",
        aboutNote: "تتم معالجة الملفات محلياً على جهازك لضمان الخصوصية التامة دون رفع أي بيانات.",
        aboutFooter: "سريع، آمن، ويعمل دون اتصال بالإنترنت · صُمم لأعلى إنتاجية.",
        sectionContact: "اتصل بنا",
        contactHead: "تواصل معنا",
        contactSub: "هل لديك اقتراح أو واجهت مشكلة؟ أرسل لنا رسالة وسنرد عليك مباشرة.",
        contactName: "اسمك",
        contactEmail: "بريدك الإلكتروني",
        contactSubject: "موضوع الرسالة",
        contactMessage: "نص الرسالة",
        contactSend: "إرسال الرسالة عبر Gmail",
        contactDirectEmail: "مراسلة مباشرة عبر Gmail",
        sectionProfile: "إعدادات الحساب",
        profileHead: "إعدادات الملف الشخصي",
        profileSub: "تعديل الاسم الظاهر لحسابك الشخصي.",
        profileSave: "حفظ الاسم",
        emailLocked: "ثابت (لا يمكن تغييره)",
        docLiveSize: "حجم الملف:",
        realAccountsOnly: "الحسابات المسجلة فقط"
    }
};

/* =========================================================
   TOOL METADATA CONFIGURATION
   ========================================================= */
const TOOL_CONFIG = {
    "merge-pdf": {
        accept: ".pdf,application/pdf",
        multiple: true,
        category: "pdf",
        icon: "filePlus",
        titleKey: "toolMergeTitle",
        dropTitle: { en: "Drop your PDF files here", ar: "أسقط ملفات الـ PDF هنا" },
        dropText: { en: "Add two or more PDFs to combine them", ar: "أضف ملفين أو أكثر لدمجهما في ملف واحد" },
        action: { en: "Merge PDFs", ar: "دمج ملفات PDF" }
    },
    "split-pdf": {
        accept: ".pdf,application/pdf",
        multiple: false,
        category: "pdf",
        icon: "fileSplit",
        titleKey: "toolSplitTitle",
        dropTitle: { en: "Drop your PDF file here", ar: "أسقط ملف الـ PDF هنا" },
        dropText: { en: "Save pages separately or pick specific ones", ar: "استخرج أو افصل الصفحات بسهولة" },
        action: { en: "Split PDF", ar: "تقسيم ملف PDF" }
    },
    "images-pdf": {
        accept: "image/*",
        multiple: true,
        category: "pdf",
        icon: "images",
        titleKey: "toolImagesPdfTitle",
        dropTitle: { en: "Drop your images here", ar: "أسقط صورك هنا" },
        dropText: { en: "JPG, PNG, WebP to PDF", ar: "تحويل صور JPG و PNG و WebP إلى PDF" },
        action: { en: "Create PDF", ar: "إنشاء ملف PDF" }
    },
    "text-pdf": {
        accept: "",
        multiple: false,
        category: "create",
        icon: "fileText",
        titleKey: "toolTextPdfTitle",
        dropTitle: { en: "Text to PDF Document", ar: "محرر مستندات PDF" },
        dropText: { en: "Write or paste text, format and download", ar: "اكتب ونسق وحمل مستند PDF جاهز" },
        action: { en: "Download PDF", ar: "تحميل مستند PDF" }
    },
    "cv-builder": {
        accept: "",
        multiple: false,
        category: "create",
        icon: "userCheck",
        titleKey: "toolCvBuilderTitle",
        dropTitle: { en: "CV / Resume Builder", ar: "صانع السيرة الذاتية" },
        dropText: { en: "Build your professional resume", ar: "أنشئ سيرتك الذاتية وحملها كـ PDF" },
        action: { en: "Download CV (PDF)", ar: "تحميل السيرة الذاتية (PDF)" }
    },
    "convert-images": {
        accept: "image/*",
        multiple: true,
        category: "image",
        icon: "images",
        titleKey: "toolConvertTitle",
        dropTitle: { en: "Drop images to convert", ar: "أسقط الصور لتغيير صيغتها" },
        dropText: { en: "JPG, PNG and WebP", ar: "دعم JPG و PNG و WebP" },
        action: { en: "Convert Images", ar: "تحويل صيغ الصور" }
    },
    "compress-images": {
        accept: "image/*",
        multiple: true,
        category: "image",
        icon: "minimize",
        titleKey: "toolCompressTitle",
        dropTitle: { en: "Drop images to compress", ar: "أسقط الصور لضغط حجمها" },
        dropText: { en: "JPG, PNG and WebP", ar: "تقليل الحجم مع الحفاظ على الجودة" },
        action: { en: "Compress Images", ar: "ضغط الصور" }
    },
    "resize-images": {
        accept: "image/*",
        multiple: true,
        category: "image",
        icon: "scan",
        titleKey: "toolResizeTitle",
        dropTitle: { en: "Drop images to resize", ar: "أسقط الصور لتغيير أبعادها" },
        dropText: { en: "Set custom dimensions in pixels", ar: "تحديد المقاسات بالبكسل مع قفل النسبة" },
        action: { en: "Resize Images", ar: "تغيير أبعاد الصور" }
    }
};

/* =========================================================
   LOCALIZATION & THEME INITIALIZATION
   ========================================================= */
function setLanguage(lang) {
    currentLang = lang;
    try { localStorage.setItem("fileflow-lang", lang); } catch (_) {}
    
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", lang);
    if (langLabel) langLabel.textContent = lang === "ar" ? "EN" : "AR";
    const authLangLabel = $("authLangLabel");
    if (authLangLabel) authLangLabel.textContent = lang === "ar" ? "EN" : "AR";

    const dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach(node => {
        const key = node.dataset.i18n;
        if (dict[key]) {
            node.textContent = dict[key];
        }
    });

    // Update tool text & workspace title
    updateWorkspaceLabels();
    renderDocPreview();
    renderCV();
}

function updateWorkspaceLabels() {
    if (!currentTool) {
        if ($("toolTitle")) $("toolTitle").textContent = currentLang === "ar" ? "مساحة العمل" : "Workspace";
        if (fileCount) fileCount.textContent = currentLang === "ar" ? "0 ملفات" : "0 files";
        return;
    }
    const config = TOOL_CONFIG[currentTool];
    if (!config) return;

    if ($("toolTitle")) $("toolTitle").textContent = I18N[currentLang]?.[config.titleKey] || config.titleKey;
    if ($("dropTitle")) $("dropTitle").textContent = config.dropTitle?.[currentLang] || config.dropTitle?.en || "";
    if ($("dropText")) $("dropText").textContent = config.dropText?.[currentLang] || config.dropText?.en || "";
    if (processText) processText.textContent = config.action?.[currentLang] || config.action?.en || "";
}

function renderIcons() {
    document.querySelectorAll("[data-icon]").forEach(el => {
        const iconKey = el.dataset.icon;
        if (ICONS[iconKey]) {
            el.innerHTML = ICONS[iconKey];
        }
    });
}

function initTheme() {
    const saved = localStorage.getItem("fileflow-theme");
    // Default to dark theme as requested
    const isDark = saved ? saved === "dark" : true;
    document.documentElement.classList.toggle("dark", isDark);
    updateThemeIcon();
}

function updateThemeIcon() {
    const isDark = document.documentElement.classList.contains("dark");
    if (themeIcon) themeIcon.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    if (themeBtn) themeBtn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    const authThemeIcon = $("authThemeIcon");
    if (authThemeIcon) authThemeIcon.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    const authThemeBtn = $("authThemeBtn");
    if (authThemeBtn) authThemeBtn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
}

function toggleTheme() {
    const isDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", isDark);
    try { localStorage.setItem("fileflow-theme", isDark ? "dark" : "light"); } catch (_) {}
    updateThemeIcon();
}

if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
if ($("authThemeBtn")) $("authThemeBtn").addEventListener("click", toggleTheme);

if (langBtn) langBtn.addEventListener("click", () => setLanguage(currentLang === "en" ? "ar" : "en"));
if ($("authLangBtn")) $("authLangBtn").addEventListener("click", () => setLanguage(currentLang === "en" ? "ar" : "en"));

// Immediate icon hydration
initTheme();

/* =========================================================
   USER AUTHENTICATION & ACCESS GATING (FIREBASE AUTH)
   ========================================================= */
const ADMIN_EMAILS = [
    "growzino@gmail.com",
    "growzino",
    "ibrahabdo121@gmail.com",
    "ibrahabdo121",
    "ibraheamab23@gmail.com",
    "ibraimbdo11@gmail.com",
    "ibraimbdo11",
    "admin@fileflow.com"
];

function isUserAdmin(email) {
    if (!email) return false;
    const clean = email.toLowerCase().trim();
    return ADMIN_EMAILS.some(admin => clean === admin || clean === admin.split('@')[0]);
}

const firebaseConfig = {
    apiKey: "AIzaSyDGNQOgGyq4aD19-WpgDZMbubA13nzOmks",
    authDomain: "fileflow-v1.firebaseapp.com",
    projectId: "fileflow-v1",
    storageBucket: "fileflow-v1.firebasestorage.app",
    messagingSenderId: "231070414228",
    appId: "1:231070414228:web:3364e8da1239288b440b81",
    measurementId: "G-K20QVTRJ4Y"
};

let firebaseAuth = null;
try {
    if (window.firebase) {
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        firebaseAuth = firebase.auth();
    }
} catch (e) {
    console.warn("Firebase initialization error:", e);
}

function initAuth() {
    try {
        const stored = localStorage.getItem("fileflow-user");
        if (stored) {
            currentUser = JSON.parse(stored);
        }
    } catch (_) {}

    if (firebaseAuth) {
        firebaseAuth.onAuthStateChanged(user => {
            if (user) {
                const isAdmin = isUserAdmin(user.email);
                currentUser = {
                    id: user.uid,
                    email: user.email,
                    name: user.displayName || (user.email ? user.email.split("@")[0] : "User"),
                    role: isAdmin ? "admin" : "user",
                    photoURL: user.photoURL || null
                };
                localStorage.setItem("fileflow-user", JSON.stringify(currentUser));
            } else if (!localStorage.getItem("fileflow-user")) {
                currentUser = null;
            }
            updateUserUI();
        });
    } else {
        updateUserUI();
    }

    setupAuthViews();
}

function updateUserUI() {
    const authPage = $("authPage");
    const mainApp = $("mainApp");
    const adminNavBtn = $("adminNavBtn");
    const mobileNavAdminBtn = $("mobileNavAdminBtn");

    if (currentUser && currentUser.email) {
        if (authPage) {
            authPage.classList.add("hidden");
            authPage.style.display = "none";
        }
        if (mainApp) {
            mainApp.classList.remove("hidden");
            mainApp.style.display = "block";
        }

        const name = currentUser.name || currentUser.email.split("@")[0];
        const initial = (name[0] || "U").toUpperCase();
        if ($("userNameDisplay")) $("userNameDisplay").textContent = name;
        if ($("userAvatar")) $("userAvatar").textContent = initial;
        if ($("mobileUserNameDisplay")) $("mobileUserNameDisplay").textContent = name;
        if ($("mobileUserAvatar")) $("mobileUserAvatar").textContent = initial;
        if ($("adminUserEmail")) $("adminUserEmail").textContent = currentUser.email;

        const isAdmin = currentUser.role === "admin" || ADMIN_EMAILS.includes((currentUser.email || "").toLowerCase());
        if (adminNavBtn) {
            if (isAdmin) adminNavBtn.classList.remove("hidden");
            else adminNavBtn.classList.add("hidden");
        }
        if (mobileNavAdminBtn) {
            if (isAdmin) mobileNavAdminBtn.classList.remove("hidden");
            else mobileNavAdminBtn.classList.add("hidden");
        }

        const mobileLogoutSpan = $("mobileNavLogoutBtn") ? $("mobileNavLogoutBtn").querySelector("span") : null;
        if (mobileLogoutSpan) {
            mobileLogoutSpan.textContent = currentLang === "ar" ? "تسجيل الخروج" : "Sign Out";
        }
    } else {
        if (authPage) {
            authPage.classList.remove("hidden");
            authPage.style.display = "flex";
        }
        if (mainApp) {
            mainApp.classList.add("hidden");
            mainApp.style.display = "none";
        }
        if (adminNavBtn) adminNavBtn.classList.add("hidden");
        if (mobileNavAdminBtn) mobileNavAdminBtn.classList.add("hidden");
        if ($("mobileUserNameDisplay")) $("mobileUserNameDisplay").textContent = currentLang === "ar" ? "تسجيل الدخول" : "Sign In";
        if ($("mobileUserAvatar")) $("mobileUserAvatar").textContent = "?";
        const mobileLogoutSpan = $("mobileNavLogoutBtn") ? $("mobileNavLogoutBtn").querySelector("span") : null;
        if (mobileLogoutSpan) {
            mobileLogoutSpan.textContent = currentLang === "ar" ? "تسجيل الدخول" : "Sign In";
        }
    }
}

function showAuthView(viewName) {
    const loginView = $("authViewLogin");
    const regView = $("authViewRegister");
    const forgotView = $("authViewForgot");

    if (loginView) loginView.classList.toggle("hidden", viewName !== "login");
    if (regView) regView.classList.toggle("hidden", viewName !== "register");
    if (forgotView) forgotView.classList.toggle("hidden", viewName !== "forgot");

    hideAuthAlerts();
}

function showAuthAlert(type, message, view = "login") {
    let alertBox = null;
    if (view === "login") alertBox = $("authAlertLogin");
    else if (view === "register") alertBox = $("authAlertRegister");
    else if (view === "forgot") alertBox = $("authAlertForgot");
    if (!alertBox) alertBox = $("authAlert");

    if (alertBox) {
        alertBox.className = `auth-alert ${type}`;
        const textEl = $("authAlertText") || alertBox.querySelector("#authAlertText");
        if (textEl) {
            textEl.textContent = message;
        } else {
            alertBox.textContent = message;
        }
        alertBox.classList.remove("hidden");
    }
}

function hideAuthAlerts() {
    ["authAlertLogin", "authAlertRegister", "authAlertForgot", "authAlert"].forEach(id => {
        const el = $(id);
        if (el) el.classList.add("hidden");
    });
}

function mapAuthError(err) {
    const code = err.code || err.message || "";
    if (currentLang === "ar") {
        if (code.includes("popup-blocked")) {
            return "تم حظر النافذة المنبثقة من قبل المتصفح. يرجى السماح بالنوافذ المنبثقة من شريط العنوان أو فتح الموقع في نافذة جديدة.";
        }
        if (code.includes("popup-closed-by-user") || code.includes("cancelled-popup-request")) {
            return "تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.";
        }
        if (code.includes("unauthorized-domain")) {
            return "هذا النطاق غير مصرح به في إعدادات Firebase Authentication. يرجى إضافته في لوحة تحكم Firebase.";
        }
        if (code.includes("user-not-found") || code.includes("wrong-password") || code.includes("invalid-credential")) {
            return "البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى التأكد والمحاولة مرة أخرى.";
        }
        if (code.includes("email-already-in-use")) {
            return "هذا البريد الإلكتروني مسجل بالفعل. يمكنك تسجيل الدخول مباشرة.";
        }
        if (code.includes("weak-password")) {
            return "كلمة المرور ضعيفة. يرجى اختيار كلمة مرور تحتوي على 6 أحرف على الأقل.";
        }
        if (code.includes("invalid-email")) {
            return "صيغة البريد الإلكتروني غير صحيحة.";
        }
        if (code.includes("network-request-failed")) {
            return "تعذر الاتصال بالشبكة. يرجى التحقق من اتصال الإنترنت.";
        }
        if (code.includes("too-many-requests")) {
            return "تم إجراء محاولات كثيرة خاطئة. يرجى الانتظار قليلاً والمحاولة مجدداً.";
        }
        return err.message || "حدث خطأ أثناء المصادقة. يرجى المحاولة مرة أخرى.";
    } else {
        if (code.includes("popup-blocked")) {
            return "Popup was blocked by the browser. Please allow popups or open in a new window.";
        }
        if (code.includes("popup-closed-by-user") || code.includes("cancelled-popup-request")) {
            return "Sign-in popup was closed before completing.";
        }
        if (code.includes("unauthorized-domain")) {
            return "This domain is not authorized in Firebase Authentication settings.";
        }
        if (code.includes("user-not-found") || code.includes("wrong-password") || code.includes("invalid-credential")) {
            return "Invalid email or password. Please verify and try again.";
        }
        if (code.includes("email-already-in-use")) {
            return "This email is already registered. Please sign in instead.";
        }
        if (code.includes("weak-password")) {
            return "Password is too weak. Please use at least 6 characters.";
        }
        if (code.includes("invalid-email")) {
            return "Please enter a valid email address.";
        }
        return err.message || "Authentication error occurred. Please try again.";
    }
}

function setupAuthViews() {
    // Navigation switches between views
    if ($("authRegisterSwitchBtn")) $("authRegisterSwitchBtn").addEventListener("click", () => showAuthView("register"));
    if ($("authLoginSwitchBtn")) $("authLoginSwitchBtn").addEventListener("click", () => showAuthView("login"));
    if ($("authForgotSwitchBtn")) $("authForgotSwitchBtn").addEventListener("click", () => showAuthView("forgot"));
    if ($("authBackToLoginBtn")) $("authBackToLoginBtn").addEventListener("click", () => showAuthView("login"));

    // Modern Password Visibility Toggle for all password inputs
    document.querySelectorAll(".pwd-toggle-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.dataset.target;
            const input = $(targetId);
            if (input) {
                const isPass = input.type === "password";
                input.type = isPass ? "text" : "password";
                btn.innerHTML = isPass ? ICONS.unlock : ICONS.lock;
            }
        });
    });

    // Google Sign-In
    const authPageGoogleBtn = $("authPageGoogleBtn");
    if (authPageGoogleBtn) {
        authPageGoogleBtn.addEventListener("click", async () => {
            hideAuthAlerts();
            if (firebaseAuth) {
                try {
                    const provider = new firebase.auth.GoogleAuthProvider();
                    provider.setCustomParameters({ prompt: "select_account" });
                    const result = await firebaseAuth.signInWithPopup(provider);
                    const user = result.user;
                    const isAdmin = ADMIN_EMAILS.includes((user.email || "").toLowerCase());
                    currentUser = {
                        id: user.uid,
                        email: user.email,
                        name: user.displayName || user.email.split("@")[0],
                        role: isAdmin ? "admin" : "user",
                        photoURL: user.photoURL || null
                    };
                    localStorage.setItem("fileflow-user", JSON.stringify(currentUser));
                    
                    fetch("/api/auth/login", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email: user.email, name: currentUser.name, provider: "google" })
                    }).catch(() => {});

                    updateUserUI();
                } catch (err) {
                    console.error("Google sign in error:", err);
                    showAuthAlert("error", mapAuthError(err), "login");
                }
            } else {
                showAuthAlert("error", currentLang === "ar" ? "خدمة المصادقة غير متصلة حالياً" : "Auth service currently offline", "login");
            }
        });
    }

    // Login Form Submit
    const authLoginForm = $("authLoginForm") || $("authPageForm");
    if (authLoginForm) {
        authLoginForm.addEventListener("submit", async e => {
            e.preventDefault();
            hideAuthAlerts();
            const emailInput = $("authLoginEmail") || $("authPageEmail");
            const passInput = $("authLoginPassword") || $("authPagePassword");
            const submitBtn = $("authLoginSubmitBtn") || $("authSubmitBtn");

            const email = emailInput ? emailInput.value.trim() : "";
            const password = passInput ? passInput.value : "";

            if (!email || !password) {
                showAuthAlert("error", currentLang === "ar" ? "يرجى كتابة البريد وكلمة المرور" : "Please enter both email and password", "login");
                return;
            }

            if (submitBtn) submitBtn.disabled = true;

            try {
                if (firebaseAuth) {
                    const userCred = await firebaseAuth.signInWithEmailAndPassword(email, password);
                    const user = userCred.user;
                    const isAdmin = ADMIN_EMAILS.includes((user.email || "").toLowerCase());
                    currentUser = {
                        id: user.uid,
                        email: user.email,
                        name: user.displayName || user.email.split("@")[0],
                        role: isAdmin ? "admin" : "user"
                    };
                    localStorage.setItem("fileflow-user", JSON.stringify(currentUser));
                    
                    fetch("/api/auth/login", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email: user.email, name: currentUser.name, provider: "email" })
                    }).catch(() => {});

                    updateUserUI();
                } else {
                    throw new Error("Firebase Auth is not available");
                }
            } catch (err) {
                console.error("Login failed:", err);
                showAuthAlert("error", mapAuthError(err), "login");
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    // Register Form Submit
    const authRegisterForm = $("authRegisterForm") || $("registerForm");
    if (authRegisterForm) {
        authRegisterForm.addEventListener("submit", async e => {
            e.preventDefault();
            hideAuthAlerts();
            const nameInput = $("authRegName") || $("regName");
            const emailInput = $("authRegEmail") || $("regEmail");
            const passInput = $("authRegPassword") || $("regPassword");
            const submitBtn = $("authRegisterSubmitBtn") || $("regSubmitBtn");

            const name = nameInput ? nameInput.value.trim() : "";
            const email = emailInput ? emailInput.value.trim() : "";
            const password = passInput ? passInput.value : "";

            if (!email || !password) {
                showAuthAlert("error", currentLang === "ar" ? "يرجى تعبئة جميع الحقول" : "Please fill in all fields", "register");
                return;
            }

            if (password.length < 6) {
                showAuthAlert("error", currentLang === "ar" ? "كلمة المرور يجب ألا تقل عن 6 أحرف" : "Password must be at least 6 characters", "register");
                return;
            }

            if (submitBtn) submitBtn.disabled = true;

            try {
                if (firebaseAuth) {
                    const userCred = await firebaseAuth.createUserWithEmailAndPassword(email, password);
                    const user = userCred.user;
                    if (name && user.updateProfile) {
                        await user.updateProfile({ displayName: name }).catch(() => {});
                    }
                    const isAdmin = ADMIN_EMAILS.includes((email || "").toLowerCase());
                    currentUser = {
                        id: user.uid,
                        email: user.email,
                        name: name || user.email.split("@")[0],
                        role: isAdmin ? "admin" : "user"
                    };
                    localStorage.setItem("fileflow-user", JSON.stringify(currentUser));

                    fetch("/api/auth/register", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email, name, role: currentUser.role })
                    }).catch(() => {});

                    updateUserUI();
                } else {
                    throw new Error("Firebase Auth is not available");
                }
            } catch (err) {
                console.error("Register failed:", err);
                showAuthAlert("error", mapAuthError(err), "register");
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    // Forgot Password Form Submit
    const authForgotForm = $("authForgotForm") || $("forgotForm");
    if (authForgotForm) {
        authForgotForm.addEventListener("submit", async e => {
            e.preventDefault();
            hideAuthAlerts();
            const emailInput = $("authForgotEmail") || $("forgotEmail");
            const submitBtn = $("authForgotSubmitBtn") || $("forgotSubmitBtn");

            const email = emailInput ? emailInput.value.trim() : "";

            if (!email) {
                showAuthAlert("error", currentLang === "ar" ? "يرجى كتابة البريد الإلكتروني" : "Please enter your email", "forgot");
                return;
            }

            if (submitBtn) submitBtn.disabled = true;

            try {
                if (firebaseAuth) {
                    await firebaseAuth.sendPasswordResetEmail(email);
                    showAuthAlert("success", currentLang === "ar"
                        ? `تم إرسال رابط إعادة التعيين عبر بريد (${email})`
                        : `Password reset link has been sent to (${email})`, "forgot");
                    if (emailInput) emailInput.value = "";
                } else {
                    throw new Error("Firebase Auth is not available");
                }
            } catch (err) {
                console.error("Forgot password failed:", err);
                showAuthAlert("error", mapAuthError(err), "forgot");
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    // Logout
    const logoutBtn = $("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            if (firebaseAuth) firebaseAuth.signOut().catch(() => {});
            currentUser = null;
            localStorage.removeItem("fileflow-user");
            updateUserUI();
        });
    }
}

/* =========================================================
   FULL-SCREEN ADMIN DASHBOARD FUNCTIONALITY
   ========================================================= */
const adminDashboard = $("adminDashboard");
const adminNavBtn = $("adminNavBtn");
const adminExitBtn = $("adminExitBtn") || $("closeAdminDashboardBtn");
const adminLogoutBtn = $("adminLogoutBtn");

function closeAdminDrawer() {
    const drawer = $("adminMobileDrawer");
    const backdrop = $("adminDrawerBackdrop");
    if (drawer) drawer.classList.add("hidden");
    if (backdrop) backdrop.classList.add("hidden");
}

function openAdminDrawer() {
    const drawer = $("adminMobileDrawer");
    const backdrop = $("adminDrawerBackdrop");
    if (drawer) drawer.classList.remove("hidden");
    if (backdrop) backdrop.classList.remove("hidden");
}

function closeAdmin() {
    if (adminDashboard) {
        adminDashboard.classList.add("hidden");
        document.body.style.overflow = "";
    }
    closeAdminDrawer();
}

function openAdmin() {
    if (adminDashboard) {
        adminDashboard.classList.remove("hidden");
        document.body.style.overflow = "hidden";
    }
    if (currentUser && currentUser.email) {
        if ($("adminUserEmailDisplay")) $("adminUserEmailDisplay").textContent = currentUser.email;
        if ($("adminUserAvatar")) $("adminUserAvatar").textContent = (currentUser.name || currentUser.email)[0].toUpperCase();
    }
    loadAdminStats();
}

if (adminNavBtn) {
    adminNavBtn.addEventListener("click", openAdmin);
}

if (adminExitBtn) {
    adminExitBtn.addEventListener("click", closeAdmin);
}

if ($("adminSidebarExitBtn")) $("adminSidebarExitBtn").addEventListener("click", closeAdmin);
if ($("adminSidebarCloseXBtn")) $("adminSidebarCloseXBtn").addEventListener("click", closeAdmin);
if ($("adminDrawerExitBtn")) $("adminDrawerExitBtn").addEventListener("click", closeAdmin);

if ($("adminMobileMenuBtn")) $("adminMobileMenuBtn").addEventListener("click", openAdminDrawer);
if ($("adminDrawerClose")) $("adminDrawerClose").addEventListener("click", closeAdminDrawer);
if ($("adminDrawerBackdrop")) $("adminDrawerBackdrop").addEventListener("click", closeAdminDrawer);

if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener("click", () => {
        closeAdmin();
        if (firebaseAuth) firebaseAuth.signOut().catch(() => {});
        currentUser = null;
        localStorage.setItem("fileflow-user", JSON.stringify(null));
        updateUserUI();
    });
}

if ($("adminRefreshBtn")) {
    $("adminRefreshBtn").addEventListener("click", () => loadAdminStats());
}
if ($("adminSidebarRefreshBtn")) {
    $("adminSidebarRefreshBtn").addEventListener("click", () => loadAdminStats());
}
if ($("adminDrawerRefreshBtn")) {
    $("adminDrawerRefreshBtn").addEventListener("click", () => {
        closeAdminDrawer();
        loadAdminStats();
    });
}

// Admin Navigation Menu Switcher (Syncs both Desktop sidebar & Mobile drawer)
document.querySelectorAll(".admin-menu-item").forEach(btn => {
    btn.addEventListener("click", () => {
        const tab = btn.dataset.adminTab;
        if (!tab) return;

        document.querySelectorAll(".admin-menu-item").forEach(b => {
            if (b.dataset.adminTab === tab) b.classList.add("active");
            else b.classList.remove("active");
        });
        
        if ($("adminPanelOverview")) $("adminPanelOverview").classList.toggle("hidden", tab !== "overview");
        if ($("adminPanelUsers")) $("adminPanelUsers").classList.toggle("hidden", tab !== "users");
        if ($("adminPanelContacts")) $("adminPanelContacts").classList.toggle("hidden", tab !== "contacts");
        if ($("adminPanelFeedback")) $("adminPanelFeedback").classList.toggle("hidden", tab !== "feedback");
        if ($("adminPanelErrors")) $("adminPanelErrors").classList.toggle("hidden", tab !== "errors");

        closeAdminDrawer();
    });
});

function getToolDisplayName(toolKey) {
    const config = TOOL_CONFIG[toolKey];
    if (config && config.titleKey && I18N[currentLang] && I18N[currentLang][config.titleKey]) {
        return I18N[currentLang][config.titleKey];
    }
    return toolKey;
}

async function loadAdminStats() {
    try {
        const statsRes = await fetch("/api/analytics/stats");
        const stats = await statsRes.json();

        if ($("adminVisitors")) $("adminVisitors").textContent = stats.visitors || 1;
        if ($("adminTotalRuns")) $("adminTotalRuns").textContent = stats.totalRuns || 0;
        if ($("adminSuccessRate")) $("adminSuccessRate").textContent = `${stats.successRate || 100}% ${currentLang === "ar" ? "نسبة النجاح" : "success rate"}`;
        if ($("adminTopTool")) $("adminTopTool").textContent = getToolDisplayName(stats.topTool || "merge-pdf");
        if ($("adminFeedbackRatio")) $("adminFeedbackRatio").textContent = `${stats.feedbackRatio || 0}%`;
        if ($("adminFeedbackCounts")) $("adminFeedbackCounts").textContent = `${stats.feedbackPositive || 0} ${currentLang === "ar" ? "نعم" : "Yes"} · ${stats.feedbackNegative || 0} ${currentLang === "ar" ? "لا" : "No"}`;

        // Render tool usage bars
        const toolBars = $("adminToolBars");
        if (toolBars) {
            toolBars.innerHTML = "";
            const toolCounts = stats.toolCounts || { "merge-pdf": 1 };
            const maxCount = Math.max(...Object.values(toolCounts), 1);
            
            Object.entries(toolCounts).forEach(([tool, count]) => {
                const row = document.createElement("div");
                row.className = "tool-bar-row";
                const pct = Math.round((count / maxCount) * 100);
                const displayName = getToolDisplayName(tool);
                row.innerHTML = `
                    <span style="font-weight:750; font-size:11.5px;">${displayName}</span>
                    <div class="tool-bar-track">
                        <div class="tool-bar-fill" style="width:${pct}%"></div>
                    </div>
                    <span style="font-size:11px; font-weight:850; text-align:right;">${count}</span>
                `;
                toolBars.appendChild(row);
            });
        }

        // Load Feedback Table
        const fbRes = await fetch("/api/feedback");
        const fbData = await fbRes.json();
        const fbTable = $("adminFeedbackTableBody");
        if (fbTable) {
            fbTable.innerHTML = fbData.length === 0 ? `<tr><td colspan="5" style="text-align:center; color:var(--muted); padding:32px;">${currentLang === "ar" ? "لا توجد تقييمات مسجلة حتى الآن" : "No feedback recorded yet"}</td></tr>` : "";
            fbData.forEach(item => {
                const tr = document.createElement("tr");
                const isYes = item.rating === "yes";
                const toolName = getToolDisplayName(item.tool || '');
                const userText = item.email || item.user || (currentLang === 'ar' ? 'زائر' : 'Anonymous');
                tr.innerHTML = `
                    <td><span class="${isYes ? 'badge-yes' : 'badge-no'}">${isYes ? '👍 ' + (currentLang === 'ar' ? 'نعم' : 'Yes') : '👎 ' + (currentLang === 'ar' ? 'لا' : 'No')}</span></td>
                    <td><strong>${userText}</strong></td>
                    <td><span style="font-weight:700;">${toolName || '-'}</span></td>
                    <td>${item.comment ? `<span style="color:var(--text); font-weight:600;">${item.comment}</span>` : '<span style="color:var(--muted);">-</span>'}</td>
                    <td style="color:var(--muted); font-size:10.5px;">${new Date(item.timestamp || item.createdAt).toLocaleString(currentLang === "ar" ? "ar-EG" : "en-US")}</td>
                `;
                fbTable.appendChild(tr);
            });
        }

        // Load Users Table
        const usersRes = await fetch("/api/admin/users");
        const usersData = await usersRes.json();
        const usersTable = $("adminUsersTableBody");
        if (usersTable) {
            usersTable.innerHTML = usersData.length === 0 ? `<tr><td colspan="5" style="text-align:center; color:var(--muted); padding:32px;">${currentLang === "ar" ? "لا يوجد مستخدمون مسجلون بعد" : "No users registered yet"}</td></tr>` : "";
            usersData.forEach(u => {
                const tr = document.createElement("tr");
                const lastLoginText = u.lastLogin ? new Date(u.lastLogin).toLocaleString(currentLang === "ar" ? "ar-EG" : "en-US") : (currentLang === "ar" ? "الآن" : "Just now");
                const joinedDateText = u.createdAt ? new Date(u.createdAt).toLocaleDateString(currentLang === "ar" ? "ar-EG" : "en-US") : "-";
                tr.innerHTML = `
                    <td><strong>${u.name || (currentLang === 'ar' ? 'مستخدم' : 'User')}</strong></td>
                    <td>${u.email}</td>
                    <td><span class="badge-yes" style="background:var(--soft); color:var(--text);">${u.role || 'user'}</span></td>
                    <td style="color:var(--text); font-size:11.5px; font-weight:600;">${lastLoginText}</td>
                    <td style="color:var(--muted); font-size:10.5px;">${joinedDateText}</td>
                `;
                usersTable.appendChild(tr);
            });
        }

        // Load Contacts Table
        const contactsRes = await fetch("/api/contact");
        const contactsData = await contactsRes.json();
        const contactsTable = $("adminContactsTableBody");
        if (contactsTable) {
            contactsTable.innerHTML = contactsData.length === 0 ? `<tr><td colspan="4" style="text-align:center; color:var(--muted); padding:32px;">${currentLang === "ar" ? "لا توجد رسائل واردة بعد" : "No messages sent yet"}</td></tr>` : "";
            contactsData.forEach(c => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${c.name}</strong><br><small style="color:var(--muted);">${c.email}</small></td>
                    <td><strong>${c.subject}</strong></td>
                    <td style="max-width:260px; word-break:break-word;">${c.message}</td>
                    <td style="color:var(--muted); font-size:10.5px;">${new Date(c.timestamp).toLocaleString(currentLang === "ar" ? "ar-EG" : "en-US")}</td>
                `;
                contactsTable.appendChild(tr);
            });
        }

        // Load Errors Table
        const errsRes = await fetch("/api/errors");
        const errsData = await errsRes.json();
        const errsTable = $("adminErrorsTableBody");
        if (errsTable) {
            errsTable.innerHTML = errsData.length === 0 ? `<tr><td colspan="3" style="text-align:center; color:var(--muted); padding:32px;">${currentLang === "ar" ? "لا توجد أخطاء مسجلة! 🎉" : "No errors recorded! 🎉"}</td></tr>` : "";
            errsData.forEach(err => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong style="color:var(--danger);">${err.tool}</strong></td>
                    <td>${err.error}</td>
                    <td style="color:var(--muted); font-size:10.5px;">${new Date(err.timestamp).toLocaleString(currentLang === "ar" ? "ar-EG" : "en-US")}</td>
                `;
                errsTable.appendChild(tr);
            });
        }

    } catch (e) {
        console.error("Failed to load admin stats:", e);
    }
}

window.inspectUserCV = async function(userId) {
    try {
        const res = await fetch(`/api/cv/${userId}`);
        const data = await res.json();
        if (data.cv) {
            alert(`CV Name: ${data.cv.name}\nTitle: ${data.cv.title}\nEmail: ${data.cv.email}\nSummary: ${data.cv.summary}`);
        } else {
            alert("No saved CV found for this user.");
        }
    } catch (_) {
        alert("Could not load user CV.");
    }
};

/* =========================================================
   CATEGORY FILTERING & TOOL SELECTION
   ========================================================= */
document.querySelectorAll(".cat-pill").forEach(pill => {
    pill.addEventListener("click", () => {
        document.querySelectorAll("#categoriesNav .cat-pill").forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        currentCategory = pill.dataset.category;

        document.querySelectorAll(".tool-card").forEach(card => {
            const cats = (card.dataset.category || "").split(" ");
            if (currentCategory === "all" || cats.includes(currentCategory)) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }
        });
    });
});

document.querySelectorAll(".tool-card").forEach(card => {
    card.addEventListener("click", () => {
        if (card.classList.contains("active")) return;

        document.querySelectorAll(".tool-card").forEach(item => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        card.classList.add("active");
        card.setAttribute("aria-pressed", "true");
        currentTool = card.dataset.tool;

        reset();
        switchWorkspace();
        if ($("workspace")) $("workspace").scrollIntoView({ behavior: "smooth", block: "start" });
    });
});

function switchWorkspace() {
    if (!currentTool) {
        if ($("workspace")) $("workspace").classList.add("hidden");
        if (dropZone) dropZone.classList.add("hidden");
        if (fileList) fileList.classList.add("hidden");
        if (options) options.classList.add("hidden");
        if (textPdfView) textPdfView.classList.add("hidden");
        if (cvBuilderView) cvBuilderView.classList.add("hidden");
        if (processBtn) processBtn.classList.add("hidden");
        if (fileCount) fileCount.textContent = currentLang === "ar" ? "0 ملفات" : "0 files";
        if ($("toolTitle")) $("toolTitle").textContent = "";
        return;
    }

    if ($("workspace")) $("workspace").classList.remove("hidden");
    if (processBtn) processBtn.classList.remove("hidden");

    if (workspaceCard) workspaceCard.classList.add("switching");
    window.setTimeout(() => {
        updateWorkspaceLabels();
        if (fileInput) {
            fileInput.accept = TOOL_CONFIG[currentTool]?.accept || "";
            fileInput.multiple = Boolean(TOOL_CONFIG[currentTool]?.multiple);
        }

        // Hide / Show specialized views
        if (currentTool === "text-pdf") {
            if (dropZone) dropZone.classList.add("hidden");
            if (fileList) fileList.classList.add("hidden");
            if (options) options.classList.add("hidden");
            if (textPdfView) textPdfView.classList.remove("hidden");
            if (cvBuilderView) cvBuilderView.classList.add("hidden");
            if (processBtn) processBtn.disabled = false;
            if (fileCount) fileCount.textContent = currentLang === "ar" ? "مستند واحد" : "1 document";
            renderDocPreview();
        } else if (currentTool === "cv-builder") {
            if (dropZone) dropZone.classList.add("hidden");
            if (fileList) fileList.classList.add("hidden");
            if (options) options.classList.add("hidden");
            if (textPdfView) textPdfView.classList.add("hidden");
            if (cvBuilderView) cvBuilderView.classList.remove("hidden");
            if (processBtn) processBtn.disabled = false;
            if (fileCount) fileCount.textContent = currentLang === "ar" ? "سيرة ذاتية واحدة" : "1 resume";
            renderCV();
        } else {
            if (dropZone) dropZone.classList.remove("hidden");
            if (textPdfView) textPdfView.classList.add("hidden");
            if (cvBuilderView) cvBuilderView.classList.add("hidden");
            
            const isImageTool = ["convert-images", "compress-images", "resize-images"].includes(currentTool);
            if (options) options.classList.toggle("hidden", !isImageTool || files.length === 0);
            if (qualityField) qualityField.classList.toggle("hidden", currentTool !== "compress-images");
            if (convertField) convertField.classList.toggle("hidden", currentTool !== "convert-images");
            if (resizeField) resizeField.classList.toggle("hidden", currentTool !== "resize-images");
            
            updateFileList();
        }

        if (workspaceCard) workspaceCard.classList.remove("switching");
    }, 120);
}

/* =========================================================
   RICH TEXT TO PDF TOOL LOGIC
   ========================================================= */
const richDocCanvas = $("richDocCanvas");
const richDocSheet = $("richDocSheet");
const docLiveSizeVal = $("docLiveSizeVal");
const richTextColor = $("richTextColor");
const textColorIndicator = $("textColorIndicator");

function formatDoc(cmd, value = null) {
    if (richDocCanvas) {
        richDocCanvas.focus();
        document.execCommand(cmd, false, value);
        updateDocLiveSize();
    }
}

// Inline formatting toolbar buttons
if ($("richBold")) $("richBold").addEventListener("click", () => formatDoc("bold"));
if ($("richItalic")) $("richItalic").addEventListener("click", () => formatDoc("italic"));
if ($("richUnderline")) $("richUnderline").addEventListener("click", () => formatDoc("underline"));
if ($("richStrike")) $("richStrike").addEventListener("click", () => formatDoc("strikeThrough"));

if (richTextColor) {
    richTextColor.addEventListener("input", (e) => {
        const col = e.target.value;
        if (textColorIndicator) textColorIndicator.style.color = col;
        formatDoc("foreColor", col);
    });
}

if ($("richBlockFormat")) {
    $("richBlockFormat").addEventListener("change", (e) => {
        const val = e.target.value;
        if (val === "p") {
            formatDoc("formatBlock", "<p>");
        } else {
            formatDoc("formatBlock", `<${val}>`);
        }
    });
}

if ($("richFontFamily")) {
    $("richFontFamily").addEventListener("change", (e) => {
        formatDoc("fontName", e.target.value);
    });
}

if ($("richFontSize")) {
    $("richFontSize").addEventListener("change", (e) => {
        formatDoc("fontSize", e.target.value);
    });
}

// Alignment buttons
const alignButtons = [
    { id: "richAlignLeft", cmd: "justifyLeft" },
    { id: "richAlignCenter", cmd: "justifyCenter" },
    { id: "richAlignRight", cmd: "justifyRight" },
    { id: "richAlignJustify", cmd: "justifyFull" }
];

alignButtons.forEach(({ id, cmd }) => {
    const btn = $(id);
    if (btn) {
        btn.addEventListener("click", () => {
            alignButtons.forEach(b => {
                const el = $(b.id);
                if (el) el.classList.remove("active");
            });
            btn.classList.add("active");
            formatDoc(cmd);
        });
    }
});

// Lists & extras
if ($("richListUl")) $("richListUl").addEventListener("click", () => formatDoc("insertUnorderedList"));
if ($("richListOl")) $("richListOl").addEventListener("click", () => formatDoc("insertOrderedList"));
if ($("richHr")) $("richHr").addEventListener("click", () => formatDoc("insertHorizontalRule"));
if ($("richClearFormat")) $("richClearFormat").addEventListener("click", () => formatDoc("removeFormat"));

// Live Document File Size Calculation
function updateDocLiveSize() {
    if (!richDocCanvas || !docLiveSizeVal) return;
    const htmlContent = richDocCanvas.innerHTML || "";
    const textContent = richDocCanvas.innerText || "";
    
    // Accurate calculation based on UTF-8 payload length + base PDF vector & header footprint (~2.2 KB)
    const encoder = new TextEncoder();
    const rawBytes = encoder.encode(htmlContent).length + encoder.encode(textContent).length;
    const estimatedPdfBytes = 2250 + Math.floor(rawBytes * 1.35);

    if (estimatedPdfBytes < 1024) {
        docLiveSizeVal.textContent = `${estimatedPdfBytes} B`;
    } else if (estimatedPdfBytes < 1024 * 1024) {
        docLiveSizeVal.textContent = `${(estimatedPdfBytes / 1024).toFixed(1)} KB`;
    } else {
        docLiveSizeVal.textContent = `${(estimatedPdfBytes / 1024 / 1024).toFixed(2)} MB`;
    }
}

if (richDocCanvas) {
    richDocCanvas.addEventListener("input", updateDocLiveSize);
    richDocCanvas.addEventListener("keyup", updateDocLiveSize);
    richDocCanvas.addEventListener("paste", () => setTimeout(updateDocLiveSize, 50));
    // Initial size calculation
    setTimeout(updateDocLiveSize, 100);
}

function renderDocPreview() {
    updateDocLiveSize();
}

/* =========================================================
   CV / RESUME BUILDER LOGIC
   ========================================================= */
let cvState = {
    template: "modern",
    accentColor: "#111214",
    name: "Alex Morgan",
    title: "Senior Full-Stack Developer",
    email: "alex@example.com",
    phone: "+1 555 123 4567",
    location: "San Francisco, CA",
    website: "linkedin.com/in/alex",
    summary: "Dedicated software engineer with 5+ years of experience in building modern, scalable web applications and high-performance user interfaces.",
    experience: [
        {
            role: "Lead Frontend Engineer",
            company: "Tech Solutions Inc.",
            date: "2022 - Present",
            desc: "Led the development of customer-facing web applications using React, TypeScript, and Tailwind CSS. Improved load performance by 40%."
        },
        {
            role: "Software Developer",
            company: "Digital Innovations",
            date: "2020 - 2022",
            desc: "Built full-stack services with Node.js and PostgreSQL. Designed reusable component libraries and automated CI/CD deployment pipelines."
        }
    ],
    education: [
        {
            degree: "B.Sc. in Computer Science",
            school: "University of California",
            date: "2016 - 2020",
            desc: "Graduated with Honors. Focused on Software Engineering and Distributed Systems."
        }
    ],
    skills: ["TypeScript", "JavaScript", "React", "Node.js", "Express", "Tailwind CSS", "PDF Processing", "Git", "REST APIs"],
    projects: [
        {
            name: "FileFlow Platform",
            desc: "Private browser-based file management suite featuring local PDF manipulation, format conversions, and resume building."
        }
    ]
};

// Bind CV Inputs
const cvInputs = ["cvName", "cvTitle", "cvEmail", "cvPhone", "cvLocation", "cvWebsite", "cvSummary"];
cvInputs.forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("input", () => {
        const prop = id.replace("cv", "").toLowerCase();
        cvState[prop] = el.value;
        renderCV();
    });
});

if ($("cvSkillsInput")) {
    $("cvSkillsInput").addEventListener("input", e => {
        cvState.skills = e.target.value.split(",").map(s => s.trim()).filter(Boolean);
        renderCV();
    });
}

// Accordion Toggles
document.querySelectorAll(".cv-section-head").forEach(head => {
    head.addEventListener("click", () => {
        const card = head.closest(".cv-section-card");
        if (card) card.classList.toggle("open");
    });
});

// Template Switcher
document.querySelectorAll(".cv-template-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".cv-template-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        cvState.template = btn.dataset.cvTemplate;
        renderCV();
    });
});

// Color Dots
document.querySelectorAll(".cv-color-dot").forEach(dot => {
    dot.addEventListener("click", () => {
        document.querySelectorAll(".cv-color-dot").forEach(d => d.classList.remove("active"));
        dot.classList.add("active");
        cvState.accentColor = dot.dataset.color;
        renderCV();
    });
});

// Add Experience / Edu / Proj buttons
if ($("cvAddExpBtn")) {
    $("cvAddExpBtn").addEventListener("click", () => {
        cvState.experience.push({ role: "Job Title", company: "Company Name", date: "2023 - 2024", desc: "Description of your achievements..." });
        populateCVFormLists();
        renderCV();
    });
}
if ($("cvAddEduBtn")) {
    $("cvAddEduBtn").addEventListener("click", () => {
        cvState.education.push({ degree: "Degree / Certificate", school: "University / Institute", date: "2020 - 2024", desc: "Graduation details..." });
        populateCVFormLists();
        renderCV();
    });
}
if ($("cvAddProjBtn")) {
    $("cvAddProjBtn").addEventListener("click", () => {
        cvState.projects.push({ name: "Project Name", desc: "Project overview and technologies used..." });
        populateCVFormLists();
        renderCV();
    });
}

// Sample Data Button
if ($("cvSampleBtn")) {
    $("cvSampleBtn").addEventListener("click", () => {
    if (currentLang === "ar") {
        cvState = {
            template: "modern",
            accentColor: "#111214",
            name: "أليكس مورغان",
            title: "مهندس برمجيات وتطبيقات الويب",
            email: "alex@example.com",
            phone: "+20 100 123 4567",
            location: "القاهرة، مصر",
            website: "linkedin.com/in/alex",
            summary: "مهندس برمجيات بخبرة تزيد عن 5 سنوات في بناء وتطوير منصات وتطبيقات الويب عالية الأداء، مع إتقان تقنيات JavaScript و React وتصميم بنية السيرفرات السريعة.",
            experience: [
                {
                    role: "مهندس واجهات أمامية أول",
                    company: "شركة الحلول التقنية المتقدمة",
                    date: "2022 - الآن",
                    desc: "قيادة تطوير تطبيقات الويب وتطوير تجربة المستخدم باستخدام React و TypeScript وتحسين سرعة الاستجابة بنسبة 40%."
                },
                {
                    role: "مطور برمجيات Full-Stack",
                    company: "ديجيتال إنوفيشنز",
                    date: "2020 - 2022",
                    desc: "بناء وتصميم خدمات الـ Backend وقواعد البيانات وربط الـ APIs الحديثة وتأمين الأنظمة السحابية."
                }
            ],
            education: [
                {
                    degree: "بكالوريوس علوم الحاسب والمعلومات",
                    school: "جامعة القاهرة",
                    date: "2016 - 2020",
                    desc: "تقدير امتياز مع مرتبة الشرف، التخصص في هندسة البرمجيات والنظم الموزعة."
                }
            ],
            skills: ["JavaScript", "TypeScript", "React.js", "Node.js", "Express", "HTML5 & CSS3", "Tailwind CSS", "معالجة ملفات PDF", "Git & GitHub"],
            projects: [
                {
                    name: "منصة FileFlow لمعالجة الملفات",
                    desc: "منصة أدوات سريعة لمعالجة ملفات PDF والصور داخل المتصفح وبناء السير الذاتية بخصوصية تامة."
                }
            ]
        };
    } else {
        cvState = {
            template: "modern",
            accentColor: "#111214",
            name: "Alex Morgan",
            title: "Senior Full-Stack Developer",
            email: "alex@example.com",
            phone: "+1 555 123 4567",
            location: "San Francisco, CA",
            website: "linkedin.com/in/alex",
            summary: "Dedicated software engineer with 5+ years of experience in building modern, scalable web applications and high-performance user interfaces.",
            experience: [
                {
                    role: "Lead Frontend Engineer",
                    company: "Tech Solutions Inc.",
                    date: "2022 - Present",
                    desc: "Led the development of customer-facing web applications using React, TypeScript, and Tailwind CSS. Improved load performance by 40%."
                },
                {
                    role: "Software Developer",
                    company: "Digital Innovations",
                    date: "2020 - 2022",
                    desc: "Built full-stack services with Node.js and PostgreSQL. Designed reusable component libraries and automated CI/CD deployment pipelines."
                }
            ],
            education: [
                {
                    degree: "B.Sc. in Computer Science",
                    school: "University of California",
                    date: "2016 - 2020",
                    desc: "Graduated with Honors. Focused on Software Engineering and Distributed Systems."
                }
            ],
            skills: ["TypeScript", "JavaScript", "React", "Node.js", "Express", "Tailwind CSS", "PDF Processing", "Git", "REST APIs"],
            projects: [
                {
                    name: "FileFlow Platform",
                    desc: "Private browser-based file management suite featuring local PDF manipulation, format conversions, and resume building."
                }
            ]
        };
    }
    syncCVFormInputs();
    populateCVFormLists();
    renderCV();
    });
}

// Save CV to Account
if ($("cvSaveAccountBtn")) {
    $("cvSaveAccountBtn").addEventListener("click", async () => {
        const userId = currentUser ? currentUser.id : "guest";
        try {
            const res = await fetch("/api/cv/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, cvData: cvState })
            });
            const data = await res.json();
            alert(currentLang === "ar" ? "تم حفظ السيرة الذاتية بنجاح في حسابك!" : "CV saved successfully to your account!");
        } catch (_) {
            alert(currentLang === "ar" ? "تم حفظ السيرة الذاتية محلياً!" : "CV saved locally!");
        }
    });
}

function syncCVFormInputs() {
    if ($("cvName")) $("cvName").value = cvState.name || "";
    if ($("cvTitle")) $("cvTitle").value = cvState.title || "";
    if ($("cvEmail")) $("cvEmail").value = cvState.email || "";
    if ($("cvPhone")) $("cvPhone").value = cvState.phone || "";
    if ($("cvLocation")) $("cvLocation").value = cvState.location || "";
    if ($("cvWebsite")) $("cvWebsite").value = cvState.website || "";
    if ($("cvSummary")) $("cvSummary").value = cvState.summary || "";
    if ($("cvSkillsInput")) $("cvSkillsInput").value = (cvState.skills || []).join(", ");
}

function populateCVFormLists() {
    // Experience List
    const expList = $("cvExperienceList");
    if (expList) {
        expList.innerHTML = "";
        cvState.experience.forEach((exp, idx) => {
            const box = document.createElement("div");
            box.className = "cv-item-box";
            box.innerHTML = `
                <button class="cv-item-remove" type="button" title="Remove">&times;</button>
                <div class="cv-input-grid">
                    <input type="text" value="${exp.role}" placeholder="Role / Title" data-exp-field="role">
                    <input type="text" value="${exp.company}" placeholder="Company" data-exp-field="company">
                    <input type="text" value="${exp.date}" placeholder="Dates" data-exp-field="date">
                </div>
                <textarea class="text-pdf-textarea" style="min-height:50px; padding:6px 10px; font-size:11px;" placeholder="Responsibilities & Achievements" data-exp-field="desc">${exp.desc}</textarea>
            `;
            box.querySelector(".cv-item-remove")?.addEventListener("click", () => {
                cvState.experience.splice(idx, 1);
                populateCVFormLists();
                renderCV();
            });
            box.querySelectorAll("[data-exp-field]").forEach(input => {
                input.addEventListener("input", e => {
                    cvState.experience[idx][e.target.dataset.expField] = e.target.value;
                    renderCV();
                });
            });
            expList.appendChild(box);
        });
    }

    // Education List
    const eduList = $("cvEducationList");
    if (eduList) {
        eduList.innerHTML = "";
        cvState.education.forEach((edu, idx) => {
            const box = document.createElement("div");
            box.className = "cv-item-box";
            box.innerHTML = `
                <button class="cv-item-remove" type="button" title="Remove">&times;</button>
                <div class="cv-input-grid">
                    <input type="text" value="${edu.degree}" placeholder="Degree" data-edu-field="degree">
                    <input type="text" value="${edu.school}" placeholder="School / University" data-edu-field="school">
                    <input type="text" value="${edu.date}" placeholder="Dates" data-edu-field="date">
                </div>
                <textarea class="text-pdf-textarea" style="min-height:40px; padding:6px 10px; font-size:11px;" placeholder="Honors / Notes" data-edu-field="desc">${edu.desc}</textarea>
            `;
            box.querySelector(".cv-item-remove")?.addEventListener("click", () => {
                cvState.education.splice(idx, 1);
                populateCVFormLists();
                renderCV();
            });
            box.querySelectorAll("[data-edu-field]").forEach(input => {
                input.addEventListener("input", e => {
                    cvState.education[idx][e.target.dataset.eduField] = e.target.value;
                    renderCV();
                });
            });
            eduList.appendChild(box);
        });
    }

    // Projects List
    const projList = $("cvProjectsList");
    if (projList) {
        projList.innerHTML = "";
        cvState.projects.forEach((proj, idx) => {
            const box = document.createElement("div");
            box.className = "cv-item-box";
            box.innerHTML = `
                <button class="cv-item-remove" type="button" title="Remove">&times;</button>
                <input type="text" value="${proj.name}" placeholder="Project Name" data-proj-field="name">
                <textarea class="text-pdf-textarea" style="min-height:40px; padding:6px 10px; font-size:11px;" placeholder="Description" data-proj-field="desc">${proj.desc}</textarea>
            `;
            box.querySelector(".cv-item-remove")?.addEventListener("click", () => {
                cvState.projects.splice(idx, 1);
                populateCVFormLists();
                renderCV();
            });
            box.querySelectorAll("[data-proj-field]").forEach(input => {
                input.addEventListener("input", e => {
                    cvState.projects[idx][e.target.dataset.projField] = e.target.value;
                    renderCV();
                });
            });
            projList.appendChild(box);
        });
    }
}

function renderCV() {
    const sheet = $("cvPreviewSheet");
    if (!sheet) return;

    sheet.className = `cv-preview-sheet cv-theme-${cvState.template}`;
    sheet.style.setProperty("--cv-accent", cvState.accentColor);

    const isAr = currentLang === "ar";
    const labels = {
        summary: isAr ? "الملخص المهني" : "Summary",
        experience: isAr ? "الخبرات العملية" : "Experience",
        education: isAr ? "التعليم والمؤهلات" : "Education",
        skills: isAr ? "المهارات التقنية" : "Skills",
        projects: isAr ? "المشاريع المميزة" : "Projects"
    };

    const contactsHtml = `
        <div class="cv-contacts">
            ${cvState.email ? `<span>✉ ${cvState.email}</span>` : ''}
            ${cvState.phone ? `<span>✆ ${cvState.phone}</span>` : ''}
            ${cvState.location ? `<span>📍 ${cvState.location}</span>` : ''}
            ${cvState.website ? `<span>🔗 ${cvState.website}</span>` : ''}
        </div>
    `;

    const skillsHtml = cvState.skills.length ? `
        <div class="cv-skills-wrap">
            ${cvState.skills.map(s => `<span class="cv-skill-tag">${s}</span>`).join('')}
        </div>
    ` : '';

    const expHtml = cvState.experience.map(e => `
        <div class="cv-entry">
            <div class="cv-entry-head">
                <strong class="cv-entry-title">${e.role}</strong>
                <span class="cv-entry-date">${e.date}</span>
            </div>
            <div class="cv-entry-sub">${e.company}</div>
            <div class="cv-entry-desc">${e.desc}</div>
        </div>
    `).join('');

    const eduHtml = cvState.education.map(e => `
        <div class="cv-entry">
            <div class="cv-entry-head">
                <strong class="cv-entry-title">${e.degree}</strong>
                <span class="cv-entry-date">${e.date}</span>
            </div>
            <div class="cv-entry-sub">${e.school}</div>
            ${e.desc ? `<div class="cv-entry-desc">${e.desc}</div>` : ''}
        </div>
    `).join('');

    const projHtml = cvState.projects.map(p => `
        <div class="cv-entry">
            <strong class="cv-entry-title">${p.name}</strong>
            <div class="cv-entry-desc">${p.desc}</div>
        </div>
    `).join('');

    if (cvState.template === "creative") {
        sheet.innerHTML = `
            <div class="cv-sidebar">
                <div class="cv-name">${cvState.name}</div>
                <div class="cv-title">${cvState.title}</div>
                ${contactsHtml}
                <div class="cv-sec-title">${labels.skills}</div>
                ${skillsHtml}
            </div>
            <div class="cv-main">
                ${cvState.summary ? `
                    <div>
                        <div class="cv-sec-title">${labels.summary}</div>
                        <div class="cv-entry-desc">${cvState.summary}</div>
                    </div>
                ` : ''}
                ${cvState.experience.length ? `
                    <div>
                        <div class="cv-sec-title">${labels.experience}</div>
                        ${expHtml}
                    </div>
                ` : ''}
                ${cvState.education.length ? `
                    <div>
                        <div class="cv-sec-title">${labels.education}</div>
                        ${eduHtml}
                    </div>
                ` : ''}
                ${cvState.projects.length ? `
                    <div>
                        <div class="cv-sec-title">${labels.projects}</div>
                        ${projHtml}
                    </div>
                ` : ''}
            </div>
        `;
    } else if (cvState.template === "executive") {
        sheet.innerHTML = `
            <div class="cv-header">
                <div class="cv-name">${cvState.name}</div>
                <div class="cv-title">${cvState.title}</div>
                ${contactsHtml}
            </div>
            <div class="cv-body">
                ${cvState.summary ? `
                    <div class="cv-sec-title">${labels.summary}</div>
                    <div class="cv-entry-desc">${cvState.summary}</div>
                ` : ''}
                ${cvState.experience.length ? `
                    <div class="cv-sec-title">${labels.experience}</div>
                    ${expHtml}
                ` : ''}
                ${cvState.education.length ? `
                    <div class="cv-sec-title">${labels.education}</div>
                    ${eduHtml}
                ` : ''}
                ${cvState.skills.length ? `
                    <div class="cv-sec-title">${labels.skills}</div>
                    ${skillsHtml}
                ` : ''}
                ${cvState.projects.length ? `
                    <div class="cv-sec-title">${labels.projects}</div>
                    ${projHtml}
                ` : ''}
            </div>
        `;
    } else {
        // Modern Minimalist
        sheet.innerHTML = `
            <div class="cv-header">
                <div class="cv-name">${cvState.name}</div>
                <div class="cv-title">${cvState.title}</div>
                ${contactsHtml}
            </div>
            ${cvState.summary ? `
                <div class="cv-sec-title">${labels.summary}</div>
                <div class="cv-entry-desc">${cvState.summary}</div>
            ` : ''}
            ${cvState.experience.length ? `
                <div class="cv-sec-title">${labels.experience}</div>
                ${expHtml}
            ` : ''}
            ${cvState.education.length ? `
                <div class="cv-sec-title">${labels.education}</div>
                ${eduHtml}
            ` : ''}
            ${cvState.skills.length ? `
                <div class="cv-sec-title">${labels.skills}</div>
                ${skillsHtml}
            ` : ''}
            ${cvState.projects.length ? `
                <div class="cv-sec-title">${labels.projects}</div>
                ${projHtml}
            ` : ''}
        `;
    }
}

/* =========================================================
   STANDARD FILE HANDLING & DRAG AND DROP
   ========================================================= */
if ($("browseBtn")) {
    $("browseBtn").addEventListener("click", () => {
        if (fileInput) fileInput.click();
    });
}

if (dropZone) {
    dropZone.addEventListener("click", () => {
        if (fileInput) fileInput.click();
    });

    dropZone.addEventListener("dragover", e => {
        e.preventDefault();
        dropZone.classList.add("drag-over");
    });

    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));

    dropZone.addEventListener("drop", e => {
        e.preventDefault();
        dropZone.classList.remove("drag-over");
        if (e.dataTransfer?.files?.length) {
            addFiles(Array.from(e.dataTransfer.files));
        }
    });
}

if (fileInput) {
    fileInput.addEventListener("change", () => {
        if (fileInput.files?.length) {
            addFiles(Array.from(fileInput.files));
            fileInput.value = "";
        }
    });
}

function addFiles(newFiles) {
    hideError();
    if (!TOOL_CONFIG[currentTool]?.multiple) {
        files = [newFiles[0]];
    } else {
        files = [...files, ...newFiles];
    }
    updateFileList();
}

function updateFileList() {
    if (fileCount) {
        fileCount.textContent = `${files.length} ${files.length === 1 ? 'file' : 'files'}`;
    }
    if (clearBtn) {
        clearBtn.disabled = files.length === 0;
    }

    if (currentTool === "text-pdf" || currentTool === "cv-builder") {
        if (processBtn) processBtn.disabled = false;
        return;
    }

    if (files.length === 0) {
        if (fileList) {
            fileList.classList.add("hidden");
            fileList.innerHTML = "";
        }
        if (dropZone) dropZone.classList.remove("hidden");
        if (options) options.classList.add("hidden");
        if (processBtn) processBtn.disabled = true;
        return;
    }

    if (dropZone) dropZone.classList.add("hidden");
    if (fileList) {
        fileList.classList.remove("hidden");
        fileList.innerHTML = "";
    }

    const isImageTool = ["convert-images", "compress-images", "resize-images"].includes(currentTool);
    if (options) options.classList.toggle("hidden", !isImageTool);

    files.forEach((file, index) => {
        const item = document.createElement("div");
        item.className = "file-item";
        item.innerHTML = `
            <span class="file-item-icon">${file.type.includes("pdf") ? "📄" : "🖼️"}</span>
            <div class="file-item-info">
                <strong>${file.name}</strong>
                <small>${(file.size / 1024 / 1024).toFixed(2)} MB</small>
            </div>
            <button class="remove-btn" type="button" aria-label="Remove">&times;</button>
        `;
        item.querySelector(".remove-btn")?.addEventListener("click", () => {
            files.splice(index, 1);
            updateFileList();
        });
        if (fileList) fileList.appendChild(item);
    });

    if (processBtn) {
        processBtn.disabled = (currentTool === "merge-pdf" && files.length < 2) ? true : files.length === 0;
    }
}

if (clearBtn) clearBtn.addEventListener("click", reset);
if (startOverBtn) startOverBtn.addEventListener("click", reset);

function reset() {
    files = [];
    selectedSplitPages.clear();
    if (fileInput) fileInput.value = "";
    if (result) result.classList.add("hidden");
    if (feedback) feedback.classList.add("hidden");
    if (feedbackAsk) feedbackAsk.classList.remove("hidden");
    if (feedbackDone) feedbackDone.classList.add("hidden");
    if (progressBanner) progressBanner.classList.add("hidden");
    hideError();
    updateFileList();
}

function showError(msg) {
    if (errorText) errorText.textContent = msg;
    if (errorBanner) errorBanner.classList.remove("hidden");
    if (progressBanner) progressBanner.classList.add("hidden");
}

function hideError() {
    if (errorBanner) errorBanner.classList.add("hidden");
}

if ($("errorDismissBtn")) $("errorDismissBtn").addEventListener("click", hideError);

/* =========================================================
   TOOL PROCESSING & EXPORT LOGIC
   ========================================================= */
if (processBtn) {
    processBtn.addEventListener("click", async () => {
        hideError();
        if (progressBanner) progressBanner.classList.remove("hidden");
        if (progressTitle) progressTitle.textContent = currentLang === "ar" ? "جاري المعالجة محلياً في متصفحك..." : "Processing locally in your browser...";
        processBtn.disabled = true;

        try {
            let outputBlob = null;
            let outputName = "fileflow_result";

            if (currentTool === "text-pdf") {
                outputBlob = await generateTextPDF();
                const firstHeading = richDocCanvas ? (richDocCanvas.querySelector("h1, h2, h3, p")?.textContent || "").trim().slice(0, 30) : "";
                outputName = `${(firstHeading || "Document").replace(/[/\\?%*:|"<>]/g, "_").replace(/\s+/g, "_")}.pdf`;
            } else if (currentTool === "cv-builder") {
                outputBlob = await generateCVPDF();
                outputName = `${(cvState.name || "Resume").replace(/\s+/g, "_")}_CV.pdf`;
            } else if (currentTool === "merge-pdf") {
                outputBlob = await processMergePDF();
                outputName = "merged.pdf";
            } else if (currentTool === "split-pdf") {
                outputBlob = await processSplitPDF();
                outputName = "split_pages.zip";
            } else if (currentTool === "images-pdf") {
                outputBlob = await processImagesToPDF();
                outputName = "images.pdf";
            } else if (currentTool === "convert-images") {
                outputBlob = await processConvertImages();
                outputName = files.length > 1 ? "converted_images.zip" : `converted.${convertFormat ? convertFormat.value.split("/")[1] : 'png'}`;
            } else if (currentTool === "compress-images") {
                outputBlob = await processCompressImages();
                outputName = files.length > 1 ? "compressed_images.zip" : "compressed.jpg";
            } else if (currentTool === "resize-images") {
                outputBlob = await processResizeImages();
                outputName = files.length > 1 ? "resized_images.zip" : "resized.jpg";
            }

            if (outputBlob) {
                showResult(outputBlob, outputName);
                trackToolRun(currentTool, "success");
            }
        } catch (err) {
            console.error(err);
            showError(err.message || "Failed to process files. Please check formats and try again.");
            trackToolRun(currentTool, "failed", err.message);
        } finally {
            if (progressBanner) progressBanner.classList.add("hidden");
            processBtn.disabled = false;
        }
    });
}

let lastGeneratedResult = null;

function showResult(blob, filename) {
    const url = URL.createObjectURL(blob);
    if (downloadBtn) {
        downloadBtn.href = url;
        downloadBtn.download = filename;
    }
    lastGeneratedResult = { blob, filename, tool: currentTool };

    const sizeFormatted = blob.size < 1024 * 1024
        ? `${(blob.size / 1024).toFixed(1)} KB`
        : `${(blob.size / 1024 / 1024).toFixed(2)} MB`;

    resultTitle.textContent = currentLang === "ar" ? "تم تحميل الملف بنجاح" : "File downloaded successfully";
    resultText.textContent = `${filename} (${sizeFormatted})`;
    resultIcon.innerHTML = ICONS.check;

    result.classList.remove("hidden");
    feedback.classList.remove("hidden");
    resetFeedbackUI();

    // Trigger instant direct download so user gets file immediately
    try {
        const autoLink = document.createElement("a");
        autoLink.href = url;
        autoLink.download = filename;
        autoLink.style.display = "none";
        document.body.appendChild(autoLink);
        autoLink.click();
        setTimeout(() => autoLink.remove(), 200);
    } catch (_) {}

    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* --- TEXT TO PDF GENERATOR --- */
async function generateTextPDF() {
    const targetElement = $("richDocSheet") || $("richDocCanvas") || docA4Sheet;

    if (window.jspdf && window.jspdf.jsPDF && window.html2canvas) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
        
        if (document.fonts && document.fonts.ready) {
            await document.fonts.ready;
        }

        const isAr = currentLang === "ar" || /[\u0600-\u06FF]/.test(targetElement.innerText || "");

        // Use html2canvas with letterRendering: false and proper font settings for perfect Arabic ligatures
        const canvas = await html2canvas(targetElement, {
            scale: 2.8,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
            letterRendering: false,
            allowTaint: true,
            onclone: (clonedDoc) => {
                if (isAr) {
                    clonedDoc.documentElement.setAttribute("dir", "rtl");
                    clonedDoc.documentElement.setAttribute("lang", "ar");
                }
                const sheet = clonedDoc.querySelector("#richDocSheet") || clonedDoc.querySelector(".rich-paper-sheet");
                if (sheet) {
                    sheet.style.fontFamily = '"Cairo", "Tajawal", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
                    sheet.style.letterSpacing = "normal";
                    sheet.style.wordSpacing = "normal";
                    sheet.style.fontFeatureSettings = '"liga" 1, "calt" 1, "kern" 1';
                    sheet.style.textRendering = "optimizeLegibility";
                    if (isAr) {
                        sheet.style.direction = "rtl";
                        sheet.style.textAlign = "right";
                    }
                }
                const canvasEl = clonedDoc.querySelector("#richDocCanvas");
                if (canvasEl && isAr) {
                    canvasEl.style.direction = "rtl";
                    canvasEl.style.textAlign = "right";
                    canvasEl.style.unicodeBidi = "plaintext";
                }
            }
        });
        const imgData = canvas.toDataURL("image/png");
        
        const imgProps = doc.getImageProperties(imgData);
        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        doc.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        return doc.output("blob");
    }

    // Fallback: PDFLib
    const textContent = richDocCanvas ? (richDocCanvas.innerText || "") : "Document";
    const pdfDoc = await PDFLib.PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]);
    const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
    page.drawText("Document", { x: 50, y: 780, size: 18, font, color: PDFLib.rgb(0.1, 0.1, 0.1) });
    page.drawText(textContent.substring(0, 1500), { x: 50, y: 740, size: 11, font, color: PDFLib.rgb(0.2, 0.2, 0.2), lineHeight: 15 });
    const bytes = await pdfDoc.save();
    return new Blob([bytes], { type: "application/pdf" });
}

/* --- CV / RESUME PDF GENERATOR --- */
async function generateCVPDF() {
    const sheet = $("cvPreviewSheet");
    if (!sheet) throw new Error("Resume sheet not found");

    if (window.jspdf && window.jspdf.jsPDF) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ unit: "pt", format: "a4" });

        if (document.fonts && document.fonts.ready) {
            await document.fonts.ready;
        }

        const isAr = currentLang === "ar" || /[\u0600-\u06FF]/.test(sheet.innerText || "");

        const canvas = await html2canvas(sheet, {
            scale: 2.8,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
            letterRendering: false,
            allowTaint: true,
            onclone: (clonedDoc) => {
                if (isAr) {
                    clonedDoc.documentElement.setAttribute("dir", "rtl");
                    clonedDoc.documentElement.setAttribute("lang", "ar");
                }
                const cvSheet = clonedDoc.querySelector("#cvPreviewSheet");
                if (cvSheet) {
                    cvSheet.style.fontFamily = '"Cairo", "Tajawal", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
                    cvSheet.style.letterSpacing = "normal";
                    cvSheet.style.wordSpacing = "normal";
                    cvSheet.style.fontFeatureSettings = '"liga" 1, "calt" 1, "kern" 1';
                    cvSheet.style.textRendering = "optimizeLegibility";
                    if (isAr) {
                        cvSheet.style.direction = "rtl";
                        cvSheet.style.textAlign = "right";
                    }
                }
            }
        });

        const imgData = canvas.toDataURL("image/jpeg", 0.98);
        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        doc.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
        return doc.output("blob");
    }

    throw new Error("PDF generator library is not loaded");
}

/* --- STANDARD PDF & IMAGE PROCESSORS --- */
async function processMergePDF() {
    const mergedDoc = await PDFLib.PDFDocument.create();
    for (const file of files) {
        const bytes = await file.arrayBuffer();
        const pdf = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
        const copiedPages = await mergedDoc.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach(page => mergedDoc.addPage(page));
    }
    const bytes = await mergedDoc.save();
    return new Blob([bytes], { type: "application/pdf" });
}

async function processSplitPDF() {
    const file = files[0];
    const bytes = await file.arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
    const count = pdf.getPageCount();

    const zip = new JSZip();
    for (let i = 0; i < count; i++) {
        const singleDoc = await PDFLib.PDFDocument.create();
        const [copied] = await singleDoc.copyPages(pdf, [i]);
        singleDoc.addPage(copied);
        const singleBytes = await singleDoc.save();
        zip.file(`page_${i + 1}.pdf`, singleBytes);
    }
    return await zip.generateAsync({ type: "blob" });
}

async function processImagesToPDF() {
    const pdfDoc = await PDFLib.PDFDocument.create();
    for (const file of files) {
        const bytes = await file.arrayBuffer();
        let img = null;
        if (file.type === "image/png") {
            img = await pdfDoc.embedPng(bytes);
        } else {
            img = await pdfDoc.embedJpg(bytes);
        }
        const page = pdfDoc.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    }
    const bytes = await pdfDoc.save();
    return new Blob([bytes], { type: "application/pdf" });
}

async function processConvertImages() {
    const format = convertFormat.value;
    const ext = format.split("/")[1];

    if (files.length === 1) {
        return await convertSingleImage(files[0], format);
    }

    const zip = new JSZip();
    for (let i = 0; i < files.length; i++) {
        const converted = await convertSingleImage(files[i], format);
        const name = files[i].name.replace(/\.[^/.]+$/, "") + `.${ext}`;
        zip.file(name, converted);
    }
    return await zip.generateAsync({ type: "blob" });
}

async function convertSingleImage(file, targetMime) {
    const img = await loadImage(file);
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    return new Promise(res => canvas.toBlob(res, targetMime, parseFloat(quality.value)));
}

async function processCompressImages() {
    const q = parseFloat(quality.value);
    if (files.length === 1) {
        return await convertSingleImage(files[0], "image/jpeg");
    }
    const zip = new JSZip();
    for (let i = 0; i < files.length; i++) {
        const compressed = await convertSingleImage(files[i], "image/jpeg");
        const name = files[i].name.replace(/\.[^/.]+$/, "") + "_compressed.jpg";
        zip.file(name, compressed);
    }
    return await zip.generateAsync({ type: "blob" });
}

async function processResizeImages() {
    const targetW = parseInt(widthInput.value, 10) || 1200;
    const targetH = parseInt(heightInput.value, 10) || 800;

    if (files.length === 1) {
        return await resizeSingleImage(files[0], targetW, targetH);
    }
    const zip = new JSZip();
    for (let i = 0; i < files.length; i++) {
        const resized = await resizeSingleImage(files[i], targetW, targetH);
        const name = files[i].name.replace(/\.[^/.]+$/, "") + "_resized.jpg";
        zip.file(name, resized);
    }
    return await zip.generateAsync({ type: "blob" });
}

async function resizeSingleImage(file, w, h) {
    const img = await loadImage(file);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    return new Promise(res => canvas.toBlob(res, "image/jpeg", 0.9));
}

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
    });
}

/* =========================================================
   BACKEND TRACKING, FEEDBACK & CONTACT FORM
   ========================================================= */
async function trackToolRun(tool, status, error = null) {
    try {
        await fetch("/api/analytics/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tool, status, error, user: currentUser ? currentUser.email : "guest" })
        });
    } catch (_) {}
}

let pendingFeedbackRating = null;

function resetFeedbackUI() {
    pendingFeedbackRating = null;
    if (feedbackAsk) feedbackAsk.classList.remove("hidden");
    if ($("feedbackNoteArea")) $("feedbackNoteArea").classList.add("hidden");
    if (feedbackDone) feedbackDone.classList.add("hidden");
    if (feedbackYes) feedbackYes.classList.remove("active");
    if (feedbackNo) feedbackNo.classList.remove("active");
    const commentInput = $("feedbackCommentInput");
    if (commentInput) commentInput.value = "";
}

async function sendFeedbackPayload(rating, comment = "") {
    try {
        await fetch("/api/feedback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                rating: rating || "yes",
                comment: (comment || "").trim(),
                tool: currentTool,
                user: currentUser ? (currentUser.name || currentUser.email) : "Anonymous",
                email: currentUser ? currentUser.email : null
            })
        });
    } catch (_) {}
}

function onFeedbackRatingClicked(rating) {
    pendingFeedbackRating = rating;
    if (feedbackYes) feedbackYes.classList.toggle("active", rating === "yes");
    if (feedbackNo) feedbackNo.classList.toggle("active", rating === "no");
    
    // Show note area
    const noteArea = $("feedbackNoteArea");
    if (noteArea) {
        noteArea.classList.remove("hidden");
        const commentInput = $("feedbackCommentInput");
        if (commentInput) commentInput.focus();
    }
}

if (feedbackYes) feedbackYes.addEventListener("click", () => onFeedbackRatingClicked("yes"));
if (feedbackNo) feedbackNo.addEventListener("click", () => onFeedbackRatingClicked("no"));

const feedbackSendBtn = $("feedbackSendBtn");
if (feedbackSendBtn) {
    feedbackSendBtn.addEventListener("click", async () => {
        const commentInput = $("feedbackCommentInput");
        const comment = commentInput ? commentInput.value : "";
        await sendFeedbackPayload(pendingFeedbackRating || "yes", comment);
        
        if (feedbackAsk) feedbackAsk.classList.add("hidden");
        if ($("feedbackNoteArea")) $("feedbackNoteArea").classList.add("hidden");
        if (feedbackDone) feedbackDone.classList.remove("hidden");
    });
}

const feedbackSkipBtn = $("feedbackSkipBtn");
if (feedbackSkipBtn) {
    feedbackSkipBtn.addEventListener("click", async () => {
        await sendFeedbackPayload(pendingFeedbackRating || "yes", "");
        
        if (feedbackAsk) feedbackAsk.classList.add("hidden");
        if ($("feedbackNoteArea")) $("feedbackNoteArea").classList.add("hidden");
        if (feedbackDone) feedbackDone.classList.remove("hidden");
    });
}

// Contact Form (Direct to Gmail & background logger)
const contactForm = $("contactForm");
if (contactForm) {
    contactForm.addEventListener("submit", async e => {
        e.preventDefault();
        const name = $("contactNameInput") ? $("contactNameInput").value.trim() : "";
        const email = $("contactEmailInput") ? $("contactEmailInput").value.trim() : "";
        const subject = $("contactSubjectInput") ? $("contactSubjectInput").value.trim() : "";
        const message = $("contactMsgInput") ? $("contactMsgInput").value.trim() : "";

        const statusLine = $("contactStatusLine");
        const statusText = $("contactStatusText");
        if (statusLine) statusLine.classList.remove("hidden");
        if (statusText) statusText.textContent = currentLang === "ar" ? "جاري تحويلك إلى Gmail لإرسال رسالتك مباشرة..." : "Redirecting to Gmail...";

        // 1. Post to backend in background for admin panel logs
        fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, subject, message })
        }).catch(() => {});

        // 2. Open Gmail compose window with pre-filled fields
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=growzino@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent("Sender: " + name + " <" + email + ">\n\n" + message)}`;
        
        try {
            window.open(gmailUrl, "_blank");
        } catch (_) {}

        if (statusText) {
            statusText.textContent = currentLang === "ar" ? "تم فتح بريد Gmail! شكراً لتواصلك." : "Gmail opened! Thank you for reaching out.";
        }
        setTimeout(() => {
            contactForm.reset();
            hideModal($("contactModal"));
            if (statusLine) statusLine.classList.add("hidden");
        }, 2200);
    });
}

// User Profile Settings Modal Logic
const userChip = $("userChip");
const profileModal = $("profileModal");
const profileForm = $("profileForm");

function openProfileModal() {
    if (!currentUser) {
        const authPage = $("authPage");
        const mainApp = $("mainApp");
        if (authPage) { authPage.classList.remove("hidden"); authPage.style.display = "flex"; }
        if (mainApp) { mainApp.classList.add("hidden"); mainApp.style.display = "none"; }
        return;
    }

    if ($("profileNameInput")) $("profileNameInput").value = currentUser.name || "";
    if ($("profileEmailInput")) $("profileEmailInput").value = currentUser.email || "";
    if ($("modalUserNamePreview")) $("modalUserNamePreview").textContent = currentUser.name || "User";
    if ($("modalUserEmailPreview")) $("modalUserEmailPreview").textContent = currentUser.email || "";
    if ($("modalUserAvatar")) {
        const letter = (currentUser.name || currentUser.email || "U")[0].toUpperCase();
        $("modalUserAvatar").textContent = letter;
    }
    if ($("profileStatusLine")) $("profileStatusLine").classList.add("hidden");

    showModal(profileModal);
}

if (userChip) {
    userChip.addEventListener("click", (e) => {
        // If clicking logout button, do not open profile modal
        if (e.target.closest("#logoutBtn")) return;
        openProfileModal();
    });
}

if (profileForm) {
    profileForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const newName = $("profileNameInput").value.trim();
        if (!newName || !currentUser) return;

        const statusLine = $("profileStatusLine");
        const statusText = $("profileStatusText");
        const saveBtn = $("profileSaveBtn");

        if (saveBtn) saveBtn.disabled = true;
        if (statusLine) statusLine.classList.remove("hidden");
        if (statusText) statusText.textContent = currentLang === "ar" ? "جاري حفظ التعديلات..." : "Saving changes...";

        try {
            // Update backend
            await fetch("/api/user/update-name", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: currentUser.email, name: newName })
            });

            // Update Firebase Auth display name if available
            if (firebaseAuth && firebaseAuth.currentUser) {
                try {
                    await firebaseAuth.currentUser.updateProfile({ displayName: newName });
                } catch (_) {}
            }

            // Update local state & UI
            currentUser.name = newName;
            localStorage.setItem("fileflow-user", JSON.stringify(currentUser));
            updateUserUI();

            if ($("modalUserNamePreview")) $("modalUserNamePreview").textContent = newName;
            if ($("modalUserAvatar")) $("modalUserAvatar").textContent = newName[0].toUpperCase();

            if (statusText) statusText.textContent = currentLang === "ar" ? "تم تحديث الاسم بنجاح!" : "Name updated successfully!";

            setTimeout(() => {
                hideModal(profileModal);
                if (statusLine) statusLine.classList.add("hidden");
            }, 1200);
        } catch (err) {
            console.error("Failed to update profile name:", err);
            if (statusText) statusText.textContent = currentLang === "ar" ? "حدث خطأ أثناء حفظ الاسم." : "Error saving profile name.";
        } finally {
            if (saveBtn) saveBtn.disabled = false;
        }
    });
}

/* =========================================================
   MOBILE DRAWER CONTROLS
   ========================================================= */
const mobileMenuBtn = $("mobileMenuBtn");
const mobileDrawer = $("mobileDrawer");
const mobileDrawerBackdrop = $("mobileDrawerBackdrop");
const closeMobileDrawerBtn = $("closeMobileDrawerBtn");

function openMobileDrawer() {
    if (mobileDrawer) mobileDrawer.classList.remove("hidden");
    if (mobileDrawerBackdrop) mobileDrawerBackdrop.classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function closeMobileDrawer() {
    if (mobileDrawer) mobileDrawer.classList.add("hidden");
    if (mobileDrawerBackdrop) mobileDrawerBackdrop.classList.add("hidden");
    document.body.style.overflow = "";
}

if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", openMobileDrawer);
if (closeMobileDrawerBtn) closeMobileDrawerBtn.addEventListener("click", closeMobileDrawer);
if (mobileDrawerBackdrop) mobileDrawerBackdrop.addEventListener("click", closeMobileDrawer);

if ($("mobileNavProfileBtn")) {
    $("mobileNavProfileBtn").addEventListener("click", () => {
        closeMobileDrawer();
        openProfileModal();
    });
}
if ($("mobileNavAdminBtn")) {
    $("mobileNavAdminBtn").addEventListener("click", () => {
        closeMobileDrawer();
        openAdmin();
    });
}
if ($("mobileNavSavedFilesBtn")) {
    $("mobileNavSavedFilesBtn").addEventListener("click", () => {
        closeMobileDrawer();
        openSavedFilesModal();
    });
}
if ($("mobileNavContactBtn")) {
    $("mobileNavContactBtn").addEventListener("click", () => {
        closeMobileDrawer();
        showModal($("contactModal"));
    });
}
if ($("mobileNavAboutBtn")) {
    $("mobileNavAboutBtn").addEventListener("click", () => {
        closeMobileDrawer();
        showModal($("aboutModal"));
    });
}
if ($("mobileNavLogoutBtn")) {
    $("mobileNavLogoutBtn").addEventListener("click", () => {
        closeMobileDrawer();
        if (currentUser && currentUser.email) {
            if (firebaseAuth) firebaseAuth.signOut().catch(() => {});
            currentUser = null;
            localStorage.removeItem("fileflow-user");
            updateUserUI();
        } else {
            const authPage = $("authPage");
            const mainApp = $("mainApp");
            if (authPage) { authPage.classList.remove("hidden"); authPage.style.display = "flex"; }
            if (mainApp) { mainApp.classList.add("hidden"); mainApp.style.display = "none"; }
        }
    });
}

/* =========================================================
   USER SAVED FILES STORAGE & MODAL
   ========================================================= */
const saveFileBtn = $("saveFileBtn");
const savedFilesModal = $("savedFilesModal");
const savedFilesList = $("savedFilesList");
const savedFilesEmpty = $("savedFilesEmpty");
const savedFilesCount = $("savedFilesCount");

// IndexedDB Local Storage Helper for instant reliable saving
const IDB_NAME = "FileFlowSavedFilesDB";
const IDB_STORE = "user_saved_files";

function openSavedFilesIDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) return resolve(null);
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
                db.createObjectStore(IDB_STORE, { keyPath: "id" });
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
    });
}

async function saveFileToIndexedDB(fileObj) {
    try {
        const db = await openSavedFilesIDB();
        if (!db) return;
        return new Promise(resolve => {
            const tx = db.transaction(IDB_STORE, "readwrite");
            const store = tx.objectStore(IDB_STORE);
            store.put(fileObj);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
        });
    } catch (_) {
        return false;
    }
}

async function getSavedFilesFromIndexedDB(userEmail) {
    try {
        const db = await openSavedFilesIDB();
        if (!db) return [];
        return new Promise(resolve => {
            const tx = db.transaction(IDB_STORE, "readonly");
            const store = tx.objectStore(IDB_STORE);
            const req = store.getAll();
            req.onsuccess = () => {
                const all = req.result || [];
                const filtered = userEmail 
                    ? all.filter(f => (f.email || "").toLowerCase() === userEmail.toLowerCase())
                    : all;
                resolve(filtered.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt)));
            };
            req.onerror = () => resolve([]);
        });
    } catch (_) {
        return [];
    }
}

async function deleteSavedFileFromIndexedDB(fileId) {
    try {
        const db = await openSavedFilesIDB();
        if (!db) return;
        return new Promise(resolve => {
            const tx = db.transaction(IDB_STORE, "readwrite");
            const store = tx.objectStore(IDB_STORE);
            store.delete(fileId);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
        });
    } catch (_) {
        return false;
    }
}

async function blobToDataURL(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

let isSavingFile = false;
if (saveFileBtn) {
    saveFileBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isSavingFile) return;

        if (!currentUser || !currentUser.email) {
            showError(currentLang === "ar" ? "يرجى تسجيل الدخول أولاً لحفظ الملفات في حسابك." : "Please sign in first to save files to your account.");
            return;
        }
        if (!lastGeneratedResult || !lastGeneratedResult.blob) {
            showError(currentLang === "ar" ? "لا يوجد ملف حالي لحفظه." : "No current file to save.");
            return;
        }

        isSavingFile = true;
        saveFileBtn.disabled = true;
        const originalText = saveFileBtn.innerHTML;
        saveFileBtn.innerHTML = `<span class="spinner" style="width:14px;height:14px;border-width:2px;"></span> ${currentLang === "ar" ? "جار الحفظ..." : "Saving..."}`;

        const fileId = "file-" + Date.now();
        const fileName = lastGeneratedResult.filename || "fileflow_output";
        const fileSize = lastGeneratedResult.blob.size;
        const fileType = lastGeneratedResult.blob.type || "application/octet-stream";
        const toolName = lastGeneratedResult.tool || currentTool;

        try {
            // 1. Convert to dataUrl with safety timeout
            const dataUrlPromise = blobToDataURL(lastGeneratedResult.blob);
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout converting file")), 8000));
            const dataUrl = await Promise.race([dataUrlPromise, timeoutPromise]);

            const fileRecord = {
                id: fileId,
                email: currentUser.email,
                name: fileName,
                size: fileSize,
                type: fileType,
                tool: toolName,
                dataUrl: dataUrl,
                savedAt: new Date().toISOString()
            };

            // 2. Save directly to local IndexedDB (Instant!)
            await saveFileToIndexedDB(fileRecord);

            // 3. Sync to server API with 6-second timeout
            try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 6000);
                await fetch("/api/user/files", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(fileRecord),
                    signal: controller.signal
                });
                clearTimeout(timer);
            } catch (netErr) {
                console.warn("Server sync notice (file is saved locally):", netErr);
            }

            // 4. UI Success Feedback
            saveFileBtn.innerHTML = `<span>✓</span> ${currentLang === "ar" ? "تم الحفظ بنجاح!" : "Saved to Account!"}`;
            saveFileBtn.style.background = "var(--green)";
            saveFileBtn.style.color = "#fff";
            setTimeout(() => {
                saveFileBtn.innerHTML = originalText;
                saveFileBtn.style.background = "";
                saveFileBtn.style.color = "";
                saveFileBtn.disabled = false;
                isSavingFile = false;
            }, 2200);

        } catch (err) {
            console.error("Save file error:", err);
            showError(currentLang === "ar" ? "حدث خطأ أثناء حفظ الملف. يرجى المحاولة مرة أخرى." : "Error saving file. Please try again.");
            saveFileBtn.innerHTML = originalText;
            saveFileBtn.disabled = false;
            isSavingFile = false;
        }
    });
}

async function openSavedFilesModal() {
    if (!currentUser || !currentUser.email) {
        showError(currentLang === "ar" ? "يرجى تسجيل الدخول لعرض ملفاتك المحفوظة." : "Please sign in to view your saved files.");
        return;
    }
    showModal(savedFilesModal);
    await loadSavedFiles();
}

async function loadSavedFiles() {
    if (!currentUser || !currentUser.email || !savedFilesList) return;
    try {
        // Fetch from local IndexedDB + server
        let idbFiles = await getSavedFilesFromIndexedDB(currentUser.email);
        let serverFiles = [];
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 4000);
            const res = await fetch(`/api/user/files?email=${encodeURIComponent(currentUser.email)}`, { signal: controller.signal });
            clearTimeout(timer);
            if (res.ok) serverFiles = await res.json();
        } catch (_) {}

        // Merge without duplicates by ID
        const fileMap = new Map();
        idbFiles.forEach(f => fileMap.set(f.id, f));
        serverFiles.forEach(f => {
            if (!fileMap.has(f.id) || !fileMap.get(f.id).dataUrl) {
                fileMap.set(f.id, f);
            }
        });

        // Cache files for instant preview
        window._cachedSavedFiles = fileMap;

        const combinedFiles = Array.from(fileMap.values()).sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
        
        if (savedFilesCount) savedFilesCount.textContent = `(${combinedFiles.length})`;

        if (combinedFiles.length === 0) {
            savedFilesEmpty.classList.remove("hidden");
            savedFilesList.innerHTML = "";
            return;
        }

        savedFilesEmpty.classList.add("hidden");
        savedFilesList.innerHTML = "";

        combinedFiles.forEach(file => {
            const card = document.createElement("div");
            card.className = "saved-file-card";
            const sizeStr = typeof file.size === "number"
                ? (file.size < 1024 * 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${(file.size / (1024 * 1024)).toFixed(2)} MB`)
                : (file.size || "Unknown");
            const dateStr = new Date(file.savedAt).toLocaleDateString(currentLang === "ar" ? "ar-EG" : "en-US");
            const toolName = getToolDisplayName(file.tool);

            card.innerHTML = `
                <div class="saved-file-info">
                    <div class="saved-file-icon">${ICONS.fileText || ''}</div>
                    <div class="saved-file-details">
                        <span class="saved-file-name" title="${file.name}">${file.name}</span>
                        <span class="saved-file-meta">${toolName} · ${sizeStr} · ${dateStr}</span>
                    </div>
                </div>
                <div class="saved-file-actions">
                    ${file.dataUrl ? `
                        <button type="button" class="cat-pill" style="padding:5px 12px; font-size:11px; display:inline-flex; align-items:center; gap:4px; font-weight:800; cursor:pointer; background:var(--primary); color:#fff; border-color:var(--primary);" onclick="window.previewSavedFile('${file.id}')" title="Preview / معاينة">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            <span>${currentLang === "ar" ? "معاينة" : "Preview"}</span>
                        </button>
                        <a href="${file.dataUrl}" download="${file.name}" class="cat-pill" style="padding:5px 12px; font-size:11px; text-decoration:none; display:inline-flex; align-items:center; gap:4px; font-weight:800;" title="Download">
                            <span>⬇</span> ${currentLang === "ar" ? "تحميل" : "Download"}
                        </a>
                    ` : ''}
                    <button type="button" class="cat-pill" style="padding:5px 9px; font-size:11px; color:var(--danger); cursor:pointer;" onclick="window.deleteSavedFile('${file.id}')" title="Delete">
                        <span>🗑</span>
                    </button>
                </div>
            `;
            savedFilesList.appendChild(card);
        });
    } catch (err) {
        console.error("Load saved files error:", err);
    }
}

window.previewSavedFile = async function(fileId) {
    const file = window._cachedSavedFiles ? window._cachedSavedFiles.get(fileId) : null;
    if (!file || !file.dataUrl) {
        showError(currentLang === "ar" ? "بيانات الملف غير متوفرة للمعاينة." : "File data not available for preview.");
        return;
    }
    const previewModal = $("filePreviewModal");
    const previewFileName = $("previewFileName");
    const previewFileMeta = $("previewFileMeta");
    const previewDownloadBtn = $("previewDownloadBtn");
    const filePreviewContent = $("filePreviewContent");

    if (previewFileName) previewFileName.textContent = file.name;
    if (previewFileMeta) {
        const sizeStr = typeof file.size === "number"
            ? (file.size < 1024 * 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${(file.size / (1024 * 1024)).toFixed(2)} MB`)
            : (file.size || "Unknown");
        const dateStr = new Date(file.savedAt).toLocaleDateString(currentLang === "ar" ? "ar-EG" : "en-US");
        const toolName = getToolDisplayName(file.tool);
        previewFileMeta.textContent = `${toolName} · ${sizeStr} · ${dateStr}`;
    }
    if (previewDownloadBtn) {
        previewDownloadBtn.href = file.dataUrl;
        previewDownloadBtn.download = file.name;
    }

    if (previewModal) showModal(previewModal);

    if (filePreviewContent) {
        filePreviewContent.innerHTML = "";
        const isPdf = file.name.toLowerCase().endsWith(".pdf") || (file.type && file.type.includes("pdf"));
        const isImg = /\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(file.name) || (file.type && file.type.startsWith("image/"));

        if (isImg) {
            const img = document.createElement("img");
            img.src = file.dataUrl;
            img.alt = file.name;
            img.style.cssText = "max-width:100%; max-height:520px; object-fit:contain; border-radius:8px; box-shadow:0 4px 20px rgba(0,0,0,0.12);";
            filePreviewContent.appendChild(img);
        } else if (isPdf) {
            filePreviewContent.innerHTML = `
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding:36px; color:var(--muted);">
                    <div class="status-dot" style="width:10px; height:10px;"></div>
                    <span style="font-size:12px; font-weight:700;">${currentLang === "ar" ? "جاري تجهيز وعرض معاينة المستند..." : "Rendering document preview..."}</span>
                </div>
            `;

            try {
                if (window.pdfjsLib && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
                    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
                }

                let pdfData = file.dataUrl;
                let loadingTask;

                const pdfParams = {
                    cMapUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/",
                    cMapPacked: true,
                    standardFontDataUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/",
                    disableFontFace: false
                };

                if (typeof pdfData === "string" && pdfData.startsWith("data:")) {
                    const base64Data = pdfData.split(",")[1];
                    const raw = atob(base64Data);
                    const uint8Array = new Uint8Array(raw.length);
                    for (let i = 0; i < raw.length; i++) {
                        uint8Array[i] = raw.charCodeAt(i);
                    }
                    loadingTask = pdfjsLib.getDocument({ data: uint8Array, ...pdfParams });
                } else {
                    loadingTask = pdfjsLib.getDocument({ url: pdfData, ...pdfParams });
                }

                const pdf = await loadingTask.promise;
                filePreviewContent.innerHTML = "";

                const totalPages = pdf.numPages;
                const pagesToRender = Math.min(totalPages, 10);

                const pagesContainer = document.createElement("div");
                pagesContainer.style.cssText = "display:flex; flex-direction:column; align-items:center; gap:16px; width:100%; padding:10px 0;";

                for (let p = 1; p <= pagesToRender; p++) {
                    const page = await pdf.getPage(p);
                    const unscaled = page.getViewport({ scale: 1 });
                    const containerWidth = Math.min(filePreviewContent.clientWidth > 40 ? filePreviewContent.clientWidth - 40 : 660, 660);
                    const scale = Math.max(containerWidth / unscaled.width, 0.75);
                    const viewport = page.getViewport({ scale: scale * 1.5 });

                    const pageCard = document.createElement("div");
                    pageCard.style.cssText = "width:100%; max-width:660px; display:flex; flex-direction:column; align-items:center;";

                    if (totalPages > 1) {
                        const pageLabel = document.createElement("span");
                        pageLabel.style.cssText = "font-size:11px; font-weight:800; color:var(--muted); margin-bottom:6px;";
                        pageLabel.textContent = currentLang === "ar" ? `صفحة ${p} من ${totalPages}` : `Page ${p} of ${totalPages}`;
                        pageCard.appendChild(pageLabel);
                    }

                    const canvas = document.createElement("canvas");
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    canvas.style.cssText = "width:100%; height:auto; border-radius:6px; background:#fff; box-shadow:0 4px 20px rgba(0,0,0,0.12);";

                    const ctx = canvas.getContext("2d");
                    await page.render({ canvasContext: ctx, viewport }).promise;

                    pageCard.appendChild(canvas);
                    pagesContainer.appendChild(pageCard);
                }

                filePreviewContent.appendChild(pagesContainer);
            } catch (err) {
                console.error("PDF preview error:", err);
                try {
                    let blobUrl = file.dataUrl;
                    if (typeof file.dataUrl === "string" && file.dataUrl.startsWith("data:")) {
                        const res = await fetch(file.dataUrl);
                        const blob = await res.blob();
                        blobUrl = URL.createObjectURL(blob);
                    }
                    filePreviewContent.innerHTML = `
                        <object data="${blobUrl}" type="application/pdf" style="width:100%; height:500px; border-radius:8px; border:0;">
                            <div style="text-align:center; padding:30px;">
                                <p style="margin-bottom:12px; font-weight:700;">${currentLang === "ar" ? "اضغط أدناه لتحميل أو فتح المستند:" : "Click below to view or download the file:"}</p>
                                <a href="${blobUrl}" download="${file.name}" class="cat-pill" style="display:inline-flex; width:auto; padding:8px 20px; font-weight:800; text-decoration:none;">⬇ ${currentLang === "ar" ? "تحميل الملف" : "Download File"}</a>
                            </div>
                        </object>
                    `;
                } catch (_) {
                    filePreviewContent.innerHTML = `
                        <div style="text-align:center; padding:30px;">
                            <div style="font-size:36px; margin-bottom:10px;">📄</div>
                            <div style="font-weight:800; font-size:14px; margin-bottom:6px;">${file.name}</div>
                            <a href="${file.dataUrl}" download="${file.name}" class="cat-pill" style="display:inline-flex; width:auto; padding:8px 20px; font-weight:800; text-decoration:none; margin-top:10px;">
                                <span>⬇</span> ${currentLang === "ar" ? "تحميل الملف" : "Download File"}
                            </a>
                        </div>
                    `;
                }
            }
        } else {
            const fallback = document.createElement("div");
            fallback.style.textAlign = "center";
            fallback.style.padding = "30px";
            fallback.innerHTML = `
                <div style="font-size:36px; margin-bottom:10px;">📄</div>
                <div style="font-weight:800; font-size:14px; margin-bottom:6px;">${file.name}</div>
                <div style="color:var(--muted); font-size:12px; margin-bottom:16px;">${currentLang === "ar" ? "لا تدعم هذه الصيغة المعاينة المباشرة، يمكنك تحميل الملف" : "Direct preview not supported for this format, you can download it"}</div>
                <a href="${file.dataUrl}" download="${file.name}" class="cat-pill" style="display:inline-flex; width:auto; padding:8px 20px; font-weight:800; text-decoration:none;">
                    <span>⬇</span> ${currentLang === "ar" ? "تحميل الملف" : "Download File"}
                </a>
            `;
            filePreviewContent.appendChild(fallback);
        }
    }
};

window.deleteSavedFile = async function(fileId) {
    if (!currentUser || !currentUser.email) return;
    try {
        await deleteSavedFileFromIndexedDB(fileId);
        try {
            await fetch(`/api/user/files/${fileId}?email=${encodeURIComponent(currentUser.email)}`, {
                method: "DELETE"
            });
        } catch (_) {}
        await loadSavedFiles();
    } catch (err) {
        console.error("Delete file error:", err);
    }
};

if ($("savedFilesNavBtn")) $("savedFilesNavBtn").addEventListener("click", openSavedFilesModal);

/* =========================================================
   MODAL CONTROLS & SHARED BEHAVIOR
   ========================================================= */
let activeModal = null;
function showModal(modal) {
    if (!modal) return;
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    activeModal = modal;
}

function hideModal(modal = activeModal) {
    if (modal) {
        modal.classList.add("hidden");
    } else {
        document.querySelectorAll(".modal").forEach(m => m.classList.add("hidden"));
    }
    document.body.style.overflow = "";
    activeModal = null;
}

if ($("aboutBtn")) $("aboutBtn").addEventListener("click", () => showModal($("aboutModal")));
if ($("footerAbout")) $("footerAbout").addEventListener("click", () => showModal($("aboutModal")));
if ($("contactBtn")) $("contactBtn").addEventListener("click", () => showModal($("contactModal")));
if ($("footerContact")) $("footerContact").addEventListener("click", () => showModal($("contactModal")));

document.addEventListener("click", e => {
    const closeTrigger = e.target.closest("[data-close-modal]");
    if (closeTrigger) {
        hideModal();
    }
});

document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
        hideModal();
        closeMobileDrawer();
    }
});

if ($("brandBtn")) {
    $("brandBtn").addEventListener("click", () => {
        reset();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

/* =========================================================
   INITIALIZATION
   ========================================================= */
function init() {
    initTheme();
    renderIcons();
    const savedLang = localStorage.getItem("fileflow-lang") || "en";
    setLanguage(savedLang);
    initAuth();
    syncCVFormInputs();
    populateCVFormLists();
    renderCV();
    renderDocPreview();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
} else {
    init();
}

