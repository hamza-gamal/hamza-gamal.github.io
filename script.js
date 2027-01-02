const hgSplash = document.getElementById("hgSplash");
if (hgSplash && hgSplash.style.display !== "none") {
  window.setTimeout(() => {
    hgSplash.classList.add("hide");
    document.body.classList.remove("splash-active");
  }, 1400);
}

const toast = document.getElementById("toast");
const skillExampleToggle = document.querySelector(".skill-example-toggle");
const skills3dExample = document.querySelector(".skills-3d-example");
const menuToggle = document.querySelector(".icon-nav");
const mobileMenu = document.querySelector(".nav-phone");

let toastTimeout;

function toggleMobileMenu() {
  const isOpen = mobileMenu.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

menuToggle?.addEventListener("click", toggleMobileMenu);
menuToggle?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleMobileMenu();
  }
});

mobileMenu?.querySelectorAll(".nav-links-phone a").forEach((link) => {
  link.addEventListener("click", () => mobileMenu.classList.remove("is-open"));
});

skillExampleToggle?.addEventListener("click", () => {
  const isVisible = skills3dExample.classList.toggle("is-visible");

  skillExampleToggle.setAttribute("aria-expanded", String(isVisible));
  skills3dExample.setAttribute("aria-hidden", String(!isVisible));
  const arMode = (localStorage.getItem("portfolio-lang") || "en") === "ar";
  skillExampleToggle.textContent = isVisible
    ? (arMode ? "إخفاء المثال" : "Hide Example")
    : (arMode ? "عرض مثال" : "Example");
});

let toastHovered = false;
let toastRemain = 4200;
let toastStartedAt = 0;

function scheduleToastDismiss(delay) {
  clearTimeout(toastTimeout);
  toastRemain = Math.max(400, delay);
  toastStartedAt = Date.now();
  toastTimeout = setTimeout(() => {
    if (toastHovered || toast?.matches?.(":hover")) return;
    dismissToast(0, 1);
  }, toastRemain);
}

function dismissToast(swipeDirX = 0, swipeDirY = 1) {
  if (!toast) return;
  clearTimeout(toastTimeout);
  toastHovered = false;
  toast.classList.remove("is-dragging");
  const tx = swipeDirX ? `${swipeDirX * 140}px` : "0px";
  const ty = swipeDirY > 0 && !swipeDirX ? "36px" : "0px";
  toast.style.transform = `translate(${tx}, ${ty}) scale(0.95)`;
  toast.classList.remove("show");
  setTimeout(() => {
    toast.style.transform = "";
    toast.style.opacity = "";
  }, 260);
}

function showToast(message, type = "success") {
  if (!toast) return;
  clearTimeout(toastTimeout);
  toastHovered = false;
  toast.style.transform = "";
  toast.style.opacity = "";
  toast.textContent = message;
  toast.className = "";
  toast.classList.add(type);
  void toast.offsetWidth;
  toast.classList.add("show");

  scheduleToastDismiss(4200);
}

if (toast) {
  let dragStartX = 0;
  let dragStartY = 0;
  let curX = 0;
  let curY = 0;
  let isDraggingToast = false;

  const pauseToastTimer = () => {
    if (!toast.classList.contains("show") || toastHovered) return;
    toastHovered = true;
    clearTimeout(toastTimeout);
    toastRemain = Math.max(400, toastRemain - (Date.now() - toastStartedAt));
  };
  const resumeToastTimer = () => {
    if (!toastHovered) return;
    toastHovered = false;
    if (toast.classList.contains("show") && !isDraggingToast) {
      scheduleToastDismiss(toastRemain);
    }
  };
  toast.addEventListener("mouseenter", pauseToastTimer);
  toast.addEventListener("pointerenter", pauseToastTimer);
  toast.addEventListener("mouseleave", resumeToastTimer);
  toast.addEventListener("pointerleave", resumeToastTimer);

  toast.addEventListener("pointerdown", (e) => {
    if (!toast.classList.contains("show")) return;
    isDraggingToast = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    curX = 0;
    curY = 0;
    clearTimeout(toastTimeout);
    toast.classList.add("is-dragging");
    try { toast.setPointerCapture(e.pointerId); } catch {}
  });

  toast.addEventListener("pointermove", (e) => {
    if (!isDraggingToast) return;
    curX = Math.min(24, e.clientX - dragStartX);
    curY = Math.max(-12, e.clientY - dragStartY);
    toast.style.transform = `translate(${curX}px, ${curY}px)`;
    const fade = Math.max(0.25, 1 - (Math.abs(curX) + Math.max(0, curY)) / 140);
    toast.style.opacity = String(fade);
  });

  const endToastDrag = (e) => {
    if (!isDraggingToast) return;
    isDraggingToast = false;
    toast.classList.remove("is-dragging");
    try { toast.releasePointerCapture(e.pointerId); } catch {}
    if (curX < -42 || curY > 22) {
      dismissToast(curX < -20 ? -1 : 0, curY > 15 ? 1 : 0);
    } else {
      toast.style.transform = "";
      toast.style.opacity = "";
      toastTimeout = setTimeout(() => dismissToast(0, 1), 2800);
    }
  };
  toast.addEventListener("pointerup", endToastDrag);
  toast.addEventListener("pointercancel", endToastDrag);
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@.][^\s@]*@[^\s@.]+(\.[^\s@.]+)+$/;
  return emailRegex.test(email);
}

// Language (EN/AR) + FAQ + Navbar Profile Menu + Account/Settings + Meta-style SSO + ChatGPT Composer + Admin Hub
(function initPortfolioApp() {
  document.body.classList.remove("light-mode");
  localStorage.removeItem("portfolio-theme");

  const I18N = {
    en: {
      navHome: "Home",
      navAbout: "About",
      navServices: "Services",
      navProjects: "Projects",
      navSkills: "Skills",
      navContact: "Contact",
      heroWelcome: "Welcome",
      heroWelcomeSub: "to My portfolio",
      heroName: "HAMZA GAMAL",
      heroRole: "Frontend Developer | Designer | Programming Engineer",
      heroBtnWork: "View Work",
      heroBtnTalk: "Let's Talk",
      heroCodevTitle: "CODEV Studio — Founder & CEO",
      heroCodevDesc: "My software company building web apps & client solutions.",
      aboutHeading: "About",
      aboutSub: "My Web Tech Stack",
      aboutMeKicker: "About Me",
      aboutHiTitle: "Hi, I'm Hamza Gamal 👋",
      aboutBodyHtml: 'I\'m an Egyptian Front-End Developer. I can help you create and build a custom website exactly how you want it. To check out my projects, learn more about me, or get in touch, click on <a style="text-decoration: underline" href="#Contact">Contact</a>, and choose your preferred way, or simply text me right on WhatsApp.',
      statProjects: "Projects",
      statDetail: "Attention to detail",
      statResponsive: "Responsive Design",
      servicesHeading: "Services",
      servicesSub: "What can I do for you ?",
      srv1Title: "Graphic Design",
      srv1Desc: "Graphic design is the process of visual communication and problem-solving using one or more of typography, photography and illustration.",
      srv2Title: "UI & UX",
      srv2Desc: "Process of enhancing user satisfaction with a product by improving the usability, accessibility, and pleasure provided in the interaction.",
      srv3Title: "Web Design",
      srv3Desc: "Web design encompasses many different skills and disciplines in the production and maintenance of websites.",
      srv4Title: "Web Development",
      srv4Desc: "Web development is a broad term for the work involved in developing a web site for the Internet or an intranet.",
      projectsHeading: "Projects",
      projectsSub: "Check Out My Work",
      projQuranDesc: "An online website containing the entire Holy Quran for reading and listening, featuring a modern dark & light sidebar interface, bookmarks, audio playlists, and cloud sync.",
      projHgDesc: "This is my portfolio. featuring a clean, elegant, and easy-to-use user interface. It displays my skills, projects, and personal information",
      projGridDesc: "Smart interactive data grids with Excel-compatible formulas (fx), multi-cell selection, custom formatting, dark/light modes, CSV & JSON backup, and real-time cloud sync across devices.",
      projNoteDesc: "Your all-in-one personal workspace combining Notes, Media Saving, Phone Link, File Management, Reminders, Chat Mode, and cloud sync.",
      projSaveDesc: "Free hybrid AI assistant with Arabic & English clarity, voice dictation, Ctrl+V image vision, Pinned threads, and deep CODEV sync.",
      skillsHeading: "Skills",
      skillsSub: "My Web Tech Stack",
      skHtmlDesc: "Semantic, accessible markup and SEO-ready web structure.",
      skCssDesc: "Modern layouts with Grid, Flexbox, animations, and custom themes.",
      skJsDesc: "Interactive web apps, clean DOM logic, APIs, and real-time sync.",
      skUiTitle: "UI Design",
      skUiDesc: "Sharp, high-contrast interfaces with modern visual hierarchy.",
      skUxTitle: "UX Design",
      skUxDesc: "Smooth user flows, fast interactions, and thoughtful usability.",
      skRespTitle: "Responsive Design",
      skRespDesc: "Seamless layouts across desktop, tablet, and mobile screens.",
      sk3dTitle: "3D",
      sk3dDesc: "Interactive CSS 3D transforms, perspective scenes, and motion.",
      skExampleShow: "Example",
      skExampleHide: "Hide Example",
      sk3dHeading: "3D Example",
      sk3dHint: "Hover over the cube to pause the animation.",
      cardEmailLabel: "Email",
      cardWaLabel: "WhatsApp",
      cardWaSub: "Chat on WhatsApp",
      cardLocLabel: "Location",
      cardLocSub: "Giza , Egypt",
      footerRole: "Frontend Developer | student | Programming engineer",
      footerCopy: "Made by Hamza Gamal © 2025 - 2026",
      footerLogoName: "Hamza Gamal",
      orLabel: "OR",
      contactHeading: "Contact",
      contactSub: "Live chat directly with Hamza.",
      chatHeaderTitle: "Live Support Chat",
      chatHeaderSub: "Start a conversation or select a ticket",
      ticketsDrawerTitle: "Conversations",
      welcomeAskTitle: "How can Hamza help you today?",
      welcomeAskSub: "Choose a topic or type your message below to chat live.",
      sectionLanguage: "LANGUAGE",
      adminBadge: "Management",
      adminControlsLabel: "Manage:",
      adminOverviewTitle: "Support Management Console",
      adminOverviewDesc: "Select any client conversation from the menu or recent list to respond and manage its status.",
      aovTotal: "Total",
      aovWaiting: "Active",
      stopTicketBtn: "Close / Stop",
      reopenBtn: "Reopen",
      cancelDeleteTicketBtn: "Delete",
      pinBtn: "Pin",
      unpinBtn: "Unpin",
      quickReplyBtn: "Quick Reply",
      banUserBtn: "Ban User",
      unbanUserBtn: "Unban User",
      pinnedCountLabel: "Pinned",
      visitorBannedMsg: "Your account has been restricted from sending new messages to Hamza.",
      undoBtn: "Undo",
      saveBtn: "Save",
      copyScriptBtn: "Copy 8-line Apps Script Code",
      adminEmailRelaySection: "CLIENT REPLY EMAILS (BOSS)",
      adminEmailRelayDesc: "Paste your Google Apps Script Web App URL once so visitors receive an automatic email from your Gmail whenever you reply.",
      signInBtn: "Sign in",
      menuAccount: "Profile",
      menuSettings: "Settings",
      menuSignOut: "Sign Out",
      profileTitle: "Profile",
      profileSub: "Manage your account details.",
      emailLabel: "Email",
      nameInAppLabel: "Name in the site",
      cancelBtn: "Cancel",
      saveNameBtn: "Save name",
      settingsTitle: "Settings",
      settingsDesc: "Language and account preferences synced across devices.",
      langLabel: "Language",
      langSub: "English or Arabic interface",
      faqTitle: "Frequently Asked Questions",
      loginGateNote: "Sign in is required to start a conversation or send messages.",
      startHereTitle: "Start Here",
      sqWebTitle: "Build Website",
      sqWebDesc: "Custom site or web app",
      sqAppsTitle: "Codev Apps",
      sqAppsDesc: "Note, Grid, or Quran help",
      sqCollabTitle: "Collaborate",
      sqCollabDesc: "Work or team project",
      sqIdeaTitle: "Question",
      sqIdeaDesc: "Idea to improve a project",
      attachPhoto: "Add photo / screenshot",
      attachFile: "Attach file",
      voiceReady: "Voice message ready",
      voiceStop: "Done",
      ssoDetectedPill: "Continue with Codev Account",
      ssoPromptDesc: "You're signed in on Codev Axis / Codev. Continue with the same email here to message or view your tickets.",
      ssoUseAnother: "Use another account",
      ssoSkip: "Browse without signing in",
      authModalTitle: "Sign in to Hamza Gamal",
      authModalSub: "Choose how you'd like to sign in or create an account.",
      continueGoogle: "Continue with Google",
      usePhoneOrEmail: "Use phone or email",
      backBtn: "Back",
      emailTab: "Email",
      phoneTab: "Phone",
      createAccountLink: "Need an account? Create one",
      signInInsteadLink: "Already have an account? Sign in",
      sendCodeBtn: "Send verification code",
      verifyCodeBtn: "Verify & Continue",
      newTicketBtn: "New Ticket",
      adminInboxBtn: "Admin Inbox",
      openNewBtn: "+ Open New Ticket",
      ticketClosedMsg: "Ticket closed — conversation resolved",
      allFilter: "All",
      unansweredFilter: "Unanswered",
      openFilter: "Open",
      closedFilter: "Closed",
      bannedFilter: "Banned",
      recentsTitle: "Recents",
      searchConvPh: "Search conversations...",
      topicPh: "Topic / Project (e.g. Website Request, Bug, Question)",
      msgPh: "Write your message here...",
      replyPh: "Write a reply...",
      noConvEmpty: "No conversations yet. Start one!",
      noMatchEmpty: "No matching tickets.",
      signinToViewTickets: "Sign in to view your tickets and chat live.",
      opened: "Opened",
      reviewing: "Reviewing",
      replied: "Replied",
      closed: "Closed",
      faqs: [
        { q: "Why do I need to sign in to send a message?", a: "Signing in keeps your support conversations synced privately across all your devices so you never lose Hamza's replies." },
        { q: "Can I use my Codev Note or Codev Grid account?", a: "Yes! If you're already signed in on Codev Note, Codev Grid, or Quran, you'll get a 1-click prompt to continue with the same account here." },
        { q: "How fast will Hamza reply?", a: "Every new ticket sends an instant notification to Hamza so he can review and reply directly inside this chat." },
        { q: "Can I send voice notes, files, or website requests?", a: "Yes — click the paperclip or photo icon to attach files/screenshots, or press the mic icon to record a voice message." }
      ]
    },
    ar: {
      navHome: "الرئيسية",
      navAbout: "عني",
      navServices: "الخدمات",
      navProjects: "المشاريع",
      navSkills: "المهارات",
      navContact: "تواصل",
      heroWelcome: "أهلاً بك",
      heroWelcomeSub: "في ملفي الشخصي",
      heroName: "حمزة جمال",
      heroRole: "مطور واجهات أمامية | مصمم | مهندس برمجيات",
      heroBtnWork: "تصفح أعمالي",
      heroBtnTalk: "تواصل معي",
      heroCodevTitle: "CODEV Studio — المؤسس والمدير التنفيذي",
      heroCodevDesc: "شركتي البرمجية لتطوير تطبيقات الويب والحلول الرقمية.",
      aboutHeading: "عني",
      aboutSub: "خبراتي وتقنياتي",
      aboutMeKicker: "من أنا",
      aboutHiTitle: "أهلاً، أنا حمزة جمال 👋",
      aboutBodyHtml: 'أنا مطور واجهات أمامية مصري، أساعدك في تصميم وبناء موقع مخصص بالضبط كما تريد. لاستعراض أعمالي أو معرفة المزيد عني أو للتواصل، اضغط على <a style="text-decoration: underline" href="#Contact">تواصل</a> واختر الطريقة المناسبة، أو راسلني مباشرة عبر واتساب أو الشات المباشر.',
      statProjects: "مشروع",
      statDetail: "اهتمام بأدق التفاصيل",
      statResponsive: "تصميم متجاوب 100%",
      servicesHeading: "الخدمات",
      servicesSub: "كيف أستطيع مساعدتك؟",
      srv1Title: "التصميم الجرافيكي",
      srv1Desc: "التصميم الجرافيكي هو فن التواصل البصري وحل المشكلات باستخدام الخطوط والصور والرسوم بأسلوب احترافي.",
      srv2Title: "تصميم UI & UX",
      srv2Desc: "تحسين تجربة المستخدم ورفع سهولة الاستخدام والوضوح وجعل التفاعل مع الموقع ممتعًا وسلسًا.",
      srv3Title: "تصميم المواقع",
      srv3Desc: "تصميم واجهات مواقع عصرية متناسقة بصريًا وسريعة الاستجابة لمختلف الشاشات.",
      srv4Title: "تطوير وبرمجة المواقع",
      srv4Desc: "برمجة وبناء تطبيقات ومواقع ويب سريعة وآمنة ومتكاملة من الفكرة حتى النشر.",
      projectsHeading: "المشاريع",
      projectsSub: "اطلع على أعمالي",
      projQuranDesc: "موقع متكامل لقراءة القرآن الكريم والاستماع للتلاوات، بتصميم داكن وفاتح، قوائم تشغيل، علامات حفظ، ومزامنة سحابية.",
      projHgDesc: "موقعي الشخصي (البورتفوليو)، بتصميم أنيق وسهل الاستخدام يعرض مهاراتي ومشاريعي وطرق التواصل والشات المباشر.",
      projGridDesc: "جداول بيانات ذكية وتفاعلية بدعم معادلات Excel (fx)، تحديد متعدد، تنسيقات مخصصة، تصدير ومزامنة سحابية.",
      projNoteDesc: "محورك الشخصي المتكامل (بديل Note & Save): يجمع الملاحظات، حفظ الميديا، ربط الهاتف، إدارة الملفات، التذكيرات، والمزامنة السحابية.",
      projSaveDesc: "مساعد ذكاء اصطناعي مجاني هجين بالعربية والإنجليزية يدعم الإملاء الصوتي الحي، تحليل الصور بـ Ctrl+V، تثبيت المحادثات، والربط مع CODEV.",
      skillsHeading: "المهارات",
      skillsSub: "أدواتي وتقنياتي في الويب",
      skHtmlDesc: "هيكلة نظيفة ودلالية للمحتوى متوافقة مع محركات البحث ومعايير الوصول.",
      skCssDesc: "تنسيقات حديثة بـ Grid وFlexbox، أنيميشن ناعم، ودعم الثيمات المتعددة.",
      skJsDesc: "تطبيقات ويب تفاعلية، منطق برمجي نظيف، ربط APIs، ومزامنة لحظية.",
      skUiTitle: "تصميم الواجهات (UI)",
      skUiDesc: "واجهات عالية الوضوح والجاذبية بتدرج بصري عصري.",
      skUxTitle: "تجربة المستخدم (UX)",
      skUxDesc: "مسارات استخدام سلسة وتفاعلات سريعة ومدروسة للمستخدم.",
      skRespTitle: "التصميم المتجاوب",
      skRespDesc: "عرض مثالي ومتناسق على الكمبيوتر والتابلت والهواتف.",
      sk3dTitle: "تصميم 3D",
      sk3dDesc: "تحويلات CSS ثلاثية الأبعاد ومشاهد وحركات تفاعلية.",
      skExampleShow: "عرض مثال",
      skExampleHide: "إخفاء المثال",
      sk3dHeading: "مثال 3D",
      sk3dHint: "ضع الماوس على المكعب لإيقاف الحركة.",
      cardEmailLabel: "البريد الإلكتروني",
      cardWaLabel: "واتساب",
      cardWaSub: "تواصل عبر واتساب",
      cardLocLabel: "الموقع",
      cardLocSub: "الجيزة، مصر",
      footerRole: "مطور واجهات أمامية | طالب | مهندس برمجيات",
      footerCopy: "صُنع بواسطة حمزة جمال © 2025 - 2026",
      footerLogoName: "حمزة جمال",
      orLabel: "أو",
      contactHeading: "تواصل",
      contactSub: "تواصل ودردش مباشرة مع حمزة.",
      chatHeaderTitle: "الدعم والمحادثة الحية",
      chatHeaderSub: "ابدأ محادثة جديدة أو اختر من القائمة",
      ticketsDrawerTitle: "المحادثات",
      welcomeAskTitle: "أهلاً بك، كيف أقدر أساعدك النهاردة؟",
      welcomeAskSub: "اختر موضوعًا أو اكتب رسالتك مباشرة للتواصل مع حمزة.",
      sectionLanguage: "اللغة",
      adminBadge: "الإدارة",
      adminControlsLabel: "إدارة:",
      adminOverviewTitle: "لوحة إدارة الدعم الفني",
      adminOverviewDesc: "اختر أي محادثة من القائمة الجانبية أو الأخيرة للرد المباشر وتحديث حالة الطلب.",
      aovTotal: "الإجمالي",
      aovWaiting: "نشطة",
      stopTicketBtn: "إيقاف / إغلاق",
      reopenBtn: "إعادة فتح",
      cancelDeleteTicketBtn: "حذف الطلب",
      signInBtn: "تسجيل الدخول",
      menuAccount: "حسابي",
      menuSettings: "الإعدادات",
      menuSignOut: "تسجيل الخروج",
      profileTitle: "الحساب الشخصي",
      profileSub: "تحكم في بيانات حسابك في الموقع.",
      emailLabel: "البريد الإلكتروني",
      nameInAppLabel: "الاسم في الموقع",
      cancelBtn: "إلغاء",
      saveNameBtn: "حفظ الاسم",
      settingsTitle: "الإعدادات",
      settingsDesc: "تفضيلات اللغة والحساب متزامنة تلقائيًا بين كل أجهزتك.",
      langLabel: "اللغة",
      langSub: "تبديل الواجهة بين العربية والإنجليزية",
      faqTitle: "أسئلة بتتكرر",
      loginGateNote: "يجب تسجيل الدخول أولًا لبدء محادثة أو إرسال رسالة.",
      startHereTitle: "ابدأ من هنا",
      sqWebTitle: "طلب موقع",
      sqWebDesc: "تصميم موقع أو تطبيق ويب",
      sqAppsTitle: "تطبيقات Codev",
      sqAppsDesc: "دعم Note أو Grid أو Quran",
      sqCollabTitle: "تعاون",
      sqCollabDesc: "عمل مشترك أو مشروع فريق",
      sqIdeaTitle: "استفسار",
      sqIdeaDesc: "فكرة تخلي الموقع أحسن",
      attachPhoto: "إرفاق صورة / لقطة شاشة",
      attachFile: "إرفاق ملف",
      voiceReady: "الرسالة الصوتية جاهزة",
      voiceStop: "تم",
      ssoDetectedPill: "المتابعة بحساب Codev",
      ssoPromptDesc: "أنت مسجل دخول في Codev Axis / Codev. تقدر تكمل بنفس الإيميل هنا لإرسال الرسائل ومتابعة الردود.",
      ssoUseAnother: "استخدام حساب آخر",
      ssoSkip: "تصفح بدون تسجيل دخول",
      authModalTitle: "تسجيل الدخول في Hamza Gamal",
      authModalSub: "اختر الطريقة المناسبة لتسجيل الدخول أو إنشاء حساب جديد.",
      continueGoogle: "المتابعة باستخدام Google",
      usePhoneOrEmail: "استخدام الهاتف أو البريد",
      backBtn: "رجوع",
      emailTab: "البريد",
      phoneTab: "الهاتف",
      createAccountLink: "معندكش حساب؟ أنشئ حساب جديد",
      signInInsteadLink: "عندك حساب بالفعل؟ سجل دخول",
      sendCodeBtn: "إرسال رمز التحقق",
      verifyCodeBtn: "تأكيد ومتابعة",
      newTicketBtn: "محادثة جديدة",
      adminInboxBtn: "لوحة الرسائل",
      openNewBtn: "+ فتح محادثة جديدة",
      ticketClosedMsg: "المحادثة مقفولة — تم إنهاء الطلب",
      allFilter: "الكل",
      unansweredFilter: "متردش عليها",
      openFilter: "مفتوحة",
      closedFilter: "مقفولة",
      bannedFilter: "المحظورين",
      recentsTitle: "الأخيرة",
      searchConvPh: "دوّر في محادثاتك...",
      topicPh: "الموضوع / المشروع (مثلاً: طلب موقع، مشكلة، سؤال)",
      msgPh: "اكتب رسالتك هنا...",
      replyPh: "اكتب ردك هنا...",
      noConvEmpty: "مفيش محادثات لسه. ابدأ أول محادثة!",
      noMatchEmpty: "لا توجد محادثات مطابقة.",
      signinToViewTickets: "سجل دخول لعرض محادثاتك والتواصل مباشرة.",
      opened: "اتفتحت",
      reviewing: "قيد المراجعة",
      replied: "اترد عليك",
      closed: "مقفولة",
      pinBtn: "تثبيت",
      unpinBtn: "إلغاء التثبيت",
      quickReplyBtn: "رد سريع",
      banUserBtn: "حظر المستخدم",
      unbanUserBtn: "فك الحظر",
      pinnedCountLabel: "مثبتة",
      visitorBannedMsg: "تم إيقاف إمكانية إرسال الرسائل لهذا الحساب.",
      undoBtn: "تراجع",
      saveBtn: "حفظ",
      copyScriptBtn: "نسخ كود Apps Script (8 سطور)",
      adminEmailRelaySection: "إشعارات الإيميل التلقائية للعملاء (للمدير)",
      adminEmailRelayDesc: "الصق رابط Google Apps Script هنا مرة واحدة فقط ليبعت للعميل إيميل من جيميلك تلقائيًا عند كل رد منك.",
      faqs: [
        { q: "ليه لازم أسجل دخول عشان أبعت رسالة؟", a: "تسجيل الدخول بيحفظ محادثاتك ويربطها بحسابك فتقدر تشوف ردود حمزة في أي وقت ومن أي جهاز." },
        { q: "هل أقدر أستخدم نفس حسابي في Codev Note أو Codev Grid؟", a: "أيوه! لو مسجل دخول هناك هيظهرلك اقتراح تلقائي تكمل بنفس الإيميل بضغطة واحدة زي نظام ميتا." },
        { q: "إمتى هيتم الرد على رسالتي؟", a: "أول ما تفتح محادثة بيوصل تنبيه فوري لحمزة ويتم متابعة حالتك (اتفتحت ← قيد المراجعة ← اترد عليك)." },
        { q: "ينفع أبعت رسالة صوتية أو ملفات أو طلب تصميم موقع؟", a: "أكيد — اضغط أيقونة الملف أو الصورة مباشرة داخل الشريط، أو علامة المايك لتسجيل رسالة صوتية حية." }
      ]
    }
  };

  let currentLang = localStorage.getItem("portfolio-lang") === "ar" ? "ar" : "en";
  const t = (k) => I18N[currentLang]?.[k] || I18N.en[k] || k;
  const chatApi = window.PortfolioSupportChat;

  function localizeError(err, fallbackEn, fallbackAr) {
    const code = String(err?.code || "").toLowerCase();
    const raw = String(err?.message || "").toLowerCase();
    const isAr = currentLang === "ar";
    if (err) console.warn("Support Chat operation error:", code || err?.message);
    if (code.includes("permission-denied") || raw.includes("insufficient permissions") || raw.includes("permission")) {
      if (fallbackAr || fallbackEn) return isAr ? fallbackAr : fallbackEn;
      return isAr
        ? "تعذر تنفيذ العملية حاليًا، يرجى المحاولة مرة أخرى لاحقًا."
        : "Action could not be completed right now. Please try again later.";
    }
    if (code.includes("network-request-failed") || raw.includes("network") || raw.includes("offline")) {
      return isAr ? "تعذر الاتصال بالإنترنت. حاول مرة أخرى." : "Network error. Please check your connection.";
    }
    if (code.includes("wrong-password") || code.includes("invalid-credential") || code.includes("invalid-login-credentials")) {
      return isAr ? "البريد الإلكتروني أو كلمة المرور غير صحيحة." : "Incorrect email or password.";
    }
    if (code.includes("user-not-found")) {
      return isAr ? "لا يوجد حساب مسجل بهذا البريد." : "No account found with this email.";
    }
    if (code.includes("email-already-in-use")) {
      return isAr ? "هذا البريد الإلكتروني مستخدم بالفعل." : "This email is already registered.";
    }
    if (code.includes("weak-password")) {
      return isAr ? "كلمة المرور ضعيفة (يجب أن تكون 6 أحرف على الأقل)." : "Password must be at least 6 characters.";
    }
    if (code.includes("popup-closed-by-user")) {
      return isAr ? "تم إغلاق نافذة تسجيل الدخول قبل إتمامها." : "Sign-in window was closed.";
    }
    if (code.includes("too-many-requests")) {
      return isAr ? "محاولات كثيرة متتالية، انتظر لحظات وحاول مجددًا." : "Too many attempts. Please wait a moment.";
    }
    if (raw === "auth-required") {
      return t("loginGateNote");
    }
    if (raw === "visitor-banned") {
      return t("visitorBannedMsg");
    }
    return isAr ? fallbackAr : fallbackEn;
  }

  function renderFaqLists() {
    const html = (I18N[currentLang]?.faqs || I18N.en.faqs)
      .map(
        (item) => `
      <div class="hg-faq-item">
        <button type="button" class="hg-faq-q">
          <span>${item.q}</span>
          <svg class="hg-faq-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="hg-faq-a">${item.a}</div>
      </div>`
      )
      .join("");
    const settingsFaq = document.getElementById("settingsFaqList");
    if (settingsFaq) settingsFaq.innerHTML = html;
  }

  let activeTicketId = null;
  let tickets = [];
  const autoReviewedIds = new Set();

  function applyLanguage(next, saveCloud = false) {
    currentLang = next === "ar" ? "ar" : "en";
    localStorage.setItem("portfolio-lang", currentLang);
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (I18N[currentLang]?.[k]) el.textContent = I18N[currentLang][k];
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const k = el.getAttribute("data-i18n-html");
      if (I18N[currentLang]?.[k]) el.innerHTML = I18N[currentLang][k];
    });
    const welcomeEl = document.querySelector(".Welcomeportfolio");
    if (welcomeEl) welcomeEl.setAttribute("data-text", t("heroWelcomeSub"));
    if (skillExampleToggle) {
      skillExampleToggle.textContent = skills3dExample?.classList.contains("is-visible") ? t("skExampleHide") : t("skExampleShow");
    }
    const ln = document.getElementById("supportLoginName"); if (ln) ln.placeholder = currentLang === "ar" ? "الاسم الكامل" : "Full Name";
    const le = document.getElementById("supportLoginEmail"); if (le) le.placeholder = currentLang === "ar" ? "البريد الإلكتروني" : "Email";
    const lp = document.getElementById("supportLoginPwd"); if (lp) lp.placeholder = currentLang === "ar" ? "كلمة المرور" : "Password";
    const pc = document.getElementById("hgPhoneCodeInput"); if (pc) pc.placeholder = currentLang === "ar" ? "رمز التحقق (6 أرقام)" : "6-digit code";

    const langBtnText = document.getElementById("settingsLangText");
    if (langBtnText) langBtnText.textContent = currentLang === "ar" ? "العربية" : "English";
    document.querySelectorAll("#settingsLangSeg [data-set-lang]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.setLang === currentLang);
    });

    const sSearch = document.getElementById("supportSearchInput");
    const sTopic = document.getElementById("ticketSubjectInput");
    const sMsg = document.getElementById("ticketFirstMessage");
    const sReply = document.getElementById("replyMessageInput");
    if (sSearch) sSearch.placeholder = t("searchConvPh");
    if (sTopic) sTopic.placeholder = t("topicPh");
    if (sMsg) sMsg.placeholder = t("msgPh");
    if (sReply) sReply.placeholder = t("replyPh");

    const openNewSpan = document.getElementById("openNewTicketBtn")?.querySelector("span");
    if (openNewSpan) {
      openNewSpan.textContent = chatApi?.isAdmin?.() ? t("adminInboxBtn") : t("newTicketBtn");
    }

    syncFilterTabsForRole(Boolean(chatApi?.isAdmin?.()));
    renderFaqLists();
    renderTicketsList();
    if (activeTicketId) {
      const tk = tickets.find((x) => x.id === activeTicketId);
      if (tk && activeStatusChip) activeStatusChip.textContent = t(tk.status || "opened");
    } else {
      updateStarterHeaderText();
    }
    const hdrNew = document.getElementById("headerNewChatBtn");
    const qRepBtn = document.getElementById("adminQuickReplyBtn");
    const pinBtn = document.getElementById("adminPinBtn");
    const banBtn = document.getElementById("adminBanUserBtn");
    if (hdrNew) hdrNew.setAttribute("data-tooltip", t("newTicketBtn"));
    if (qRepBtn) qRepBtn.setAttribute("data-tooltip", t("quickReplyBtn"));
    if (pinBtn) pinBtn.setAttribute("data-tooltip", pinBtn.classList.contains("is-active") ? t("unpinBtn") : t("pinBtn"));
    if (banBtn) banBtn.setAttribute("data-tooltip", banBtn.classList.contains("is-active") ? t("unbanUserBtn") : t("banUserBtn"));
    updateAuthUIState(chatApi?.getUser?.() || null, chatApi?.getPendingSsoUser?.() || null, Boolean(chatApi?.isAdmin?.()));

    if (saveCloud) chatApi?.savePrefs?.({ lang: currentLang });
  }

  document.addEventListener("click", (e) => {
    const qBtn = e.target.closest(".hg-faq-q");
    if (qBtn) {
      qBtn.closest(".hg-faq-item")?.classList.toggle("open");
    }
  });

  // Unified Navbar User Circle + Dropdown (Desktop & Mobile)
  const navAvatarBtn = document.getElementById("navAvatarBtn");
  const navAvatarCircle = document.getElementById("navAvatarCircle");
  const navDropdown = document.getElementById("navProfileDropdown");
  const npdSignedOutGroup = document.getElementById("npdSignedOutGroup");
  const npdSignedInGroup = document.getElementById("npdSignedInGroup");

  const accountModal = document.getElementById("hgAccountModal");
  const settingsModal = document.getElementById("hgSettingsModal");
  const authModal = document.getElementById("supportAuthModal");

  let customAvatarData = "";
  const SAVED_ACC_KEY = "hg_saved_accounts_v1";
  const APPS_SCRIPT_CODE = `function doPost(e) {\n  var d = JSON.parse(e.postData.contents);\n  MailApp.sendEmail({\n    to: d.to,\n    subject: "New reply on " + (d.title || "your message"),\n    body: "Hi " + (d.visitorName || "") + ",\\n\\nHamza / CODEV Team replied:\\n" + d.reply + "\\n\\nOpen chat: " + d.link\n  });\n  return ContentService.createTextOutput("ok");\n}`;

  function loadSavedAccounts() {
    try {
      const arr = JSON.parse(localStorage.getItem(SAVED_ACC_KEY) || "[]");
      const localList = Array.isArray(arr) ? arr.filter((a) => a && a.uid) : [];
      const vaultList = (chatApi?.getSavedAccounts?.() || []).map((v) => ({
        uid: v.uid,
        name: v.displayName || v.email?.split("@")[0] || v.phoneNumber || "User",
        email: v.email || "",
        phone: v.phoneNumber || "",
        photo: v.photoURL || "",
        provider: v.provider || "email",
        lastUsed: Number(v.lastActiveAt || Date.now()),
        hasSession: Boolean(v.sessionToken)
      }));
      const merged = new Map();
      localList.forEach((a) => merged.set(a.uid, a));
      vaultList.forEach((v) => merged.set(v.uid, { ...(merged.get(v.uid) || {}), ...v }));
      return [...merged.values()].sort((a, b) => Number(b.lastUsed || 0) - Number(a.lastUsed || 0)).slice(0, 6);
    } catch { return []; }
  }
  function saveAccountToHistory(user, extraPhoto) {
    if (!user?.uid) return;
    const rawPhoto = String(extraPhoto || user.photoURL || "");
    const safePhoto = rawPhoto && (!rawPhoto.startsWith("data:") || rawPhoto.length < 16000) ? rawPhoto : "";
    const pid = String(user.providerData?.[0]?.providerId || user.provider || "");
    const provider = pid.includes("google") ? "google" : (user.phoneNumber && !user.email ? "phone" : "email");
    const entry = {
      uid: user.uid,
      name: String(user.displayName || user.email?.split("@")[0] || user.phoneNumber || "User").slice(0, 50),
      email: String(user.email || ""),
      phone: String(user.phoneNumber || ""),
      photo: safePhoto,
      provider,
      lastUsed: Date.now(),
    };
    const next = [entry, ...loadSavedAccounts().filter((a) => a.uid !== user.uid)].slice(0, 6);
    try { localStorage.setItem(SAVED_ACC_KEY, JSON.stringify(next)); } catch {}
  }
  function removeSavedAccount(uid) {
    const next = loadSavedAccounts().filter((a) => a.uid !== uid);
    try { localStorage.setItem(SAVED_ACC_KEY, JSON.stringify(next)); } catch {}
    window.CodevApi?.removeSavedAccount?.(uid);
    renderSavedAccountsUI();
  }
  async function switchToSavedAccount(uid) {
    const acc = loadSavedAccounts().find((a) => a.uid === uid);
    if (!acc) return;
    const active = chatApi?.getUser?.();
    if (active && active.uid === acc.uid) {
      if (navDropdown) navDropdown.hidden = true;
      showToast(currentLang === "ar" ? "أنت بالفعل على هذا الحساب" : "Already on this account");
      return;
    }
    if (navDropdown) navDropdown.hidden = true;
    if (settingsModal) settingsModal.hidden = true;
    const pendingSso = chatApi?.getPendingSsoUser?.();
    if (pendingSso && pendingSso.uid === acc.uid) {
      chatApi?.acceptSsoUser?.();
      return;
    }
    if (chatApi?.switchAccount) {
      try {
        await chatApi.switchAccount(acc.uid);
        showToast(currentLang === "ar" ? `تم التبديل إلى ${acc.name}` : `Switched to ${acc.name}`);
        return;
      } catch (err) {
        if (err?.code !== "auth/session-expired" && err?.code !== "auth/account-not-found") {
          showToast(localizeError(err, "Account switch failed.", "تعذر تبديل الحساب."), "error");
          return;
        }
      }
    }
    if (acc.provider === "google") {
      try { await chatApi?.signInWithGoogle?.(acc.email); }
      catch (err) { showToast(localizeError(err, "Google sign-in failed.", "تعذر تبديل الحساب عبر Google."), "error"); }
      return;
    }
    openAuthModal(true);
    if (authChoiceStep && authMethodsStep) {
      authChoiceStep.hidden = true;
      authMethodsStep.hidden = false;
    }
    if (acc.provider === "phone") {
      phoneTabBtn?.click();
      const ph = document.getElementById("hgPhoneInput");
      if (ph) { ph.value = acc.phone || ""; ph.focus(); }
    } else {
      emailTabBtn?.click();
      isCreateMode = false;
      const nm = document.getElementById("supportLoginName"); if (nm) nm.hidden = true;
      const sb = document.getElementById("supportEmailSubmitBtn"); if (sb) sb.textContent = currentLang === "ar" ? "تسجيل الدخول" : "Sign In";
      const em = document.getElementById("supportLoginEmail"); if (em) em.value = acc.email || "";
      const pw = document.getElementById("supportLoginPwd"); if (pw) { pw.value = ""; pw.focus(); }
    }
  }
  function renderSavedAccountsUI() {
    const activeUid = chatApi?.getUser?.()?.uid || "";
    const list = loadSavedAccounts();
    const isArLang = currentLang === "ar";
    const hdr = isArLang ? "التبديل بين الحسابات" : "Switch Account";
    const buildRows = (forSettings) => {
      const cls = forSettings ? "hg-set-acc-row" : "npd-acc-row";
      return list.map((acc) => {
        const av = acc.photo ? `<img src="${escapeHtml(acc.photo)}" alt=""/>` : escapeHtml((acc.name || "U")[0].toUpperCase());
        const isAct = activeUid && acc.uid === activeUid;
        return `<div class="${cls} ${isAct ? "is-active" : ""}" data-switch-acc="${escapeHtml(acc.uid)}" role="button" tabindex="0">
          <span class="npd-acc-av">${av}</span>
          <div class="npd-acc-meta"><strong>${escapeHtml(acc.name)}</strong><small>${escapeHtml(acc.email || acc.phone || acc.provider)}</small></div>
          ${isAct ? '<span class="npd-acc-dot"></span>' : `<button type="button" class="npd-acc-rm" data-rm-saved="${escapeHtml(acc.uid)}" title="${isArLang ? "إزالة" : "Remove"}">×</button>`}
        </div>`;
      }).join("") + `<div class="${cls}" data-add-saved-acc="1" role="button" tabindex="0">
        <span class="npd-acc-av"><i class="fa-solid fa-plus" style="font-size:10px;"></i></span>
        <div class="npd-acc-meta"><strong>${isArLang ? "إضافة / حساب آخر" : "Use another account"}</strong></div>
      </div>`;
    };
    ["npdSavedAccountsBox", "npdSavedAccountsBoxOut"].forEach((id) => {
      const box = document.getElementById(id);
      if (!box) return;
      if (list.length < 2) { box.hidden = true; box.innerHTML = ""; return; }
      box.hidden = false;
      box.innerHTML = `<div class="npd-saved-kicker">${hdr}</div>${buildRows(false)}`;
    });
    const setBox = document.getElementById("settingsSavedAccountsBox");
    if (setBox) {
      if (list.length < 2) { setBox.hidden = true; setBox.innerHTML = ""; }
      else {
        setBox.hidden = false;
        setBox.innerHTML = `<div class="hg-settings-section-kicker">${isArLang ? "الحسابات المسجلة" : "ACCOUNTS"}</div><div class="hg-set-acc-list">${buildRows(true)}</div>`;
      }
    }
  }
  document.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-rm-saved]");
    if (rm) { e.stopPropagation(); removeSavedAccount(rm.dataset.rmSaved); return; }
    const add = e.target.closest("[data-add-saved-acc]");
    if (add) { if (navDropdown) navDropdown.hidden = true; if (settingsModal) settingsModal.hidden = true; openAuthModal(true); return; }
    const sw = e.target.closest("[data-switch-acc]");
    if (sw) switchToSavedAccount(sw.dataset.switchAcc);
  });

  function setAvatarContent(el, user) {
    if (!el) return;
    if (!user) {
      el.innerHTML = '<i class="fa-solid fa-user"></i>';
      return;
    }
    const active = chatApi?.getUser?.();
    const photo = (active && user.uid === active.uid && customAvatarData) || user.photoURL || "";
    if (photo) el.innerHTML = `<img src="${photo}" alt="" />`;
    else el.textContent = (user.displayName || user.email || user.phoneNumber || "U").trim()[0].toUpperCase();
  }

  navAvatarBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = navDropdown.hidden;
    navDropdown.hidden = !isHidden;
    navAvatarBtn.setAttribute("aria-expanded", String(isHidden));
  });

  document.addEventListener("click", (e) => {
    if (navDropdown && !navDropdown.hidden && !e.target.closest("#navAccountWrap")) {
      navDropdown.hidden = true;
      navAvatarBtn?.setAttribute("aria-expanded", "false");
    }
  });

  function openSettingsModal() {
    if (navDropdown) navDropdown.hidden = true;
    const user = chatApi?.getUser?.();
    const signOutWrap = document.getElementById("settingsSignOutWrap");
    if (signOutWrap) signOutWrap.hidden = !user;
    if (settingsModal) settingsModal.hidden = false;
  }

  function openAccountModal() {
    if (navDropdown) navDropdown.hidden = true;
    const user = chatApi?.getUser?.();
    if (!user) { openAuthModal(); return; }
    setAvatarContent(document.getElementById("hgAccountAvatar"), user);
    const displayHeader = document.getElementById("hgAccountDisplayHeader");
    const emailInput = document.getElementById("hgAccountEmailInput");
    const nameInput = document.getElementById("hgAccountNameInput");
    const providerBadge = document.getElementById("hgAccountProviderBadge");
    if (displayHeader) displayHeader.textContent = user.displayName || user.email?.split("@")[0] || "Account";
    if (emailInput) emailInput.value = user.email || user.phoneNumber || "";
    if (nameInput) nameInput.value = user.displayName || "";
    const isGoogle = user.providerData?.some((p) => p.providerId === "google.com");
    const isPhone = user.providerData?.some((p) => p.providerId === "phone") || Boolean(user.phoneNumber && !user.email);
    if (providerBadge) providerBadge.textContent = isGoogle ? "Google" : isPhone ? "Phone" : "Email";
    if (accountModal) accountModal.hidden = false;
  }

  document.getElementById("npdSettingsBtn")?.addEventListener("click", openSettingsModal);
  document.getElementById("npdGuestSettingsBtn")?.addEventListener("click", openSettingsModal);
  document.getElementById("npdSignInBtn")?.addEventListener("click", () => {
    if (navDropdown) navDropdown.hidden = true;
    openAuthModal(false);
  });
  document.getElementById("mobNavAccountLink")?.addEventListener("click", () => {
    document.querySelector(".nav-phone")?.classList.remove("is-open");
    if (chatApi?.getUser?.()) openAccountModal();
    else openAuthModal(false);
  });
  document.getElementById("mobNavSettingsLink")?.addEventListener("click", () => {
    document.querySelector(".nav-phone")?.classList.remove("is-open");
    openSettingsModal();
  });
  document.getElementById("mobNavSignOutLink")?.addEventListener("click", () => {
    document.querySelector(".nav-phone")?.classList.remove("is-open");
    chatApi?.signOut?.();
    showToast(currentLang === "ar" ? "تم تسجيل الخروج" : "Signed out.");
  });
  document.getElementById("closeSettingsModalBtn")?.addEventListener("click", () => { settingsModal.hidden = true; });
  settingsModal?.addEventListener("click", (e) => { if (e.target === settingsModal) settingsModal.hidden = true; });

  document.getElementById("settingsLangToggleBtn")?.addEventListener("click", () => {
    applyLanguage(currentLang === "en" ? "ar" : "en", true);
  });
  document.getElementById("settingsLangSeg")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-set-lang]");
    if (!btn || btn.dataset.setLang === currentLang) return;
    applyLanguage(btn.dataset.setLang, true);
  });

  document.getElementById("npdAccountBtn")?.addEventListener("click", openAccountModal);
  document.getElementById("closeAccountModalBtn")?.addEventListener("click", () => { accountModal.hidden = true; });
  document.getElementById("cancelAccountModalBtn")?.addEventListener("click", () => { accountModal.hidden = true; });
  accountModal?.addEventListener("click", (e) => { if (e.target === accountModal) accountModal.hidden = true; });

  document.getElementById("hgAvatarUploadInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const squareData = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const size = 220;
            const minSide = Math.min(img.width, img.height);
            const sx = Math.floor((img.width - minSide) / 2);
            const sy = Math.floor((img.height - minSide) / 2);
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            canvas.getContext("2d").drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            resolve(canvas.toDataURL("image/jpeg", 0.8));
          };
          img.onerror = () => resolve("");
          img.src = reader.result;
        };
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
      });
      if (!squareData) return;
      customAvatarData = squareData;
      const user = chatApi?.getUser?.();
      setAvatarContent(document.getElementById("hgAccountAvatar"), user);
      setAvatarContent(navAvatarCircle, user);
      await chatApi?.updateProfilePhoto?.(squareData);
      showToast(currentLang === "ar" ? "تم تحديث الصورة الشخصية!" : "Profile photo updated!");
    } catch {
      showToast(currentLang === "ar" ? "تعذر حفظ الصورة." : "Could not save photo.", "error");
    } finally {
      e.target.value = "";
    }
  });

  document.getElementById("hgAccountForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nextName = document.getElementById("hgAccountNameInput").value.trim();
    if (nextName.length < 2) return;
    try {
      await chatApi?.updateDisplayName(nextName);
      showToast(currentLang === "ar" ? "تم تحديث الاسم بنجاح" : "Profile updated!");
      accountModal.hidden = true;
    } catch {
      showToast(currentLang === "ar" ? "تعذر تحديث الاسم." : "Could not update profile.", "error");
    }
  });

  async function handleSignOut() {
    if (navDropdown) navDropdown.hidden = true;
    if (accountModal) accountModal.hidden = true;
    if (settingsModal) settingsModal.hidden = true;
    await chatApi?.signOutPortfolio?.();
    showNewTicketForm();
    showToast(currentLang === "ar" ? "تم تسجيل الخروج" : "Signed out.");
  }
  document.getElementById("npdSignOutBtn")?.addEventListener("click", handleSignOut);
  document.getElementById("settingsSignOutBtn")?.addEventListener("click", handleSignOut);

  // Support Hub Elements
  const hub = document.getElementById("supportHub");
  if (!hub) return;

  const ticketsListEl = document.getElementById("supportTicketsList");
  const searchInput = document.getElementById("supportSearchInput");
  const filterTabs = document.getElementById("supportFilterTabs");
  const openNewTicketBtn = document.getElementById("openNewTicketBtn");
  const reopenOrNewBtn = document.getElementById("reopenOrNewBtn");

  const activeTitleEl = document.getElementById("supportActiveTitle");
  const activeMetaEl = document.getElementById("supportActiveMeta");
  const activeStatusChip = document.getElementById("supportActiveStatusChip");
  const adminBadgeEl = document.getElementById("supportAdminBadge");
  const adminBarEl = document.getElementById("supportAdminBar");
  const stepperEl = document.getElementById("supportStepper");

  const newPanel = document.getElementById("supportNewPanel");
  const adminOverviewBox = document.getElementById("adminOverviewBox");
  const visitorStartWrap = document.getElementById("visitorStartWrap");
  const settingsSsoBox = document.getElementById("settingsSsoBox");
  const npdSsoBtn = document.getElementById("npdSsoBtn");
  const drawerScrim = document.getElementById("supportDrawerScrim");
  const subjectInput = document.getElementById("ticketSubjectInput");
  const createTicketBtn = document.getElementById("createTicketSubmitBtn");

  const messagesWrap = document.getElementById("supportMessagesWrap");
  const messagesListEl = document.getElementById("supportMessagesList");
  const closedBannerEl = document.getElementById("supportClosedBanner");
  const replyForm = document.getElementById("supportReplyForm");

  function setSidebarOpen(open) {
    hub.classList.toggle("sidebar-open", Boolean(open));
    if (drawerScrim) drawerScrim.hidden = !open;
  }

  document.getElementById("railSidebarBtn")?.addEventListener("click", () => setSidebarOpen(!hub.classList.contains("sidebar-open")));
  document.getElementById("headerSidebarToggleBtn")?.addEventListener("click", () => setSidebarOpen(!hub.classList.contains("sidebar-open")));
  document.getElementById("drawerCloseBtn")?.addEventListener("click", () => setSidebarOpen(false));
  drawerScrim?.addEventListener("click", () => setSidebarOpen(false));
  document.getElementById("railNewBtn")?.addEventListener("click", () => { setSidebarOpen(false); showNewTicketForm(); });
  document.getElementById("headerNewChatBtn")?.addEventListener("click", () => { setSidebarOpen(false); showNewTicketForm(); });
  document.getElementById("railSearchBtn")?.addEventListener("click", () => {
    setSidebarOpen(true);
    setTimeout(() => searchInput?.focus(), 120);
  });

  const ssoPanel = document.getElementById("hgSsoPanel");
  const signedOutBox = document.getElementById("supportSignedOutBox");
  const authChoiceStep = document.getElementById("hgAuthChoiceStep");
  const authMethodsStep = document.getElementById("hgAuthMethodsStep");
  const emailTabBtn = document.getElementById("hgEmailTabBtn");
  const phoneTabBtn = document.getElementById("hgPhoneTabBtn");
  const emailLoginForm = document.getElementById("supportEmailLoginForm");
  const phoneFormPane = document.getElementById("hgPhoneFormPane");
  const authErrEl = document.getElementById("supportAuthErr");

  let currentFilter = "all";
  let isCreateMode = false;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatRelativeTime(ts) {
    if (!ts) return "";
    const diff = Math.max(0, Math.floor((Date.now() - Number(ts)) / 1000));
    if (diff < 60) return `${diff}s`;
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    return `${Math.floor(hrs / 24)}d`;
  }

  function formatClock(ts) {
    if (!ts) return "";
    try {
      return new Date(Number(ts)).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    } catch {
      return "";
    }
  }

  function compressImage(file) {
    return new Promise((resolve) => {
      if (!file || !file.type.startsWith("image/")) { resolve(""); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 740;
          let w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.68));
        };
        img.onerror = () => resolve("");
        img.src = reader.result;
      };
      reader.onerror = () => resolve("");
      reader.readAsDataURL(file);
    });
  }

  function readFileAsDataUrl(file, maxBytes) {
    return new Promise((resolve) => {
      if (!file || file.size > maxBytes) { resolve(""); return; }
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = () => resolve("");
      reader.readAsDataURL(file);
    });
  }

  function isVideoFile(file) {
    if (!file) return false;
    return String(file.type || "").startsWith("video/") || /\.(mp4|webm|mov|m4v|mkv|avi)$/i.test(file.name || "");
  }

  function formatDurationShort(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const rem = String(s % 60).padStart(2, "0");
    return `${m}:${rem}`;
  }

  function getMediaDurationSec(file, isAudio) {
    return new Promise((resolve) => {
      if (!file) { resolve(null); return; }
      const url = URL.createObjectURL(file);
      const el = document.createElement(isAudio ? "audio" : "video");
      el.preload = "metadata";
      const cleanup = () => { try { URL.revokeObjectURL(url); } catch {} };
      el.onloadedmetadata = () => {
        const dur = Number(el.duration);
        cleanup();
        resolve(Number.isFinite(dur) ? dur : null);
      };
      el.onerror = () => {
        cleanup();
        resolve(null);
      };
      el.src = url;
    });
  }

  function isAudioFile(file) {
    if (!file) return false;
    return String(file.type || "").startsWith("audio/") || /\.(mp3|wav|m4a|ogg|aac|flac|opus|wma)$/i.test(file.name || "");
  }

  // Shared ChatGPT/Note Composer Controller (photos <=10, videos+audioFiles <=3 under 5m, live waveform voice <=3)
  function createComposerController(cfg) {
    const pill = document.getElementById(cfg.pillId);
    const textInput = document.getElementById(cfg.textInputId);
    const imgInput = document.getElementById(cfg.imgInputId);
    const fileInput = document.getElementById(cfg.fileInputId);
    const voiceBtn = document.getElementById(cfg.voiceBtnId);
    const waveBar = document.getElementById(cfg.waveBarId);
    const waveBarsEl = document.getElementById(cfg.waveBarsId);
    const recTimer = document.getElementById(cfg.recTimerId);
    const recStopBtn = document.getElementById(cfg.recStopBtnId);
    const recSendBtn = document.getElementById(cfg.recSendBtnId);
    const recCancelBtn = document.getElementById(cfg.recCancelBtnId);
    const pendingRow = document.getElementById(cfg.pendingRowId);

    const BAR_COUNT = 62;
    const waveSpans = [];
    if (waveBarsEl) {
      waveBarsEl.innerHTML = Array.from({ length: BAR_COUNT }, () => '<span class="vwf-bar"></span>').join("");
      waveBarsEl.querySelectorAll(".vwf-bar").forEach((s) => waveSpans.push(s));
    }

    const MAX_IMAGES = 10;
    const MAX_AV_MEDIA = 3; // Shared pool for videos + attached audio files
    const MAX_VOICES = 3;   // In-site microphone voice recordings
    const MAX_FILES = 5;
    const MAX_MEDIA_DURATION_SEC = 300; // Strictly under 5 minutes
    const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
    const MAX_FILE_BYTES = 8 * 1024 * 1024;
    const REMOVE_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    const VOICE_WAVE_SVG = '<svg class="voice-chip-wave" viewBox="0 0 20 16" width="16" height="14" aria-hidden="true"><rect x="1.5" y="5" width="2.2" height="6" rx="1.1" fill="currentColor"></rect><rect x="5.2" y="2" width="2.2" height="12" rx="1.1" fill="currentColor"></rect><rect x="8.9" y="4" width="2.2" height="8" rx="1.1" fill="currentColor"></rect><rect x="12.6" y="1.5" width="2.2" height="13" rx="1.1" fill="currentColor"></rect><rect x="16.3" y="4.5" width="2.2" height="7" rx="1.1" fill="currentColor"></rect></svg>';

    const state = { images: [], videos: [], audioFiles: [], files: [], audios: [] };
    let mediaRecorder = null;
    let recStream = null;
    let audioCtx = null;
    let analyser = null;
    let waveRaf = null;
    let recChunks = [];
    let recInterval = null;
    let recSeconds = 0;
    let recDiscarded = false;
    let autoSendAfterStop = false;

    function getTotalCount() {
      return state.images.length + state.videos.length + state.audioFiles.length + state.files.length + state.audios.length;
    }

    function getAvUsed() {
      return state.videos.length + state.audioFiles.length;
    }

    function renderPendingItems() {
      if (!pendingRow) return;
      const lines = [];

      // 1) Images & Videos row at TOP
      if (state.images.length || state.videos.length) {
        const mediaCards = [];
        state.images.forEach((src, i) => {
          mediaCards.push(`
            <div class="support-img-preview">
              <img src="${escapeHtml(src)}" alt="" />
              <button type="button" data-remove-kind="image" data-remove-idx="${i}" aria-label="Remove">${REMOVE_SVG}</button>
            </div>`);
        });
        state.videos.forEach((v, i) => {
          mediaCards.push(`
            <div class="support-vid-preview">
              <video src="${escapeHtml(v.previewUrl)}" muted playsinline preload="metadata"></video>
              <span class="support-vid-badge"><i class="fa-solid fa-play"></i>${escapeHtml(formatDurationShort(v.duration))}</span>
              <button type="button" data-remove-kind="video" data-remove-idx="${i}" aria-label="Remove">${REMOVE_SVG}</button>
            </div>`);
        });
        lines.push(`<div class="pending-subrow pending-media-line">${mediaCards.join("")}</div>`);
      }

      // 2) General Files & Attached Audio Files row
      if (state.files.length || state.audioFiles.length) {
        const fileCards = [];
        state.audioFiles.forEach((af, i) => {
          fileCards.push(`
            <div class="pending-chip">
              <i class="fa-solid fa-file-audio"></i>
              <span>${escapeHtml(af.name || "Audio")} (${escapeHtml(formatDurationShort(af.duration))})</span>
              <button type="button" data-remove-kind="audioFile" data-remove-idx="${i}" aria-label="Remove">${REMOVE_SVG}</button>
            </div>`);
        });
        state.files.forEach((f, i) => {
          fileCards.push(`
            <div class="pending-chip">
              <i class="fa-solid fa-file"></i>
              <span>${escapeHtml(f.name || "File")}</span>
              <button type="button" data-remove-kind="file" data-remove-idx="${i}" aria-label="Remove">${REMOVE_SVG}</button>
            </div>`);
        });
        lines.push(`<div class="pending-subrow pending-files-line">${fileCards.join("")}</div>`);
      }

      // 3) Recorded Voice Notes ALWAYS underneath images/videos/files
      if (state.audios.length) {
        const voiceCards = state.audios.map((_aud, i) => {
          const label = state.audios.length > 1 ? `${t("voiceReady")} (${i + 1})` : t("voiceReady");
          return `
            <div class="pending-chip voice">
              ${VOICE_WAVE_SVG}
              <span>${escapeHtml(label)}</span>
              <button type="button" data-remove-kind="audio" data-remove-idx="${i}" aria-label="Remove">${REMOVE_SVG}</button>
            </div>`;
        });
        lines.push(`<div class="pending-subrow pending-voices-line">${voiceCards.join("")}</div>`);
      }

      pendingRow.innerHTML = lines.join("");
    }

    function syncUI() {
      const hasAnyAttachment = getTotalCount() > 0;
      const hasContent = Boolean((textInput?.value || "").trim() || hasAnyAttachment);
      if (pill) {
        pill.classList.toggle("has-content", hasContent);
        pill.classList.toggle("has-attachment", hasAnyAttachment);
      }
      if (pendingRow) pendingRow.hidden = !hasAnyAttachment;
      renderPendingItems();
    }

    function clearAll() {
      if (textInput) textInput.value = "";
      state.videos.forEach((v) => { try { if (v.previewUrl) URL.revokeObjectURL(v.previewUrl); } catch {} });
      state.images = [];
      state.videos = [];
      state.audioFiles = [];
      state.files = [];
      state.audios = [];
      syncUI();
    }

    pendingRow?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-kind]");
      if (!btn) return;
      const kind = btn.dataset.removeKind;
      const idx = Number(btn.dataset.removeIdx);
      if (!Number.isInteger(idx) || idx < 0) return;
      if (kind === "image") state.images.splice(idx, 1);
      else if (kind === "video") {
        const [removed] = state.videos.splice(idx, 1);
        try { if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl); } catch {}
      } else if (kind === "audioFile") state.audioFiles.splice(idx, 1);
      else if (kind === "file") state.files.splice(idx, 1);
      else if (kind === "audio") state.audios.splice(idx, 1);
      syncUI();
    });

    function stopRecorderUI() {
      clearInterval(recInterval);
      recInterval = null;
      if (waveRaf) cancelAnimationFrame(waveRaf);
      waveRaf = null;
      waveSpans.forEach((s) => {
        s.style.height = "3px";
        s.classList.remove("hot");
      });
      pill?.classList.remove("is-recording");
      if (waveBar) waveBar.hidden = true;
      recStream?.getTracks?.().forEach((tr) => tr.stop());
      recStream = null;
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      analyser = null;
    }

    function animateWaveform() {
      if (!analyser || !waveSpans.length) return;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!analyser) return;
        analyser.getByteFrequencyData(data);
        const now = Date.now() / 160;
        waveSpans.forEach((bar, i) => {
          const idx = Math.min(data.length - 1, Math.floor((i * data.length) / waveSpans.length));
          const amp = data[idx] || 0;
          const isHot = amp > 10;
          bar.classList.toggle("hot", isHot);
          const wavePulse = Math.sin(now + i * 0.35) * 1.4 + 2;
          const h = isHot
            ? Math.max(4, Math.min(24, Math.round((amp / 255) * 22 + wavePulse)))
            : 3;
          bar.style.height = `${h}px`;
        });
        waveRaf = requestAnimationFrame(tick);
      };
      waveRaf = requestAnimationFrame(tick);
    }

    async function handleSelectedFiles(fileList) {
      const selected = Array.from(fileList || []);
      for (const file of selected) {
        if (String(file.type || "").startsWith("image/")) {
          if (state.images.length >= MAX_IMAGES) {
            showToast(currentLang === "ar" ? "الحد الأقصى 10 صور في الرسالة الواحدة" : "Maximum 10 images per message.", "error");
            break;
          }
          const compressed = await compressImage(file);
          if (compressed) state.images.push(compressed);
        } else if (isVideoFile(file)) {
          if (getAvUsed() >= MAX_AV_MEDIA) {
            showToast(currentLang === "ar" ? "الحد الأقصى للفيديوهات والملفات الصوتية معًا هو 3" : "Videos & audio files combined limit is 3.", "error");
            break;
          }
          if (file.size > MAX_MEDIA_BYTES) {
            showToast(currentLang === "ar" ? "حجم الفيديو كبير جدًا للمزامنة (الحد 25 م.ب)" : "Video file too large to sync (max 25 MB).", "error");
            continue;
          }
          const dur = await getMediaDurationSec(file, false);
          if (dur === null || dur >= MAX_MEDIA_DURATION_SEC) {
            showToast(currentLang === "ar" ? "يجب أن يكون طول الفيديو أقل من 5 دقائق" : "Video must be under 5 minutes.", "error");
            continue;
          }
          const dataUrl = await readFileAsDataUrl(file, MAX_MEDIA_BYTES);
          if (!dataUrl) continue;
          state.videos.push({
            data: dataUrl,
            name: file.name || "video.mp4",
            mime: file.type || "video/mp4",
            duration: dur,
            previewUrl: URL.createObjectURL(file)
          });
        } else if (isAudioFile(file)) {
          if (getAvUsed() >= MAX_AV_MEDIA) {
            showToast(currentLang === "ar" ? "الحد الأقصى للفيديوهات والملفات الصوتية معًا هو 3" : "Videos & audio files combined limit is 3.", "error");
            break;
          }
          if (file.size > MAX_MEDIA_BYTES) {
            showToast(currentLang === "ar" ? "حجم الملف الصوتي كبير جدًا للمزامنة (الحد 25 م.ب)" : "Audio file too large to sync (max 25 MB).", "error");
            continue;
          }
          const dur = await getMediaDurationSec(file, true);
          if (dur === null || dur >= MAX_MEDIA_DURATION_SEC) {
            showToast(currentLang === "ar" ? "يجب أن يكون الملف الصوتي أقل من 5 دقائق" : "Audio file must be under 5 minutes.", "error");
            continue;
          }
          const dataUrl = await readFileAsDataUrl(file, MAX_MEDIA_BYTES);
          if (!dataUrl) continue;
          state.audioFiles.push({
            data: dataUrl,
            name: file.name || "audio.mp3",
            mime: file.type || "audio/mpeg",
            duration: dur
          });
        } else {
          if (state.files.length >= MAX_FILES) {
            showToast(currentLang === "ar" ? "الحد الأقصى 5 ملفات في الرسالة" : "Maximum 5 files per message.", "error");
            break;
          }
          if (file.size > MAX_FILE_BYTES) {
            showToast(currentLang === "ar" ? "أقصى حجم للملف الواحد 8 ميجابايت" : "Max size per file is 8 MB.", "error");
            continue;
          }
          const dataUrl = await readFileAsDataUrl(file, MAX_FILE_BYTES);
          if (!dataUrl) continue;
          state.files.push({ data: dataUrl, name: file.name });
        }
      }
      syncUI();
    }

    textInput?.addEventListener("input", syncUI);

    imgInput?.addEventListener("change", async (e) => {
      await handleSelectedFiles(e.target.files);
      e.target.value = "";
    });

    fileInput?.addEventListener("change", async (e) => {
      await handleSelectedFiles(e.target.files);
      e.target.value = "";
    });

    voiceBtn?.addEventListener("click", async () => {
      if (state.audios.length >= MAX_VOICES) {
        showToast(currentLang === "ar" ? "الحد الأقصى 3 رسائل صوتية في الرسالة" : "Maximum 3 voice messages per message.", "error");
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        showToast(currentLang === "ar" ? "تسجيل الصوت غير مدعوم في هذا المتصفح" : "Voice recording is not supported in this browser.", "error");
        return;
      }
      try {
        recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recChunks = [];
        recDiscarded = false;
        autoSendAfterStop = false;
        recSeconds = 0;

        try {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          audioCtx = new Ctx();
          const src = audioCtx.createMediaStreamSource(recStream);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          src.connect(analyser);
        } catch {
          analyser = null;
        }

        mediaRecorder = new MediaRecorder(recStream);
        mediaRecorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
        };
        mediaRecorder.onstop = async () => {
          stopRecorderUI();
          if (recDiscarded || !recChunks.length) return;
          const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
          if (state.audios.length >= MAX_VOICES) {
            showToast(currentLang === "ar" ? "الحد الأقصى 3 رسائل صوتية في الرسالة" : "Maximum 3 voice messages per message.", "error");
            return;
          }
          const audioUrl = await readFileAsDataUrl(blob, 680 * 1024);
          if (!audioUrl) {
            showToast(currentLang === "ar" ? "المقطع الصوتي طويل جدًا (الحد 680 ك.ب)" : "Voice note too large (max 680 KB).", "error");
            return;
          }
          state.audios.push(audioUrl);
          syncUI();
          if (autoSendAfterStop) cfg.onSendNow?.();
        };

        mediaRecorder.start();
        pill?.classList.add("is-recording");
        if (waveBar) waveBar.hidden = false;
        if (recTimer) recTimer.textContent = "0:00";
        animateWaveform();

        recInterval = setInterval(() => {
          recSeconds += 1;
          const mins = Math.floor(recSeconds / 60);
          const secs = String(recSeconds % 60).padStart(2, "0");
          if (recTimer) recTimer.textContent = `${mins}:${secs}`;
          if (recSeconds >= 60 && mediaRecorder?.state === "recording") {
            mediaRecorder.stop();
          }
        }, 1000);
      } catch {
        showToast(currentLang === "ar" ? "يرجى السماح بصلاحية الميكروفون" : "Please allow microphone access.", "error");
      }
    });

    recStopBtn?.addEventListener("click", () => {
      if (mediaRecorder?.state === "recording") {
        recDiscarded = false;
        autoSendAfterStop = false;
        mediaRecorder.stop();
      }
    });

    recSendBtn?.addEventListener("click", () => {
      if (mediaRecorder?.state === "recording") {
        recDiscarded = false;
        autoSendAfterStop = true;
        mediaRecorder.stop();
      }
    });

    recCancelBtn?.addEventListener("click", () => {
      if (mediaRecorder?.state === "recording") {
        recDiscarded = true;
        autoSendAfterStop = false;
        mediaRecorder.stop();
      } else {
        stopRecorderUI();
      }
    });

    return {
      textInput,
      getPayload: () => ({
        text: (textInput?.value || "").trim(),
        images: state.images.slice(),
        videos: state.videos.map((v) => ({ data: v.data, name: v.name, mime: v.mime, duration: v.duration })),
        audioFiles: state.audioFiles.map((a) => ({ data: a.data, name: a.name, mime: a.mime, duration: a.duration })),
        files: state.files.slice(),
        audios: state.audios.slice(),
        imageData: state.images[0] || "",
        fileData: state.files[0]?.data || "",
        fileName: state.files[0]?.name || "",
        audioData: state.audios[0] || "",
      }),
      clearAll,
      syncUI,
    };
  }

  const newComposer = createComposerController({
    pillId: "newComposerPill",
    textInputId: "ticketFirstMessage",
    imgInputId: "newTicketImageInput",
    fileInputId: "newTicketFileInput",
    voiceBtnId: "newVoiceBtn",
    waveBarId: "newVoiceWaveBar",
    waveBarsId: "newVoiceBars",
    recTimerId: "newVoiceTimer",
    recStopBtnId: "newVoiceStopBtn",
    recSendBtnId: "newVoiceSendBtn",
    recCancelBtnId: "newVoiceCancelBtn",
    pendingRowId: "newPendingRow",
    onSendNow: () => createTicketBtn?.click(),
  });

  const replyComposer = createComposerController({
    pillId: "replyComposerPill",
    textInputId: "replyMessageInput",
    imgInputId: "replyImageInput",
    fileInputId: "replyFileInput",
    voiceBtnId: "replyVoiceBtn",
    waveBarId: "replyVoiceWaveBar",
    waveBarsId: "replyVoiceBars",
    recTimerId: "replyVoiceTimer",
    recStopBtnId: "replyVoiceStopBtn",
    recSendBtnId: "replyVoiceSendBtn",
    recCancelBtnId: "replyVoiceCancelBtn",
    pendingRowId: "replyPendingRow",
    onSendNow: () => replyForm?.requestSubmit?.() || replyForm?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true })),
  });

  newComposer.textInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      createTicketBtn?.click();
    }
  });
  subjectInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      newComposer.textInput?.focus();
    }
  });

  let visitorRelayUrl = "";
  chatApi?.getAdminEmailRelayUrl?.().then((u) => { if (u) visitorRelayUrl = u; }).catch(() => {});

  const relayInput = document.getElementById("adminEmailRelayInput");
  document.getElementById("saveEmailRelayBtn")?.addEventListener("click", async () => {
    const val = (relayInput?.value || "").trim();
    try {
      await chatApi?.saveAdminEmailRelayUrl?.(val);
      visitorRelayUrl = val;
      showToast(currentLang === "ar" ? "تم حفظ رابط الإشعارات بنجاح!" : "Email relay saved!");
    } catch {
      showToast(currentLang === "ar" ? "تعذر حفظ الرابط." : "Could not save relay URL.", "error");
    }
  });
  document.getElementById("copyAppsScriptBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
      showToast(currentLang === "ar" ? "تم نسخ كود Apps Script (8 سطور)!" : "Copied Apps Script code!");
    } catch {
      showToast(currentLang === "ar" ? "تعذر النسخ التلقائي" : "Could not copy", "error");
    }
  });

  function sendWeb3FormsEmailPing(payload) {
    const extra = payload.visitorPhone ? ` | Phone: ${payload.visitorPhone}` : "";
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: "3cbe602f-2327-4ea0-8960-9be57369fb09",
        subject: `[Portfolio #${payload.ticketNumber || ""}] ${payload.title}`,
        username: `${payload.visitorName || "Visitor"}${extra}`,
        email: payload.visitorEmail || "visitor@hamza-gamal.github.io",
        Message: `${payload.message}\n\nFrom: ${payload.visitorName || "Visitor"} (${payload.visitorEmail || "No Email"}${extra})\nReply directly in Portfolio: https://hamza-gamal.github.io/#Contact`,
      }),
    }).catch(() => {});
  }

  function sendVisitorReplyNotification(tk, replyText) {
    if (!visitorRelayUrl || !tk?.visitorEmail || !tk.visitorEmail.includes("@")) return;
    fetch(visitorRelayUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: tk.visitorEmail,
        visitorName: tk.visitorName || "",
        ticketNumber: tk.ticketNumber || "",
        title: tk.title || "Support Reply",
        reply: replyText,
        link: "https://hamza-gamal.github.io/#Contact"
      })
    }).catch(() => {});
  }

  // In-site Confirm Modal helper (replaces browser confirm dialog)
  const confirmModalEl = document.getElementById("hgConfirmModal");
  const confirmTitleEl = document.getElementById("hgConfirmTitle");
  const confirmMsgEl = document.getElementById("hgConfirmMessage");
  const confirmOkBtn = document.getElementById("hgConfirmOkBtn");
  const confirmCancelBtn = document.getElementById("hgConfirmCancelBtn");
  let activeConfirmResolve = null;

  function showInSiteConfirm({ title, message, okLabel }) {
    return new Promise((resolve) => {
      if (!confirmModalEl) { resolve(true); return; }
      activeConfirmResolve = resolve;
      if (confirmTitleEl) confirmTitleEl.textContent = title || (currentLang === "ar" ? "تأكيد" : "Confirm");
      if (confirmMsgEl) confirmMsgEl.textContent = message || "";
      if (confirmCancelBtn) confirmCancelBtn.textContent = t("cancelBtn");
      if (confirmOkBtn) confirmOkBtn.textContent = okLabel || (currentLang === "ar" ? "تأكيد" : "Confirm");
      confirmModalEl.hidden = false;
    });
  }
  function closeInSiteConfirm(result) {
    if (confirmModalEl) confirmModalEl.hidden = true;
    const fn = activeConfirmResolve;
    activeConfirmResolve = null;
    if (fn) fn(Boolean(result));
  }
  confirmOkBtn?.addEventListener("click", () => closeInSiteConfirm(true));
  confirmCancelBtn?.addEventListener("click", () => closeInSiteConfirm(false));
  confirmModalEl?.addEventListener("click", (e) => {
    if (e.target === confirmModalEl) closeInSiteConfirm(false);
  });

  // Top Floating Undo Bar (Ban / Unban toggle undo)
  const undoBarEl = document.getElementById("hgUndoBar");
  const undoLabelEl = document.getElementById("hgUndoLabel");
  const undoActionBtn = document.getElementById("hgUndoActionBtn");
  const pendingDeleteIds = new Set();
  let undoTimer = null;
  let undoBanContext = null;

  let undoHovered = false;
  let undoRemain = 6500;
  let undoStartedAt = 0;
  function scheduleUndoHide(delay) {
    clearTimeout(undoTimer);
    undoRemain = Math.max(500, delay);
    undoStartedAt = Date.now();
    undoTimer = setTimeout(() => {
      if (undoHovered || undoBarEl?.matches?.(":hover")) return;
      if (undoBarEl) undoBarEl.hidden = true;
      undoBanContext = null;
    }, undoRemain);
  }
  undoBarEl?.addEventListener("mouseenter", () => {
    undoHovered = true;
    clearTimeout(undoTimer);
    undoRemain = Math.max(500, undoRemain - (Date.now() - undoStartedAt));
  });
  undoBarEl?.addEventListener("mouseleave", () => {
    undoHovered = false;
    if (undoBarEl && !undoBarEl.hidden && undoBanContext) scheduleUndoHide(undoRemain);
  });

  function showBanUndoBar(uid, info, revertedToBanned) {
    if (!undoBarEl) return;
    undoBanContext = { uid, info, revertBan: revertedToBanned };
    undoHovered = false;
    if (undoLabelEl) {
      undoLabelEl.textContent = revertedToBanned
        ? (currentLang === "ar" ? "تم فك الحظر عن المستخدم" : "User unbanned")
        : (currentLang === "ar" ? "تم حظر المستخدم" : "User banned");
    }
    undoBarEl.hidden = false;
    scheduleUndoHide(6500);
  }

  undoActionBtn?.addEventListener("click", async () => {
    if (!undoBanContext) return;
    const ctx = undoBanContext;
    undoBanContext = null;
    clearTimeout(undoTimer);
    undoTimer = null;
    if (undoBarEl) undoBarEl.hidden = true;
    try {
      await chatApi?.setUserBanned?.(ctx.uid, ctx.info, ctx.revertBan);
      showToast(
        ctx.revertBan
          ? (currentLang === "ar" ? "تم التراجع: عاد الحظر" : "Undone: user banned")
          : (currentLang === "ar" ? "تم التراجع: فُك الحظر" : "Undone: user unbanned")
      );
    } catch (err) {
      showToast(localizeError(err, "Could not undo.", "تعذر التراجع."), "error");
    }
  });

  function updateStepper(status) {
    if (!stepperEl) return;
    const order = ["opened", "reviewing", "replied"];
    const norm = status === "closed" ? "replied" : (status || "opened");
    const idx = Math.max(0, order.indexOf(norm));
    stepperEl.querySelectorAll(".step-node").forEach((n, i) => {
      n.classList.toggle("done", i < idx || (i === idx && norm === "replied"));
      n.classList.toggle("active", i === idx);
    });
    stepperEl.querySelectorAll(".step-line").forEach((l, i) => {
      l.classList.toggle("done", i < idx);
    });
  }

  function updateAdminOverviewCounts() {
    const visible = tickets.filter((x) => !pendingDeleteIds.has(x.id));
    const total = visible.length;
    const active = visible.filter((x) => x.status === "opened" || x.status === "reviewing").length;
    const replied = visible.filter((x) => x.status === "replied").length;
    const pinnedCount = visible.filter((x) => x.pinned).length;
    const elTotal = document.getElementById("aovTotalCount");
    const elOpen = document.getElementById("aovOpenCount");
    const elReplied = document.getElementById("aovRepliedCount");
    const elPinned = document.getElementById("aovPinnedCount");
    if (elTotal) elTotal.textContent = String(total);
    if (elOpen) elOpen.textContent = String(active);
    if (elReplied) elReplied.textContent = String(replied);
    if (elPinned) elPinned.textContent = String(pinnedCount);
  }

  function updateStarterHeaderText() {
    const isAdmin = Boolean(chatApi?.isAdmin?.());
    if (activeTitleEl) {
      activeTitleEl.textContent = isAdmin ? t("adminOverviewTitle") : t("chatHeaderTitle");
    }
    if (activeMetaEl) {
      activeMetaEl.textContent = isAdmin ? t("adminOverviewDesc") : t("chatHeaderSub");
    }
  }

  function syncFilterTabsForRole(isAdmin) {
    if (!filterTabs) return;
    filterTabs.querySelectorAll(".sft-btn").forEach((btn) => {
      const role = btn.dataset.role || "both";
      const show = role === "both" || (isAdmin ? role === "admin" : role === "visitor");
      btn.hidden = !show;
    });
    if (isAdmin && currentFilter === "open") {
      currentFilter = "unanswered";
    } else if (!isAdmin && (currentFilter === "unanswered" || currentFilter === "replied" || currentFilter === "banned")) {
      currentFilter = "all";
    }
    filterTabs.querySelectorAll(".sft-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === currentFilter);
    });
  }

  function renderRecentsStrip() {
    const railWrap = document.getElementById("railRecentsWrap");
    const railList = document.getElementById("railRecentsList");
    const bossWrap = document.getElementById("adminBossRecentsWrap");
    const bossList = document.getElementById("adminBossRecentsList");
    const isAdmin = Boolean(chatApi?.isAdmin?.());
    const user = chatApi?.getUser?.();
    const visibleSlice = user ? tickets.filter((x) => !pendingDeleteIds.has(x.id)) : [];

    if (railWrap && railList) {
      if (!user || !visibleSlice.length) {
        railWrap.hidden = true;
        railList.innerHTML = "";
      } else {
        railWrap.hidden = false;
        railList.innerHTML = visibleSlice.slice(0, 8)
          .map((tk) => `
            <button type="button" class="rrp-item" data-recent-ticket="${escapeHtml(tk.id)}">
              <span class="sti-dot ${tk.status === "replied" ? "is-replied" : "is-unanswered"}"></span>
              <strong>${escapeHtml(tk.title || tk.visitorName || "Chat")}</strong>
            </button>`)
          .join("");
      }
    }

    if (bossWrap && bossList) {
      if (!user || !isAdmin || !visibleSlice.length) {
        bossWrap.hidden = true;
        bossList.innerHTML = "";
      } else {
        bossWrap.hidden = false;
        bossList.innerHTML = visibleSlice.slice(0, 4)
          .map((tk) => `
            <button type="button" class="vrw-item" data-recent-ticket="${escapeHtml(tk.id)}">
              <span class="sti-dot ${tk.status === "replied" ? "is-replied" : "is-unanswered"}"></span>
              <strong>${escapeHtml((tk.visitorName ? `${tk.visitorName}: ` : "") + (tk.title || "Chat"))}</strong>
              <span>${escapeHtml(formatRelativeTime(tk.updatedAt))}</span>
            </button>`)
          .join("");
      }
    }
  }

  const GUEST_TK_KEY = "hg_guest_tickets_v1";
  const GUEST_MSG_KEY = "hg_guest_msgs_v1";
  function loadGuestTickets() {
    try { const a = JSON.parse(localStorage.getItem(GUEST_TK_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch { return []; }
  }
  function saveGuestTickets(arr) {
    try { localStorage.setItem(GUEST_TK_KEY, JSON.stringify(arr || [])); } catch {}
  }
  function loadGuestMsgsMap() {
    try { const o = JSON.parse(localStorage.getItem(GUEST_MSG_KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch { return {}; }
  }
  function saveGuestMsgsMap(map) {
    try { localStorage.setItem(GUEST_MSG_KEY, JSON.stringify(map || {})); } catch {}
  }
  function showGuestSendWarning() {
    const txt = currentLang === "ar"
      ? "وضع الضيف: محادثتك مؤقتة ومحفوظة على هذا الجهاز فقط — سجّل الدخول للإرسال المباشر."
      : "Guest Mode: Saved on this device only — sign in to send live & sync.";
    showToast(txt);
  }

  function renderTicketsList() {
    renderRecentsStrip();
    syncBanGateUI();
    if (!ticketsListEl) return;
    const user = chatApi?.getUser?.();
    const listSource = user ? tickets : loadGuestTickets();
    if (!user && !listSource.length) {
      ticketsListEl.innerHTML = `<div class="support-empty-list">${escapeHtml(currentLang === "ar" ? "المحادثات المؤقتة على جهازك ستظهر هنا." : "Temporary local guest chats will appear here.")}</div>`;
      return;
    }
    updateAdminOverviewCounts();
    const isAdmin = Boolean(user && chatApi?.isAdmin?.());
    const q = (searchInput?.value || "").trim().toLowerCase();
    const filtered = listSource.filter((tk) => {
      if (pendingDeleteIds.has(tk.id)) return false;
      const st = tk.status || "opened";
      if (currentFilter === "banned") {
        if (!tk.ownerBanned) return false;
      } else {
        if (currentFilter === "unanswered" && st !== "opened" && st !== "reviewing") return false;
        if (currentFilter === "replied" && st !== "replied") return false;
      }
      if (q) {
        const hay = `${tk.title || ""} ${tk.visitorName || ""} ${tk.visitorEmail || ""} ${tk.lastMessage || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      ticketsListEl.innerHTML = `<div class="support-empty-list">${escapeHtml(listSource.length ? t("noMatchEmpty") : t("noConvEmpty"))}</div>`;
      return;
    }

    ticketsListEl.innerHTML = filtered
      .map((tk) => {
        const active = tk.id === activeTicketId ? "active" : "";
        const prefix = isAdmin && tk.visitorName ? `${tk.visitorName}: ` : "";
        const st = tk.status || "opened";
        const dotCls = st === "replied" ? "is-replied" : "is-unanswered";
        const dotHtml = isAdmin ? `<span class="sti-dot ${dotCls}" title="${escapeHtml(t(st))}"></span>` : "";
        const pinHtml = tk.pinned ? `<i class="fa-solid fa-thumbtack sti-pin-tag"></i>` : "";
        return `
          <button type="button" class="support-ticket-item ${active}" data-ticket-id="${escapeHtml(tk.id)}">
            <div class="sti-top">
              ${dotHtml}
              ${pinHtml}
              <strong>${escapeHtml(tk.title || "Support Chat")}</strong>
              <span class="sti-time">${escapeHtml(formatRelativeTime(tk.updatedAt))}</span>
            </div>
            <div class="sti-preview">${escapeHtml(prefix + (tk.lastMessage || ""))}</div>
          </button>`;
      })
      .join("");
  }

  const AUDIO_BAR_HEIGHTS = [6, 10, 15, 8, 18, 12, 16, 7, 14, 19, 11, 15, 9, 17, 13, 8, 16, 12, 18, 9, 14, 11, 7, 10];
  function buildCustomAudioPlayerHtml(src) {
    const barsHtml = AUDIO_BAR_HEIGHTS.map((h) => `<span style="height:${h}px"></span>`).join("");
    return `
      <div class="hg-audio-player">
        <button type="button" class="hga-play-btn" aria-label="Play voice"><i class="fa-solid fa-play"></i></button>
        <div class="hga-bars">${barsHtml}</div>
        <span class="hga-time">0:00</span>
        <audio preload="metadata" src="${escapeHtml(src || "")}" hidden></audio>
      </div>`;
  }

  let activeAudioPlayerEl = null;
  messagesListEl?.addEventListener("click", (e) => {
    const player = e.target.closest(".hg-audio-player");
    if (!player) return;
    const audio = player.querySelector("audio");
    const btn = player.querySelector(".hga-play-btn");
    const barsWrap = player.querySelector(".hga-bars");
    if (!audio || !btn) return;

    if (barsWrap && e.target.closest(".hga-bars") && Number.isFinite(audio.duration) && audio.duration > 0) {
      const rect = barsWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      audio.currentTime = ratio * audio.duration;
      return;
    }

    if (e.target.closest(".hga-play-btn")) {
      if (activeAudioPlayerEl && activeAudioPlayerEl !== audio) {
        activeAudioPlayerEl.pause();
      }
      if (audio.paused) {
        activeAudioPlayerEl = audio;
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    }
  });

  function bindAudioPlayerTimers() {
    if (!messagesListEl) return;
    messagesListEl.querySelectorAll(".hg-audio-player audio").forEach((audio) => {
      if (audio.dataset.bound === "1") return;
      audio.dataset.bound = "1";
      const wrap = audio.closest(".hg-audio-player");
      const btnIcon = wrap?.querySelector(".hga-play-btn i");
      const timeEl = wrap?.querySelector(".hga-time");
      const spans = Array.from(wrap?.querySelectorAll(".hga-bars span") || []);

      const syncBars = () => {
        const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
        const cur = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
        if (timeEl) timeEl.textContent = formatDurationShort(cur > 0 && !audio.paused ? cur : dur);
        const pct = dur > 0 ? cur / dur : 0;
        const activeCount = Math.round(pct * spans.length);
        spans.forEach((sp, i) => sp.classList.toggle("played", i < activeCount));
      };
      audio.addEventListener("loadedmetadata", syncBars);
      audio.addEventListener("timeupdate", syncBars);
      audio.addEventListener("play", () => { if (btnIcon) btnIcon.className = "fa-solid fa-pause"; syncBars(); });
      audio.addEventListener("pause", () => { if (btnIcon) btnIcon.className = "fa-solid fa-play"; });
      audio.addEventListener("ended", () => {
        if (btnIcon) btnIcon.className = "fa-solid fa-play";
        spans.forEach((sp) => sp.classList.remove("played"));
        if (timeEl && Number.isFinite(audio.duration)) timeEl.textContent = formatDurationShort(audio.duration);
      });
    });
  }

  function hydrateChunkedMediaElements() {
    if (!messagesListEl || !activeTicketId || !chatApi?.loadChunkedMedia) return;
    messagesListEl.querySelectorAll("[data-hydrate-media]").forEach(async (slot) => {
      if (slot.dataset.hydrating === "1") return;
      slot.dataset.hydrating = "1";
      const mediaId = slot.dataset.hydrateMedia;
      const kind = slot.dataset.hydrateKind;
      const name = slot.dataset.hydrateName || "attachment";
      try {
        const dataUrl = await chatApi.loadChunkedMedia(activeTicketId, mediaId);
        if (!dataUrl || !slot.isConnected) return;
        if (kind === "video") {
          slot.outerHTML = `<video class="chat-video-player" controls playsinline src="${escapeHtml(dataUrl)}"></video>`;
        } else if (kind === "audio") {
          slot.outerHTML = buildCustomAudioPlayerHtml(dataUrl);
          bindAudioPlayerTimers();
        } else if (kind === "file") {
          slot.outerHTML = `<a class="chat-file-link" href="${escapeHtml(dataUrl)}" download="${escapeHtml(name)}"><i class="fa-solid fa-file-arrow-down"></i><span>${escapeHtml(name)}</span></a>`;
        }
      } catch {
        slot.textContent = currentLang === "ar" ? "تعذر تحميل المرفق" : "Failed to load media";
      }
    });
  }

  const SINGLE_TICK_SVG = '<svg width="14" height="11" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="2.5 6.5 6.2 10 13.5 2.5"/></svg>';
  const DOUBLE_TICK_SVG = '<svg width="17" height="11" viewBox="0 0 21 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1.8 6.5 5.4 10 12.2 2.5"/><polyline points="7.5 6.5 11.1 10 18.5 2.5"/></svg>';

  const VERIFY_BADGE_SVG = '<svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 8.5 6.5 12 13 4.5"/></svg>';
  function getMsgOuterAvatar(m, activeTk) {
    if (m.senderRole === "admin") {
      return '<img class="chat-outer-av is-hg-logo" src="images/HG.png" alt="HG" />';
    }
    const name = m.senderName || activeTk?.visitorName || "User";
    const photo = m.senderPhoto || activeTk?.visitorPhoto || "";
    return photo
      ? `<img class="chat-outer-av" src="${escapeHtml(photo)}" alt="" />`
      : `<span class="chat-outer-av">${escapeHtml(String(name).trim()[0]?.toUpperCase() || "U")}</span>`;
  }
  function renderSenderRow(m, activeTk) {
    const isAdminMsg = m.senderRole === "admin";
    if (isAdminMsg) {
      return `
        <div class="chat-sender is-admin-id">
          <span class="chat-verify-badge is-red" title="Verified Admin">${VERIFY_BADGE_SVG}</span>
          <span>${escapeHtml(m.senderName || "Hamza Gamal")}</span>
        </div>`;
    }
    const name = m.senderName || activeTk?.visitorName || "User";
    return `<div class="chat-sender"><span>${escapeHtml(name)}</span></div>`;
  }

  let lastRenderedMessages = [];
  function isVisitorMsgLocked(msgId) {
    if (chatApi?.isAdmin?.()) return false;
    const idx = lastRenderedMessages.findIndex((x) => x.id === msgId);
    if (idx === -1) return false;
    return lastRenderedMessages.slice(idx + 1).some((later) => later.senderRole === "admin");
  }

  function renderMessages(msgs) {
    if (!messagesListEl) return;
    lastRenderedMessages = Array.isArray(msgs) ? msgs : [];
    const user = chatApi?.getUser?.();
    if (!msgs || !msgs.length) {
      messagesListEl.innerHTML = `<div class="support-empty-list">${escapeHtml(t("noConvEmpty"))}</div>`;
      return;
    }
    const listPool = user ? tickets : loadGuestTickets();
    const activeTk = listPool.find((x) => x.id === activeTicketId);
    const tkSeen = Boolean(activeTk?.seenByAdmin || activeTk?.status === "replied");
    const tkSeenAt = Number(activeTk?.seenByAdminAt || 0);
    const meUid = user?.uid || "guest_local";
    const amAdmin = Boolean(user && chatApi?.isAdmin?.());
    messagesListEl.innerHTML = msgs
      .map((m, idx) => {
        const isAdminMsg = m.senderRole === "admin";
        const cls = isAdminMsg ? "from-admin" : "from-visitor";
        const senderHtml = renderSenderRow(m, activeTk);
        const hasReplyAfter = !amAdmin && msgs.slice(idx + 1).some((later) => later.senderRole === "admin");
        const canModify = Boolean(m.id && (amAdmin || (meUid && m.senderUid === meUid && !hasReplyAfter)));
        const canEdit = canModify && Boolean(m.text);
        const actsHtml = canModify
          ? `<div class="chat-msg-actions">${canEdit ? `<button type="button" class="chat-act-btn edit" data-msg-edit="${escapeHtml(m.id)}" title="${escapeHtml(currentLang === "ar" ? "تعديل" : "Edit")}"><i class="fa-solid fa-pen"></i></button>` : ""}<button type="button" class="chat-act-btn del" data-msg-del="${escapeHtml(m.id)}" title="${escapeHtml(currentLang === "ar" ? "حذف" : "Delete")}"><i class="fa-solid fa-trash"></i></button></div>`
          : "";
        const textHtml = m.text ? `<div class="chat-msg-text" data-raw-text="${escapeHtml(m.text)}">${escapeHtml(m.text).replace(/\n/g, "<br>")}</div>` : "";
        const editedHtml = m.editedAt ? `<span class="chat-edited-tag">${currentLang === "ar" ? "(معدّلة)" : "(edited)"}</span>` : "";
        const imgs = Array.isArray(m.images) && m.images.length ? m.images : (m.imageData ? [m.imageData] : []);
        const videos = Array.isArray(m.videos) ? m.videos : [];
        const audioFiles = Array.isArray(m.audioFiles) ? m.audioFiles : [];
        const audios = Array.isArray(m.audios) && m.audios.length ? m.audios : (m.audioData ? [m.audioData] : []);
        const files = Array.isArray(m.files) && m.files.length ? m.files : (m.fileData ? [{ data: m.fileData, name: m.fileName || "File" }] : []);
        const imgHtml = imgs.length
          ? `<div class="chat-bubble-media">${imgs.map((src) => `<img src="${escapeHtml(src)}" alt="Attachment" />`).join("")}</div>`
          : "";
        const videoHtml = videos
          .map((v) =>
            v.chunked && v.mediaId
              ? `<div class="chat-media-loading" data-hydrate-media="${escapeHtml(v.mediaId)}" data-hydrate-kind="video" data-hydrate-name="${escapeHtml(v.name || "video.mp4")}"><i class="fa-solid fa-spinner fa-spin"></i><span>${escapeHtml(v.name || (currentLang === "ar" ? "جاري تحميل الفيديو..." : "Loading video..."))}</span></div>`
              : `<video class="chat-video-player" controls playsinline src="${escapeHtml(v.data || "")}"></video>`
          )
          .join("");
        const audioFileHtml = audioFiles
          .map((af) =>
            af.chunked && af.mediaId
              ? `<div class="chat-media-loading" data-hydrate-media="${escapeHtml(af.mediaId)}" data-hydrate-kind="audio" data-hydrate-name="${escapeHtml(af.name || "audio")}"><i class="fa-solid fa-spinner fa-spin"></i><span>${escapeHtml(af.name || (currentLang === "ar" ? "جاري تحميل الصوت..." : "Loading audio..."))}</span></div>`
              : buildCustomAudioPlayerHtml(af.data || "")
          )
          .join("");
        const audioHtml = audios
          .map((a) =>
            typeof a === "object" && a?.chunked && a?.mediaId
              ? `<div class="chat-media-loading" data-hydrate-media="${escapeHtml(a.mediaId)}" data-hydrate-kind="audio"><i class="fa-solid fa-spinner fa-spin"></i><span>${escapeHtml(currentLang === "ar" ? "جاري تحميل الصوت..." : "Loading voice...")}</span></div>`
              : buildCustomAudioPlayerHtml(typeof a === "string" ? a : (a?.data || ""))
          )
          .join("");
        const fileHtml = files
          .map((f) =>
            f.chunked && f.mediaId
              ? `<div class="chat-media-loading" data-hydrate-media="${escapeHtml(f.mediaId)}" data-hydrate-kind="file" data-hydrate-name="${escapeHtml(f.name || "File")}"><i class="fa-solid fa-spinner fa-spin"></i><span>${escapeHtml(f.name || "Loading...")}</span></div>`
              : `<a class="chat-file-link" href="${escapeHtml(f.data)}" download="${escapeHtml(f.name || "attachment")}"><i class="fa-solid fa-file-arrow-down"></i><span>${escapeHtml(f.name || "File")}</span></a>`
          )
          .join("");

        let ticksHtml = "";
        if (!isAdminMsg) {
          const isDelivered = m.delivered !== false && activeTk?.status !== "opened";
          const isMsgSeen = isDelivered && tkSeen && (!tkSeenAt || Number(m.createdAt || 0) <= tkSeenAt);
          if (!isDelivered) {
            ticksHtml = `<span class="chat-ticks">${SINGLE_TICK_SVG}</span>`;
          } else {
            ticksHtml = `<span class="chat-ticks ${isMsgSeen ? "is-seen" : ""}">${DOUBLE_TICK_SVG}</span>`;
          }
        }
        const rowCls = isAdminMsg ? "row-admin" : "row-visitor";
        const outerAv = getMsgOuterAvatar(m, activeTk);
        return `
          <div class="chat-msg-row ${rowCls}">
            ${outerAv}
            <div class="chat-bubble ${cls}" data-msg-id="${escapeHtml(m.id || "")}">
              ${senderHtml}
              ${textHtml}
              ${imgHtml}
              ${videoHtml}
              ${audioFileHtml}
              ${audioHtml}
              ${fileHtml}
              <div class="chat-time">${editedHtml}${escapeHtml(formatClock(m.createdAt))} ${ticksHtml}</div>
            </div>
            ${actsHtml}
          </div>`;
      })
      .join("");
    messagesListEl.scrollTop = messagesListEl.scrollHeight;
    bindAudioPlayerTimers();
    hydrateChunkedMediaElements();
  }

  function syncRoleStarterVisibility() {
    const user = chatApi?.getUser?.();
    const isAdmin = Boolean(user && chatApi?.isAdmin?.());
    if (adminOverviewBox) adminOverviewBox.hidden = !isAdmin;
    if (visitorStartWrap) visitorStartWrap.hidden = isAdmin;
    const openNewSpan = openNewTicketBtn?.querySelector("span");
    if (openNewSpan) openNewSpan.textContent = isAdmin ? t("adminInboxBtn") : t("newTicketBtn");
  }

  function showNewTicketForm() {
    activeTicketId = null;
    chatApi?.stopMessagesWatch?.();
    renderTicketsList();
    syncRoleStarterVisibility();
    updateStarterHeaderText();
    if (activeStatusChip) activeStatusChip.hidden = true;
    if (stepperEl) stepperEl.hidden = true;
    if (adminBarEl) adminBarEl.hidden = true;
    const renameBtn = document.getElementById("adminRenameTicketBtn");
    if (renameBtn) renameBtn.hidden = true;
    if (closedBannerEl) closedBannerEl.hidden = true;
    if (messagesWrap) messagesWrap.hidden = true;
    if (newPanel) newPanel.hidden = false;
  }

  function syncBanGateUI() {
    const user = chatApi?.getUser?.();
    const amAdmin = Boolean(user && chatApi?.isAdmin?.());
    const activeTk = tickets.find((x) => x.id === activeTicketId);
    const anyTicketBanned = tickets.some((tk) => tk.ownerBanned);
    const banned = !amAdmin && Boolean(user) && (Boolean(chatApi?.isBanned?.()) || anyTicketBanned);
    const newBanLock = document.getElementById("newBannedLockBar");
    const newFieldsBox = document.getElementById("supportNewFields");
    if (newBanLock) newBanLock.hidden = !banned;
    if (newFieldsBox) newFieldsBox.hidden = banned;
    if (closedBannerEl) closedBannerEl.hidden = !banned;
    if (replyForm) replyForm.hidden = banned;

    let adminStrip = document.getElementById("hgAdminBanInfoStrip");
    if (amAdmin && activeTk?.ownerBanned && replyForm) {
      if (!adminStrip) {
        adminStrip = document.createElement("div");
        adminStrip.id = "hgAdminBanInfoStrip";
        adminStrip.className = "admin-ban-info-strip";
        replyForm.before(adminStrip);
      }
      adminStrip.innerHTML = `<i class="fa-solid fa-shield-halved"></i><span>${escapeHtml(currentLang === "ar" ? "هذا المستخدم محظور من الرد — يمكنك أنت الإرسال بحرية كمدير." : "User is banned from sending — you can still reply as Admin.")}</span>`;
      adminStrip.hidden = false;
    } else if (adminStrip) {
      adminStrip.hidden = true;
    }
  }

  function renderAdminQuickReplies() {
    const row = document.getElementById("adminQuickReplyRow");
    if (!row) return;
    const replies = currentLang === "ar"
      ? [
          "تم استلام طلبك وجاري المراجعة حاليًا 👌",
          "ممكن تبعتلي تفاصيل أكتر أو صورة للمشكلة؟",
          "تم التنفيذ والتحديث! جرب دلوقتي وقولي رأيك 🚀",
          "أهلاً بيك يا غالي، تحت أمرك في أي وقت ❤️"
        ]
      : [
          "Received your request — reviewing it right now 👌",
          "Could you share a screenshot or more details?",
          "All set and deployed! Take a look and let me know 🚀",
          "Happy to help anytime!"
        ];
    row.innerHTML = replies.map((txt) => `<button type="button" class="aqr-chip">${escapeHtml(txt)}</button>`).join("");
  }

  function openTicket(ticketId) {
    const user = chatApi?.getUser?.();
    const isGuestTk = !user && String(ticketId || "").startsWith("guest_");
    const pool = user ? tickets : loadGuestTickets();
    const tk = pool.find((x) => x.id === ticketId && !pendingDeleteIds.has(x.id));
    if (!tk) { showNewTicketForm(); return; }
    activeTicketId = ticketId;
    setSidebarOpen(false);
    renderTicketsList();
    if (newPanel) newPanel.hidden = true;
    if (messagesWrap) messagesWrap.hidden = false;
    if (stepperEl) stepperEl.hidden = false;
    if (activeTitleEl) activeTitleEl.textContent = tk.title || "Support Chat";
    const metaParts = [];
    if (tk.ticketNumber) metaParts.push(`#${tk.ticketNumber}`);
    if (tk.visitorName) metaParts.push(tk.visitorName);
    if (tk.visitorEmail) metaParts.push(tk.visitorEmail);
    if (activeMetaEl) activeMetaEl.textContent = metaParts.join(" • ") || (isGuestTk ? (currentLang === "ar" ? "محادثة ضيف (محفوظة على الجهاز فقط)" : "Guest Chat (Device-Only)") : "Live Conversation");
    if (activeStatusChip) {
      activeStatusChip.hidden = false;
      activeStatusChip.textContent = isGuestTk
        ? (currentLang === "ar" ? "محلي مؤقت" : "Local Only")
        : t(tk.status === "closed" ? "replied" : (tk.status || "opened"));
      activeStatusChip.classList.remove("is-closed");
    }
    updateStepper(tk.status);

    const isAdmin = Boolean(user && chatApi?.isAdmin?.());
    if (adminBarEl) adminBarEl.hidden = !isAdmin;
    const renameBtnEl = document.getElementById("adminRenameTicketBtn");
    if (renameBtnEl) renameBtnEl.hidden = !isAdmin;
    const pinBtnEl = document.getElementById("adminPinBtn");
    if (pinBtnEl) {
      pinBtnEl.classList.toggle("is-active", Boolean(tk.pinned));
      pinBtnEl.setAttribute("data-tooltip", tk.pinned ? t("unpinBtn") : t("pinBtn"));
    }
    const qBtnEl = document.getElementById("adminQuickReplyBtn");
    if (qBtnEl) qBtnEl.setAttribute("data-tooltip", t("quickReplyBtn"));
    const banBtnEl = document.getElementById("adminBanUserBtn");
    if (banBtnEl) {
      banBtnEl.classList.toggle("is-active", Boolean(tk.ownerBanned));
      banBtnEl.setAttribute("data-tooltip", tk.ownerBanned ? t("unbanUserBtn") : t("banUserBtn"));
    }

    if (isAdmin && !tk.seenByAdmin && !autoReviewedIds.has(ticketId)) {
      autoReviewedIds.add(ticketId);
      chatApi?.markTicketSeen?.(ticketId);
    }

    syncBanGateUI();
    if (isGuestTk) {
      chatApi?.stopMessagesWatch?.();
      renderMessages(loadGuestMsgsMap()[ticketId] || []);
    } else {
      chatApi?.watchMessages?.(ticketId, renderMessages, () => {});
    }
  }

  // Quick-Start Cards (fill topic & focus composer — never force Sign-in until sending!)
  document.getElementById("supportQuickCards")?.addEventListener("click", (e) => {
    const card = e.target.closest(".sq-card");
    if (!card) return;
    const wasSelected = card.classList.contains("selected");
    document.querySelectorAll(".sq-card").forEach((c) => c.classList.remove("selected"));
    if (!wasSelected) {
      card.classList.add("selected");
      if (subjectInput) {
        subjectInput.value = (currentLang === "ar" ? card.dataset.topicAr : card.dataset.topic) || card.dataset.topic || "";
      }
    } else if (subjectInput) {
      subjectInput.value = "";
    }
    newComposer.textInput?.focus();
  });

  // Guest or Signed-in Ticket Creation
  createTicketBtn?.addEventListener("click", async () => {
    const user = chatApi?.getUser?.();
    const title = (subjectInput?.value || "").trim() || (currentLang === "ar" ? "استفسار من الموقع" : "Portfolio Inquiry");
    const payload = newComposer.getPayload();
    const hasMedia = payload.images.length || payload.videos.length || payload.audioFiles.length || payload.files.length || payload.audios.length;
    if (!payload.text && !hasMedia) {
      showToast(t("msgPh"), "error");
      newComposer.textInput?.focus();
      return;
    }

    if (!user) {
      const now = Date.now();
      const gid = "guest_" + now;
      const gTickets = loadGuestTickets();
      const guestTk = {
        id: gid,
        title,
        visitorName: currentLang === "ar" ? "ضيف (محلي)" : "Guest (Local)",
        status: "opened",
        lastMessage: payload.text || "[Attachment]",
        createdAt: now,
        updatedAt: now
      };
      gTickets.unshift(guestTk);
      saveGuestTickets(gTickets);
      const msgsMap = loadGuestMsgsMap();
      msgsMap[gid] = [{
        id: "gmsg_" + now,
        senderUid: "guest_local",
        senderName: currentLang === "ar" ? "أنت (ضيف)" : "You (Guest)",
        senderRole: "visitor",
        text: payload.text || "",
        images: payload.images || [],
        videos: payload.videos || [],
        audioFiles: payload.audioFiles || [],
        audios: payload.audios || [],
        files: payload.files || [],
        createdAt: now
      }];
      saveGuestMsgsMap(msgsMap);
      if (subjectInput) subjectInput.value = "";
      newComposer.clearAll();
      showGuestSendWarning();
      openTicket(gid);
      return;
    }

    createTicketBtn.disabled = true;
    try {
      const hasHeavy = payload.videos.length || payload.audioFiles.length || payload.files.length;
      const created = await chatApi.createTicket({
        title,
        message: payload.text,
        senderPhoto: customAvatarData || user?.photoURL || "",
        images: payload.images,
        videos: payload.videos,
        audioFiles: payload.audioFiles,
        files: payload.files,
        audios: payload.audios,
        imageData: payload.imageData,
        fileData: payload.fileData,
        fileName: payload.fileName,
        audioData: payload.audioData,
        onProgress: hasHeavy
          ? (pct) => {
              if (newComposer.textInput) {
                newComposer.textInput.placeholder = `${currentLang === "ar" ? "جاري رفع المرفقات..." : "Uploading..."} ${pct}%`;
              }
            }
          : null,
      });
      const pingSummary =
        payload.text ||
        (payload.videos.length ? `[Videos ×${payload.videos.length}]` : payload.audioFiles.length ? `[Audio Files ×${payload.audioFiles.length}]` : payload.audios.length ? `[Voice ×${payload.audios.length}]` : payload.files.length ? `[Files ×${payload.files.length}]` : `[Images ×${payload.images.length}]`);
      sendWeb3FormsEmailPing({
        ticketNumber: created.ticketNumber,
        title,
        visitorName: created.visitorName,
        visitorEmail: created.visitorEmail,
        visitorPhone: created.visitorPhone,
        message: pingSummary,
      });
      if (subjectInput) subjectInput.value = "";
      newComposer.clearAll();
      if (newComposer.textInput) newComposer.textInput.placeholder = t("msgPh");
      showToast(currentLang === "ar" ? "تم إرسال رسالتك بنجاح!" : "Conversation started!");
      openTicket(created.id);
    } catch (err) {
      if (newComposer.textInput) newComposer.textInput.placeholder = t("msgPh");
      showToast(localizeError(err, "Could not send message.", "تعذر إرسال الرسالة."), "error");
    } finally {
      createTicketBtn.disabled = false;
    }
  });

  replyForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!activeTicketId) return;
    const payload = replyComposer.getPayload();
    const hasMedia = payload.images.length || payload.videos.length || payload.audioFiles.length || payload.files.length || payload.audios.length;
    if (!payload.text && !hasMedia) return;

    const user = chatApi?.getUser?.();
    if (!user) {
      if (!String(activeTicketId).startsWith("guest_")) { openAuthModal(); return; }
      const now = Date.now();
      const msgsMap = loadGuestMsgsMap();
      const arr = msgsMap[activeTicketId] || [];
      arr.push({
        id: "gmsg_" + now,
        senderUid: "guest_local",
        senderName: currentLang === "ar" ? "أنت (ضيف)" : "You (Guest)",
        senderRole: "visitor",
        text: payload.text || "",
        images: payload.images || [],
        videos: payload.videos || [],
        audioFiles: payload.audioFiles || [],
        audios: payload.audios || [],
        files: payload.files || [],
        createdAt: now
      });
      msgsMap[activeTicketId] = arr;
      saveGuestMsgsMap(msgsMap);
      const gTickets = loadGuestTickets().map((t) => t.id === activeTicketId ? { ...t, lastMessage: payload.text || "[Attachment]", updatedAt: now } : t);
      saveGuestTickets(gTickets);
      replyComposer.clearAll();
      renderTicketsList();
      renderMessages(arr);
      showGuestSendWarning();
      return;
    }

    const tk = tickets.find((x) => x.id === activeTicketId);
    const hasHeavy = payload.videos.length || payload.audioFiles.length || payload.files.length;
    replyComposer.clearAll();

    try {
      const replyUsr = chatApi?.getUser?.();
      await chatApi.sendMessage(activeTicketId, {
        ...payload,
        senderPhoto: customAvatarData || replyUsr?.photoURL || "",
        onProgress: hasHeavy
          ? (pct) => {
              if (replyComposer.textInput) {
                replyComposer.textInput.placeholder = `${currentLang === "ar" ? "جاري رفع المرفقات..." : "Uploading..."} ${pct}%`;
              }
            }
          : null,
      });
      if (replyComposer.textInput) replyComposer.textInput.placeholder = t("replyPh");
      const pingSummary =
        payload.text ||
        (payload.videos.length ? `[Videos ×${payload.videos.length}]` : payload.audioFiles.length ? `[Audio Files ×${payload.audioFiles.length}]` : payload.audios.length ? `[Voice ×${payload.audios.length}]` : payload.files.length ? `[Files ×${payload.files.length}]` : `[Images ×${payload.images.length}]`);
      if (chatApi.isAdmin()) {
        sendVisitorReplyNotification(tk, pingSummary);
      } else {
        sendWeb3FormsEmailPing({
          ticketNumber: tk?.ticketNumber,
          title: tk?.title || "Reply",
          visitorName: tk?.visitorName,
          visitorEmail: tk?.visitorEmail,
          visitorPhone: tk?.visitorPhone,
          message: pingSummary,
        });
      }
    } catch (err) {
      if (replyComposer.textInput) replyComposer.textInput.placeholder = t("replyPh");
      showToast(localizeError(err, "Could not send reply.", "تعذر إرسال الرد."), "error");
    }
  });

  const quickReplyRowEl = document.getElementById("adminQuickReplyRow");
  quickReplyRowEl?.addEventListener("click", (e) => {
    const chip = e.target.closest(".aqr-chip");
    if (!chip || !replyComposer.textInput) return;
    replyComposer.textInput.value = chip.textContent || "";
    replyComposer.syncUI();
    replyComposer.textInput.focus();
    quickReplyRowEl.hidden = true;
  });

  const railRecentsBtn = document.getElementById("railRecentsBtn");
  const railRecentsPopover = document.getElementById("railRecentsPopover");
  railRecentsBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (railRecentsPopover) railRecentsPopover.hidden = !railRecentsPopover.hidden;
  });

  document.addEventListener("click", (e) => {
    if (quickReplyRowEl && !quickReplyRowEl.hidden && !e.target.closest(".sch-quick-wrap")) {
      quickReplyRowEl.hidden = true;
    }
    if (railRecentsPopover && !railRecentsPopover.hidden && !e.target.closest("#railRecentsWrap")) {
      railRecentsPopover.hidden = true;
    }
  });

  document.getElementById("railRecentsList")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-recent-ticket]");
    if (!btn) return;
    if (railRecentsPopover) railRecentsPopover.hidden = true;
    openTicket(btn.dataset.recentTicket);
  });
  document.getElementById("adminBossRecentsList")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-recent-ticket]");
    if (btn) openTicket(btn.dataset.recentTicket);
  });

  messagesListEl?.addEventListener("click", async (e) => {
    const delBtn = e.target.closest("[data-msg-del]");
    if (delBtn && activeTicketId) {
      const msgId = delBtn.dataset.msgDel;
      if (isVisitorMsgLocked(msgId)) {
        showToast(currentLang === "ar" ? "لا يمكن حذف رسالة بعد الرد عليها" : "Cannot delete a message after a reply", "error");
        return;
      }
      const confirmed = await showInSiteConfirm({
        title: currentLang === "ar" ? "حذف الرسالة" : "Delete Message",
        message: currentLang === "ar" ? "هل تريد حذف هذه الرسالة نهائيًا؟" : "Delete this message permanently?",
        okLabel: currentLang === "ar" ? "حذف" : "Delete",
      });
      if (!confirmed) return;
      if (!chatApi?.getUser?.() && String(activeTicketId).startsWith("guest_")) {
        const msgsMap = loadGuestMsgsMap();
        const next = (msgsMap[activeTicketId] || []).filter((m) => m.id !== msgId);
        msgsMap[activeTicketId] = next;
        saveGuestMsgsMap(msgsMap);
        renderMessages(next);
        showToast(currentLang === "ar" ? "تم حذف الرسالة" : "Message deleted");
        return;
      }
      try {
        await chatApi?.deleteMessage?.(activeTicketId, msgId);
        showToast(currentLang === "ar" ? "تم حذف الرسالة" : "Message deleted");
      } catch (err) {
        showToast(localizeError(err, "Could not delete message.", "تعذر حذف الرسالة."), "error");
      }
      return;
    }

    const editBtn = e.target.closest("[data-msg-edit]");
    if (editBtn && activeTicketId) {
      const msgId = editBtn.dataset.msgEdit;
      if (isVisitorMsgLocked(msgId)) {
        showToast(currentLang === "ar" ? "لا يمكن تعديل رسالة بعد الرد عليها" : "Cannot edit a message after a reply", "error");
        return;
      }
      const bubble = editBtn.closest(".chat-msg-row")?.querySelector(".chat-bubble") || editBtn.closest(".chat-bubble");
      const textEl = bubble?.querySelector(".chat-msg-text");
      if (!bubble || !textEl || bubble.querySelector(".chat-inline-edit")) return;
      const oldText = textEl.dataset.rawText || "";
      textEl.hidden = true;
      const box = document.createElement("div");
      box.className = "chat-inline-edit";
      box.innerHTML = `<input type="text" value="${escapeHtml(oldText)}" maxlength="2000" /><div class="chat-inline-edit-btns"><button type="button" class="cancel">${currentLang === "ar" ? "إلغاء" : "Cancel"}</button><button type="button" class="save">${currentLang === "ar" ? "حفظ" : "Save"}</button></div>`;
      textEl.after(box);
      const inp = box.querySelector("input");
      inp?.focus();
      inp?.setSelectionRange(oldText.length, oldText.length);
      const cancelEdit = () => { box.remove(); textEl.hidden = false; };
      const saveEdit = async () => {
        const next = (inp?.value || "").trim();
        if (!next || next === oldText) { cancelEdit(); return; }
        if (!chatApi?.getUser?.() && String(activeTicketId).startsWith("guest_")) {
          const msgsMap = loadGuestMsgsMap();
          const nextArr = (msgsMap[activeTicketId] || []).map((m) => m.id === msgId ? { ...m, text: next, editedAt: Date.now() } : m);
          msgsMap[activeTicketId] = nextArr;
          saveGuestMsgsMap(msgsMap);
          renderMessages(nextArr);
          showToast(currentLang === "ar" ? "تم تعديل الرسالة" : "Message updated");
          return;
        }
        try {
          await chatApi?.editMessage?.(activeTicketId, msgId, next);
          showToast(currentLang === "ar" ? "تم تعديل الرسالة" : "Message updated");
        } catch (err) {
          cancelEdit();
          showToast(localizeError(err, "Could not edit message.", "تعذر تعديل الرسالة."), "error");
        }
      };
      box.querySelector(".cancel")?.addEventListener("click", cancelEdit);
      box.querySelector(".save")?.addEventListener("click", saveEdit);
      inp?.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") { ev.preventDefault(); saveEdit(); }
        if (ev.key === "Escape") { ev.preventDefault(); cancelEdit(); }
      });
    }
  });

  const renameTicketBtnEl = document.getElementById("adminRenameTicketBtn");
  renameTicketBtnEl?.addEventListener("click", () => {
    if (!activeTicketId || !chatApi?.isAdmin?.() || !activeTitleEl) return;
    const tk = tickets.find((x) => x.id === activeTicketId);
    if (!tk || activeTitleEl.parentElement?.querySelector(".sch-rename-input")) return;
    const oldTitle = tk.title || activeTitleEl.textContent || "";
    activeTitleEl.hidden = true;
    renameTicketBtnEl.hidden = true;
    const inp = document.createElement("input");
    inp.type = "text";
    inp.className = "sch-rename-input";
    inp.value = oldTitle;
    inp.maxLength = 120;
    activeTitleEl.before(inp);
    inp.focus();
    inp.select();
    const finish = async (save) => {
      const next = (inp.value || "").trim();
      inp.remove();
      activeTitleEl.hidden = false;
      renameTicketBtnEl.hidden = false;
      if (save && next && next !== oldTitle) {
        try {
          await chatApi?.renameTicket?.(activeTicketId, next);
          activeTitleEl.textContent = next;
          showToast(currentLang === "ar" ? "تم تغيير عنوان المحادثة" : "Conversation renamed");
        } catch {
          showToast(currentLang === "ar" ? "تعذر تغيير العنوان" : "Could not rename", "error");
        }
      }
    };
    inp.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") { ev.preventDefault(); finish(true); }
      if (ev.key === "Escape") { ev.preventDefault(); finish(false); }
    });
    inp.addEventListener("blur", () => finish(true), { once: true });
  });

  adminBarEl?.addEventListener("click", async (e) => {
    if (!activeTicketId) return;
    const tk = tickets.find((x) => x.id === activeTicketId);
    if (!tk) return;

    if (e.target.closest("#adminPinBtn")) {
      try {
        await chatApi?.setTicketPinned?.(activeTicketId, !tk.pinned);
      } catch {
        showToast(currentLang === "ar" ? "تعذر تثبيت المحادثة" : "Could not pin ticket", "error");
      }
      return;
    }

    if (e.target.closest("#adminQuickReplyBtn")) {
      if (quickReplyRowEl) {
        renderAdminQuickReplies();
        quickReplyRowEl.hidden = !quickReplyRowEl.hidden;
      }
      return;
    }

    if (e.target.closest("#adminBanUserBtn")) {
      const nextBan = !tk.ownerBanned;
      const confirmed = await showInSiteConfirm({
        title: nextBan ? (currentLang === "ar" ? "حظر المستخدم" : "Ban User") : (currentLang === "ar" ? "فك الحظر عن المستخدم" : "Unban User"),
        message: nextBan
          ? (currentLang === "ar" ? `هل تريد إيقاف وحظر ${tk.visitorName || "هذا المستخدم"} من مراسلتك؟` : `Ban ${tk.visitorName || "this user"} from sending new messages?`)
          : (currentLang === "ar" ? `هل تريد فك الحظر عن ${tk.visitorName || "هذا المستخدم"} ليتمكن من مراسلتك؟` : `Unban ${tk.visitorName || "this user"} so they can message you again?`),
        okLabel: nextBan ? t("banUserBtn") : t("unbanUserBtn"),
      });
      if (!confirmed) return;
      try {
        const banInfo = { email: tk.visitorEmail, name: tk.visitorName, ticketId: tk.id };
        await chatApi?.setUserBanned?.(tk.ownerUid, banInfo, nextBan);
        showBanUndoBar(tk.ownerUid, banInfo, !nextBan);
      } catch (err) {
        showToast(localizeError(err, "Action failed.", "تعذر تنفيذ الإجراء."), "error");
      }
      return;
    }
  });

  document.getElementById("visitorRecentsList")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-recent-ticket]");
    if (btn) openTicket(btn.dataset.recentTicket);
  });

  ticketsListEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ticket-id]");
    if (btn) openTicket(btn.dataset.ticketId);
  });
  filterTabs?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    currentFilter = btn.dataset.filter;
    filterTabs.querySelectorAll(".sft-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderTicketsList();
  });
  searchInput?.addEventListener("input", renderTicketsList);
  openNewTicketBtn?.addEventListener("click", () => { setSidebarOpen(false); showNewTicketForm(); });
  reopenOrNewBtn?.addEventListener("click", showNewTicketForm);

  // Meta-style SSO + Note Auth Modal (Google / Email / Phone OTP)
  function syncAuthModalPanels(forceChoice = false) {
    if (authErrEl) authErrEl.hidden = true;
    const ssoUser = chatApi?.getPendingSsoUser?.();
    if (!forceChoice && ssoUser) {
      if (ssoPanel) ssoPanel.hidden = false;
      if (signedOutBox) signedOutBox.hidden = true;
      setAvatarContent(document.getElementById("hgSsoAvatar"), ssoUser);
      const name = ssoUser.displayName || ssoUser.email?.split("@")[0] || "Account";
      document.getElementById("hgSsoName").textContent = name;
      document.getElementById("hgSsoEmail").textContent = ssoUser.email || ssoUser.phoneNumber || "";
      document.getElementById("hgSsoContinueBtn").textContent =
        currentLang === "ar" ? `المتابعة باسم ${name}` : `Continue as ${name}`;
    } else {
      if (ssoPanel) ssoPanel.hidden = true;
      if (signedOutBox) signedOutBox.hidden = false;
      if (authChoiceStep) authChoiceStep.hidden = false;
      if (authMethodsStep) authMethodsStep.hidden = true;
    }
  }

  function openAuthModal(forceChoice = false) {
    if (navDropdown) navDropdown.hidden = true;
    if (chatApi?.getUser?.()) { openAccountModal(); return; }
    syncAuthModalPanels(forceChoice);
    if (authModal) authModal.hidden = false;
  }

  document.getElementById("closeSupportAuthBtn")?.addEventListener("click", () => { authModal.hidden = true; });
  authModal?.addEventListener("click", (e) => { if (e.target === authModal) authModal.hidden = true; });

  document.getElementById("hgSsoContinueBtn")?.addEventListener("click", () => {
    chatApi?.acceptSsoUser?.();
    authModal.hidden = true;
  });
  document.getElementById("ssbContinueBtn")?.addEventListener("click", () => {
    chatApi?.acceptSsoUser?.();
    if (settingsModal) settingsModal.hidden = true;
  });
  npdSsoBtn?.addEventListener("click", () => {
    chatApi?.acceptSsoUser?.();
    if (navDropdown) navDropdown.hidden = true;
  });
  document.getElementById("hgSsoUseOtherBtn")?.addEventListener("click", () => syncAuthModalPanels(true));
  document.getElementById("ssbSwitchBtn")?.addEventListener("click", () => {
    if (settingsModal) settingsModal.hidden = true;
    openAuthModal(true);
  });
  document.getElementById("hgSsoSkipBtn")?.addEventListener("click", () => {
    chatApi?.declineSsoUser?.();
    authModal.hidden = true;
  });

  document.getElementById("hgShowMethodsBtn")?.addEventListener("click", () => {
    authChoiceStep.hidden = true;
    authMethodsStep.hidden = false;
    isCreateMode = false;
    document.getElementById("supportLoginName").hidden = true;
    document.getElementById("supportEmailSubmitBtn").textContent = currentLang === "ar" ? "تسجيل الدخول" : "Sign In";
  });
  document.getElementById("hgAuthBackBtn")?.addEventListener("click", () => {
    authMethodsStep.hidden = true;
    authChoiceStep.hidden = false;
    if (authErrEl) authErrEl.hidden = true;
  });

  emailTabBtn?.addEventListener("click", () => {
    emailTabBtn.classList.add("active");
    phoneTabBtn.classList.remove("active");
    emailLoginForm.hidden = false;
    phoneFormPane.hidden = true;
  });
  phoneTabBtn?.addEventListener("click", () => {
    phoneTabBtn.classList.add("active");
    emailTabBtn.classList.remove("active");
    emailLoginForm.hidden = true;
    phoneFormPane.hidden = false;
  });

  document.getElementById("hgToggleSignupBtn")?.addEventListener("click", () => {
    isCreateMode = !isCreateMode;
    document.getElementById("supportLoginName").hidden = !isCreateMode;
    document.getElementById("supportEmailSubmitBtn").textContent = isCreateMode
      ? (currentLang === "ar" ? "إنشاء حساب" : "Create Account")
      : (currentLang === "ar" ? "تسجيل الدخول" : "Sign In");
    document.getElementById("hgToggleSignupBtn").textContent = isCreateMode ? t("signInInsteadLink") : t("createAccountLink");
  });

  document.getElementById("supportGoogleSignInBtn")?.addEventListener("click", async () => {
    if (authErrEl) authErrEl.hidden = true;
    try {
      await chatApi?.signInWithGoogle();
      authModal.hidden = true;
    } catch (err) {
      if (authErrEl) { authErrEl.textContent = localizeError(err, "Google sign-in failed.", "فشل تسجيل الدخول بجوجل."); authErrEl.hidden = false; }
    }
  });

  emailLoginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (authErrEl) authErrEl.hidden = true;
    const name = document.getElementById("supportLoginName").value.trim();
    const email = document.getElementById("supportLoginEmail").value.trim();
    const pwd = document.getElementById("supportLoginPwd").value;
    try {
      if (isCreateMode) await chatApi?.createEmailAccount(email, pwd, name);
      else await chatApi?.signInWithEmail(email, pwd);
      authModal.hidden = true;
    } catch (err) {
      if (authErrEl) { authErrEl.textContent = localizeError(err, "Authentication failed.", "فشل تسجيل الدخول. تأكد من البيانات."); authErrEl.hidden = false; }
    }
  });

  document.getElementById("hgSendPhoneCodeBtn")?.addEventListener("click", async () => {
    if (authErrEl) authErrEl.hidden = true;
    const phone = (document.getElementById("hgPhoneInput")?.value || "").replace(/[^\d+]/g, "");
    if (!/^\+\d{8,15}$/.test(phone)) {
      if (authErrEl) {
        authErrEl.textContent = currentLang === "ar" ? "أدخل رقم الهاتف بكود الدولة مثل (+201012345678)" : "Enter phone with +country code (e.g. +201012345678)";
        authErrEl.hidden = false;
      }
      return;
    }
    try {
      await chatApi?.requestPhoneVerification(phone);
      document.getElementById("hgPhoneCodeBox").hidden = false;
      showToast(currentLang === "ar" ? "تم إرسال الكود لهاتفك" : "Verification code sent!");
    } catch (err) {
      if (authErrEl) { authErrEl.textContent = localizeError(err, "Could not send SMS.", "تعذر إرسال رسالة التحقق."); authErrEl.hidden = false; }
    }
  });

  document.getElementById("hgVerifyPhoneBtn")?.addEventListener("click", async () => {
    if (authErrEl) authErrEl.hidden = true;
    const code = (document.getElementById("hgPhoneCodeInput")?.value || "").trim();
    try {
      await chatApi?.verifyPhoneCode(code);
      authModal.hidden = true;
    } catch (err) {
      if (authErrEl) { authErrEl.textContent = localizeError(err, "Invalid verification code.", "رمز التحقق غير صحيح."); authErrEl.hidden = false; }
    }
  });

  function updateAuthUIState(user, ssoUser, isAdmin) {
    if (!user) customAvatarData = "";
    setAvatarContent(navAvatarCircle, user);
    if (user) {
      if (npdSignedOutGroup) npdSignedOutGroup.hidden = true;
      if (npdSignedInGroup) npdSignedInGroup.hidden = false;
      if (settingsSsoBox) settingsSsoBox.hidden = true;
      if (npdSsoBtn) npdSsoBtn.hidden = true;
    } else {
      if (npdSignedOutGroup) npdSignedOutGroup.hidden = false;
      if (npdSignedInGroup) npdSignedInGroup.hidden = true;
      if (npdSsoBtn) {
        npdSsoBtn.hidden = !ssoUser;
        if (ssoUser) {
          const name = ssoUser.displayName || ssoUser.email?.split("@")[0] || "Account";
          const txt = document.getElementById("npdSsoText");
          if (txt) txt.textContent = currentLang === "ar" ? `المتابعة باسم ${name}` : `Continue as ${name}`;
        }
      }
      if (settingsSsoBox) {
        settingsSsoBox.hidden = !ssoUser;
        if (ssoUser) {
          setAvatarContent(document.getElementById("ssbAvatar"), ssoUser);
          const name = ssoUser.displayName || ssoUser.email?.split("@")[0] || "Account";
          document.getElementById("ssbTitle").textContent = currentLang === "ar" ? `المتابعة باسم ${name}؟` : `Continue as ${name}?`;
          document.getElementById("ssbEmail").textContent = `${ssoUser.email || ssoUser.phoneNumber || ""} — Codev Note`;
          document.getElementById("ssbContinueBtn").textContent = currentLang === "ar" ? `المتابعة باسم ${name}` : `Continue as ${name}`;
        }
      }
    }
    const mobAccTxt = document.getElementById("mobNavAccountText");
    const mobSignOutLi = document.getElementById("mobNavSignOutLi");
    if (mobAccTxt) {
      mobAccTxt.textContent = user
        ? (user.displayName || user.email?.split("@")[0] || t("menuAccount"))
        : t("signInBtn");
    }
    if (mobSignOutLi) mobSignOutLi.hidden = !user;

    if (adminBadgeEl) adminBadgeEl.hidden = !isAdmin;
    const bossRelayBox = document.getElementById("bossEmailRelayBox");
    if (bossRelayBox) {
      bossRelayBox.hidden = !isAdmin;
      if (isAdmin && relayInput && visitorRelayUrl) relayInput.value = visitorRelayUrl;
    }
    if (user) saveAccountToHistory(user, customAvatarData);
    renderSavedAccountsUI();
    syncFilterTabsForRole(isAdmin);
    syncRoleStarterVisibility();
    syncBanGateUI();
    if (!activeTicketId) updateStarterHeaderText();
  }

  window.addEventListener("hg:chat-auth", (e) => {
    const user = e.detail?.user || null;
    const ssoUser = e.detail?.ssoUser || null;
    const isAdmin = Boolean(e.detail?.isAdmin);
    updateAuthUIState(user, ssoUser, isAdmin);

    if (user) {
      chatApi?.getAdminEmailRelayUrl?.().then((u) => {
        if (u) { visitorRelayUrl = u; if (relayInput) relayInput.value = u; }
      }).catch(() => {});
      chatApi?.watchBanStatus?.(() => { syncBanGateUI(); });
      chatApi?.watchPrefs?.((prefs) => {
        if (prefs.lang && prefs.lang !== currentLang) applyLanguage(prefs.lang, false);
        if (typeof prefs.photoData === "string" && prefs.photoData !== customAvatarData) {
          customAvatarData = prefs.photoData;
          setAvatarContent(navAvatarCircle, user);
          setAvatarContent(document.getElementById("hgAccountAvatar"), user);
        }
      });
      chatApi?.watchTickets?.(
        (list) => {
          tickets = list;
          renderTicketsList();
          if (activeTicketId) openTicket(activeTicketId);
        },
        () => {}
      );
    } else {
      tickets = [];
      chatApi?.stopTicketsWatch?.();
      chatApi?.stopMessagesWatch?.();
      chatApi?.stopPrefsWatch?.();
      chatApi?.stopBanWatch?.();
      syncBanGateUI();
      showNewTicketForm();
    }
  });

  applyLanguage(currentLang, false);
  updateAuthUIState(chatApi?.getUser?.() || null, chatApi?.getPendingSsoUser?.() || null, Boolean(chatApi?.isAdmin?.()));
})();

// Auto-manage NEW badges (expire after 1 month / 30 days) and float active NEW projects to the top
(function organizeProjectsByNewStatus() {
  const container = document.querySelector(".Projects");
  if (!container) return;

  const cards = Array.from(container.querySelectorAll(".Project"));
  const DAY_MS = 24 * 60 * 60 * 1000;
  const DEFAULT_NEW_DAYS = 30;
  const now = Date.now();

  const meta = cards.map((card, index) => {
    const addedStr = card.dataset.added || "";
    const parsedTime = addedStr ? Date.parse(addedStr + "T00:00:00Z") : NaN;
    const maxDays = Number(card.dataset.newDays) > 0 ? Number(card.dataset.newDays) : DEFAULT_NEW_DAYS;
    const ageDays = Number.isFinite(parsedTime) ? (now - parsedTime) / DAY_MS : Infinity;
    const isNew = Number.isFinite(parsedTime) && ageDays >= -1 && ageDays <= maxDays;

    const tagsWrap = card.querySelector(".ProgrammingLanguagesPr");
    const existingNew = tagsWrap?.querySelector(".Pr.New");
    if (isNew) {
      if (!existingNew && tagsWrap) {
        const badge = document.createElement("div");
        badge.className = "PrJS Pr New";
        badge.textContent = "New";
        tagsWrap.appendChild(badge);
      }
    } else if (existingNew) {
      existingNew.remove();
    }

    return { card, index, isNew, parsedTime: Number.isFinite(parsedTime) ? parsedTime : 0 };
  });

  meta.sort((a, b) => {
    if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
    if (a.isNew && b.isNew && b.parsedTime !== a.parsedTime) return b.parsedTime - a.parsedTime;
    return a.index - b.index;
  });

  meta.forEach((item) => container.appendChild(item.card));
})();

console.log(`Hamza Gamal | Portfolio`);

// Scoped Hamza Gamal Portfolio Assistant (answers ONLY questions about Hamza, skills, projects & contacting him)
(function initPortfolioAssistant() {
  const fab = document.getElementById("hgAiFab");
  const drawer = document.getElementById("hgAiDrawer");
  const closeBtn = document.getElementById("hgAiCloseBtn");
  const msgsEl = document.getElementById("hgAiMessages");
  const chipsEl = document.getElementById("hgAiChips");
  const form = document.getElementById("hgAiForm");
  const input = document.getElementById("hgAiInput");
  if (!fab || !drawer || !msgsEl || !form || !input) return;

  const isAr = () => (localStorage.getItem("portfolio-lang") || document.documentElement.lang || "en").startsWith("ar");

  function appendMsg(role, text) {
    const div = document.createElement("div");
    div.className = `hg-ai-msg ${role}`;
    div.textContent = text;
    msgsEl.appendChild(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }

  function buildScopedReply(q) {
    const low = String(q || "").trim().toLowerCase();
    const arPrompt = /[\u0600-\u06FF]/.test(q) || isAr();

    const isWho = /(who|hamza|about|gamal|من هو|حمزة|حمزه|تعريف|مؤسس|عمر|بلد|location|egypt|giza|مصر|الجيزة)/i.test(low);
    const isProjects = /(project|work|quran|note|grid|table|save|codev|matrix|مشاريع|مشروع|شغل|اعمال|أعمال|قرآن|نوت|جداول|كوديف)/i.test(low);
    const isSkills = /(skill|stack|tech|html|css|js|javascript|firebase|python|ui|ux|مهارات|تقنيات|لغات|برمجه|برمجة)/i.test(low);
    const isContact = /(contact|hire|price|build|website|whatsapp|email|gmail|github|social|تواصل|رقم|واتساب|ايميل|إيميل|طلب|موقع|سعر|شغل)/i.test(low);
    const isGreet = /^(hi|hello|hey|salam|اهلا|مرحبا|السلام عليكم|ازيك|عامل ايه)[!؟?\s]*$/i.test(low);

    if (isGreet) {
      return arPrompt
        ? "أهلاً بك! أنا المساعد الخاص بموقع حمزة جمال (Hamza Gamal). تقدر تسألني عن مهاراته، مشاريعه في CODEV، أو طرق التواصل معه."
        : "Welcome! I'm Hamza Gamal's portfolio assistant. Ask me about his skills, CODEV projects, or how to work with him.";
    }
    if (isWho) {
      return arPrompt
        ? "حمزة جمال (Hamza Gamal) مطوّر واجهات أمامية (Front-End Developer) ومصمم UI/UX من الجيزة، مصر، ومؤسس استوديو CODEV لبناء تطبيقات الويب الحديثة."
        : "Hamza Gamal is a Front-End Developer & UI/UX Designer based in Giza, Egypt, and the founder of CODEV Studio.";
    }
    if (isProjects) {
      return arPrompt
        ? "أبرز مشاريع حمزة جمال ومنظومة CODEV:\n• Matrix AI: مساعد ذكاء اصطناعي مجاني بالإملاء الصوتي وتحليل الصور\n• Codev Axis: المحور الشخصي الشامل للملاحظات، حفظ الميديا، الملفات، وربط الهاتف\n• Codev Grid: جداول بيانات تفاعلية بدعم معادلات Excel ومنبهات\n• Holy Quran: مصحف وتلاوات صوتية وشريط عائم قابل للسحب\n• CODEV Studio: الاستوديو الرئيسي للمنتجات الرقمية"
        : "Key projects by Hamza Gamal (CODEV):\n• Matrix AI: Free hybrid AI assistant with voice dictation & image vision\n• Codev Axis: All-in-one personal workspace for Notes, Media Saving, Phone Link & Files\n• Codev Grid: Interactive spreadsheet with Excel formulas & alerts\n• Holy Quran: 114 surahs + draggable background recitations player\n• CODEV Studio: Digital product hub";
    }
    if (isSkills) {
      return arPrompt
        ? "مهارات حمزة جمال التقنية:\n• HTML5, CSS3, JavaScript (ES6+)\n• تصميم UI/UX وتجربة مستخدم متجاوبة للموبايل والكمبيوتر\n• Firebase Auth & Firestore والمزامنة السحابية\n• تطبيقات الويب التقدمية (PWA) وGit / GitHub وPython FastAPI"
        : "Hamza's core skills:\n• HTML5, CSS3, modern JavaScript\n• Responsive UI/UX & dark-first interfaces\n• Firebase Auth, Firestore & real-time cloud sync\n• PWAs, Git/GitHub & Python FastAPI tooling";
    }
    if (isContact) {
      return arPrompt
        ? "للتواصل مع حمزة جمال أو طلب بناء موقع:\n• البريد الإلكتروني: hamzagamaldev@gmail.com\n• واتساب: +20 155 494 2985\n• أو من خلال صندوق المحادثة المباشرة أسفل قسم Contact."
        : "You can reach Hamza Gamal directly:\n• Email: hamzagamaldev@gmail.com\n• WhatsApp: +20 155 494 2985\n• GitHub: github.com/hamza-gamal\n• Or via the live Contact chat section on this page.";
    }

    return arPrompt
      ? "أنا مخصص فقط للإجابة عن الأسئلة الخاصة بحمزة جمال (من هو، مهاراته، مشاريعه، وكيفية التواصل معه لبناء موقع). اختر أحد الأزرار بالأسفل أو اسألني عن شغله!"
      : "I'm dedicated strictly to answering questions about Hamza Gamal, his skills, his CODEV projects, and contacting him. For general AI chat, visit Matrix.";
  }

  let greeted = false;
  fab.addEventListener("click", () => {
    drawer.hidden = !drawer.hidden;
    if (!drawer.hidden && !greeted) {
      greeted = true;
      appendMsg("bot", isAr()
        ? "أهلاً! اسألني أي شيء عن حمزة جمال، مهاراته، مشاريع CODEV، أو كيفية التواصل معه."
        : "Hi! Ask me anything about Hamza Gamal, his skills, CODEV projects, or how to contact him.");
    }
    if (!drawer.hidden) setTimeout(() => input.focus(), 60);
  });
  closeBtn?.addEventListener("click", () => { drawer.hidden = true; });
  chipsEl?.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-q]");
    if (!chip) return;
    const text = chip.textContent.trim();
    appendMsg("user", text);
    appendMsg("bot", buildScopedReply(text));
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = "";
    appendMsg("user", q);
    appendMsg("bot", buildScopedReply(q));
  });
})();

// Register Service Worker for Offline / PWA Support (always activate latest deploy automatically)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((reg) => {
        if (reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              nw.postMessage({ type: "SKIP_WAITING" });
            }
          });
        });
        reg.update().catch(() => {});
      })
      .catch((err) => {
        console.error("Service Worker registration failed:", err);
      });

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController && !sessionStorage.getItem("hg_sw_reloaded")) {
        sessionStorage.setItem("hg_sw_reloaded", "1");
        window.location.reload();
      }
    });
  });
}
