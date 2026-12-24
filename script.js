const hgSplash = document.getElementById("hgSplash");
if (hgSplash) {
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
  skillExampleToggle.textContent = isVisible ? "Hide Example" : "Example";
});

function dismissToast(swipeDirX = 0, swipeDirY = -1) {
  if (!toast) return;
  clearTimeout(toastTimeout);
  toast.classList.remove("is-dragging");
  const tx = swipeDirX ? `calc(-50% + ${swipeDirX * 140}px)` : "-50%";
  const ty = swipeDirY < 0 && !swipeDirX ? "-36px" : "0px";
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
  toast.style.transform = "";
  toast.style.opacity = "";
  toast.textContent = message;
  toast.className = "";
  toast.classList.add(type, "show");

  toastTimeout = setTimeout(() => {
    dismissToast(0, -1);
  }, 4200);
}

if (toast) {
  let dragStartX = 0;
  let dragStartY = 0;
  let curX = 0;
  let curY = 0;
  let isDraggingToast = false;

  toast.addEventListener("pointerenter", () => clearTimeout(toastTimeout));
  toast.addEventListener("pointerleave", () => {
    if (toast.classList.contains("show") && !isDraggingToast) {
      toastTimeout = setTimeout(() => dismissToast(0, -1), 2400);
    }
  });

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
    curX = e.clientX - dragStartX;
    curY = Math.min(18, e.clientY - dragStartY);
    toast.style.transform = `translate(calc(-50% + ${curX}px), ${curY}px)`;
    const fade = Math.max(0.25, 1 - (Math.abs(curX) + Math.max(0, -curY)) / 140);
    toast.style.opacity = String(fade);
  });

  const endToastDrag = (e) => {
    if (!isDraggingToast) return;
    isDraggingToast = false;
    toast.classList.remove("is-dragging");
    try { toast.releasePointerCapture(e.pointerId); } catch {}
    if (Math.abs(curX) > 48 || curY < -22) {
      dismissToast(curX > 20 ? 1 : curX < -20 ? -1 : 0, curY < -15 ? -1 : 0);
    } else {
      toast.style.transform = "";
      toast.style.opacity = "";
      toastTimeout = setTimeout(() => dismissToast(0, -1), 2800);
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
      contactHeading: "Contact",
      contactSub: "Live chat directly with Hamza.",
      chatHeaderTitle: "Live Support Chat",
      chatHeaderSub: "Start a conversation or select a ticket",
      ticketsDrawerTitle: "Conversations",
      welcomeAskTitle: "How can Hamza help you today?",
      welcomeAskSub: "Choose a topic or type your message below to chat live.",
      sectionLanguage: "LANGUAGE",
      adminBadge: "Admin",
      adminControlsLabel: "Manage:",
      adminOverviewTitle: "Admin Support Inbox",
      adminOverviewDesc: "Select any visitor ticket from the side list to read, reply live, pause/close, or delete it.",
      aovTotal: "Total",
      aovWaiting: "Active",
      stopTicketBtn: "Close / Stop",
      reopenBtn: "Reopen",
      cancelDeleteTicketBtn: "Delete",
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
      ssoPromptDesc: "You're signed in on Codev Note / Codev. Continue with the same email here to message or view your tickets.",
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
      contactHeading: "تواصل",
      contactSub: "تواصل ودردش مباشرة مع حمزة.",
      chatHeaderTitle: "الدعم والمحادثة الحية",
      chatHeaderSub: "ابدأ محادثة جديدة أو اختر من القائمة",
      ticketsDrawerTitle: "المحادثات",
      welcomeAskTitle: "أهلاً بك، كيف أقدر أساعدك النهاردة؟",
      welcomeAskSub: "اختر موضوعًا أو اكتب رسالتك مباشرة للتواصل مع حمزة.",
      sectionLanguage: "اللغة",
      adminBadge: "المدير",
      adminControlsLabel: "إدارة:",
      adminOverviewTitle: "صندوق رسائل المدير",
      adminOverviewDesc: "اختر أي محادثة من القائمة الجانبية لقراءتها أو الرد المباشر أو إيقاف الطلب أو حذفه.",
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
      ssoPromptDesc: "أنت مسجل دخول في Codev Note / Codev. تقدر تكمل بنفس الإيميل هنا لإرسال الرسائل ومتابعة الردود.",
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
      return isAr
        ? "تعذر إرسال الرسالة حاليًا، يرجى المحاولة مرة أخرى لاحقًا."
        : "Failed to send message right now. Please try again later.";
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

    const langBtnText = document.getElementById("settingsLangText");
    if (langBtnText) langBtnText.textContent = currentLang === "ar" ? "العربية" : "English";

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
  document.getElementById("closeSettingsModalBtn")?.addEventListener("click", () => { settingsModal.hidden = true; });
  settingsModal?.addEventListener("click", (e) => { if (e.target === settingsModal) settingsModal.hidden = true; });

  document.getElementById("settingsLangToggleBtn")?.addEventListener("click", () => {
    applyLanguage(currentLang === "en" ? "ar" : "en", true);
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

  function getVideoDurationSec(file) {
    return new Promise((resolve) => {
      if (!file) { resolve(null); return; }
      const url = URL.createObjectURL(file);
      const vid = document.createElement("video");
      vid.preload = "metadata";
      const cleanup = () => { try { URL.revokeObjectURL(url); } catch {} };
      vid.onloadedmetadata = () => {
        const dur = Number(vid.duration);
        cleanup();
        resolve(Number.isFinite(dur) ? dur : null);
      };
      vid.onerror = () => {
        cleanup();
        resolve(null);
      };
      vid.src = url;
    });
  }

  // Shared ChatGPT/Note Composer Controller (inline attach icons, photos, videos < 3m, full-width waveform voice recorder)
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

    const MAX_IMAGES = 9; // Less than 10
    const MAX_VIDEOS = 3;
    const MAX_VOICES = 3;
    const MAX_FILES = 5;
    const MAX_VIDEO_DURATION_SEC = 180; // Under 3 minutes
    const MAX_VIDEO_BYTES = 14 * 1024 * 1024;
    const MAX_FILE_BYTES = 5 * 1024 * 1024;
    const REMOVE_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    const VOICE_WAVE_SVG = '<svg class="voice-chip-wave" viewBox="0 0 20 16" width="16" height="14" aria-hidden="true"><rect x="1.5" y="5" width="2.2" height="6" rx="1.1" fill="currentColor"></rect><rect x="5.2" y="2" width="2.2" height="12" rx="1.1" fill="currentColor"></rect><rect x="8.9" y="4" width="2.2" height="8" rx="1.1" fill="currentColor"></rect><rect x="12.6" y="1.5" width="2.2" height="13" rx="1.1" fill="currentColor"></rect><rect x="16.3" y="4.5" width="2.2" height="7" rx="1.1" fill="currentColor"></rect></svg>';

    const state = { images: [], videos: [], files: [], audios: [] };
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
      return state.images.length + state.videos.length + state.files.length + state.audios.length;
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

      // 2) General Files row
      if (state.files.length) {
        const fileCards = state.files.map((f, i) => `
          <div class="pending-chip">
            <i class="fa-solid fa-file"></i>
            <span>${escapeHtml(f.name || "File")}</span>
            <button type="button" data-remove-kind="file" data-remove-idx="${i}" aria-label="Remove">${REMOVE_SVG}</button>
          </div>`);
        lines.push(`<div class="pending-subrow pending-files-line">${fileCards.join("")}</div>`);
      }

      // 3) Voice Notes ALWAYS underneath images/videos/files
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
      } else if (kind === "file") state.files.splice(idx, 1);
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
            showToast(currentLang === "ar" ? "الحد الأقصى 9 صور في الرسالة (أقل من 10)" : "Maximum 9 images per message (less than 10).", "error");
            break;
          }
          const compressed = await compressImage(file);
          if (compressed) state.images.push(compressed);
        } else if (isVideoFile(file)) {
          if (state.videos.length >= MAX_VIDEOS) {
            showToast(currentLang === "ar" ? "الحد الأقصى 3 فيديوهات في الرسالة" : "Maximum 3 videos per message.", "error");
            break;
          }
          if (file.size > MAX_VIDEO_BYTES) {
            showToast(currentLang === "ar" ? "حجم الفيديو كبير جدًا للمزامنة (الحد 14 م.ب)" : "Video file too large to sync (max 14 MB).", "error");
            continue;
          }
          const dur = await getVideoDurationSec(file);
          if (dur === null || dur >= MAX_VIDEO_DURATION_SEC) {
            showToast(currentLang === "ar" ? "يجب أن يكون طول الفيديو أقل من 3 دقائق" : "Video must be under 3 minutes.", "error");
            continue;
          }
          const dataUrl = await readFileAsDataUrl(file, MAX_VIDEO_BYTES);
          if (!dataUrl) continue;
          state.videos.push({
            data: dataUrl,
            name: file.name || "video.mp4",
            mime: file.type || "video/mp4",
            duration: dur,
            previewUrl: URL.createObjectURL(file)
          });
        } else {
          if (state.files.length >= MAX_FILES) {
            showToast(currentLang === "ar" ? "الحد الأقصى 5 ملفات في الرسالة" : "Maximum 5 files per message.", "error");
            break;
          }
          if (file.size > MAX_FILE_BYTES) {
            showToast(currentLang === "ar" ? "أقصى حجم للملف الواحد 5 ميجابايت" : "Max size per file is 5 MB.", "error");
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

  function sendWeb3FormsEmailPing(payload) {
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: "3cbe602f-2327-4ea0-8960-9be57369fb09",
        subject: `[Portfolio Support #${payload.ticketNumber || ""}] ${payload.title}`,
        username: payload.visitorName || "Visitor",
        email: payload.visitorEmail || "hamzagamaldev@gmail.com",
        Message: `${payload.message}\n\nReply at: https://hamza-gamal.github.io/#Contact`,
      }),
    }).catch(() => {});
  }

  function updateStepper(status) {
    if (!stepperEl) return;
    const order = ["opened", "reviewing", "replied", "closed"];
    const idx = Math.max(0, order.indexOf(status || "opened"));
    stepperEl.querySelectorAll(".step-node").forEach((n, i) => {
      n.classList.toggle("done", i < idx || (i === idx && status === "closed"));
      n.classList.toggle("active", i === idx && status !== "closed");
    });
    stepperEl.querySelectorAll(".step-line").forEach((l, i) => {
      l.classList.toggle("done", i < idx);
    });
  }

  function updateAdminOverviewCounts() {
    const total = tickets.length;
    const active = tickets.filter((x) => x.status === "opened" || x.status === "reviewing").length;
    const replied = tickets.filter((x) => x.status === "replied").length;
    const closed = tickets.filter((x) => x.status === "closed").length;
    const elTotal = document.getElementById("aovTotalCount");
    const elOpen = document.getElementById("aovOpenCount");
    const elReplied = document.getElementById("aovRepliedCount");
    const elClosed = document.getElementById("aovClosedCount");
    if (elTotal) elTotal.textContent = String(total);
    if (elOpen) elOpen.textContent = String(active);
    if (elReplied) elReplied.textContent = String(replied);
    if (elClosed) elClosed.textContent = String(closed);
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
    } else if (!isAdmin && (currentFilter === "unanswered" || currentFilter === "replied")) {
      currentFilter = "all";
    }
    filterTabs.querySelectorAll(".sft-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === currentFilter);
    });
  }

  function renderTicketsList() {
    if (!ticketsListEl) return;
    const user = chatApi?.getUser?.();
    if (!user) {
      ticketsListEl.innerHTML = `<div class="support-empty-list">${escapeHtml(t("signinToViewTickets"))}</div>`;
      return;
    }
    updateAdminOverviewCounts();
    const isAdmin = Boolean(chatApi?.isAdmin?.());
    const q = (searchInput?.value || "").trim().toLowerCase();
    const filtered = tickets.filter((tk) => {
      const st = tk.status || "opened";
      if (currentFilter === "open" && st === "closed") return false;
      if (currentFilter === "unanswered" && st !== "opened" && st !== "reviewing") return false;
      if (currentFilter === "replied" && st !== "replied") return false;
      if (currentFilter === "closed" && st !== "closed") return false;
      if (q) {
        const hay = `${tk.title || ""} ${tk.visitorName || ""} ${tk.visitorEmail || ""} ${tk.lastMessage || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      ticketsListEl.innerHTML = `<div class="support-empty-list">${escapeHtml(tickets.length ? t("noMatchEmpty") : t("noConvEmpty"))}</div>`;
      return;
    }

    ticketsListEl.innerHTML = filtered
      .map((tk) => {
        const active = tk.id === activeTicketId ? "active" : "";
        const prefix = isAdmin && tk.visitorName ? `${tk.visitorName}: ` : "";
        const st = tk.status || "opened";
        const dotCls = st === "closed" ? "is-closed" : st === "replied" ? "is-replied" : "is-unanswered";
        const dotHtml = isAdmin ? `<span class="sti-dot ${dotCls}" title="${escapeHtml(t(st))}"></span>` : "";
        return `
          <button type="button" class="support-ticket-item ${active}" data-ticket-id="${escapeHtml(tk.id)}">
            <div class="sti-top">
              ${dotHtml}
              <strong>${escapeHtml(tk.title || "Support Chat")}</strong>
              <span class="sti-time">${escapeHtml(formatRelativeTime(tk.updatedAt))}</span>
            </div>
            <div class="sti-preview">${escapeHtml(prefix + (tk.lastMessage || ""))}</div>
          </button>`;
      })
      .join("");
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
          slot.outerHTML = `<audio class="chat-audio-player" controls src="${escapeHtml(dataUrl)}"></audio>`;
        } else if (kind === "file") {
          slot.outerHTML = `<a class="chat-file-link" href="${escapeHtml(dataUrl)}" download="${escapeHtml(name)}"><i class="fa-solid fa-file-arrow-down"></i><span>${escapeHtml(name)}</span></a>`;
        }
      } catch {
        slot.textContent = currentLang === "ar" ? "تعذر تحميل المرفق" : "Failed to load media";
      }
    });
  }

  function renderMessages(msgs) {
    if (!messagesListEl) return;
    if (!msgs || !msgs.length) {
      messagesListEl.innerHTML = `<div class="support-empty-list">${escapeHtml(t("noConvEmpty"))}</div>`;
      return;
    }
    messagesListEl.innerHTML = msgs
      .map((m) => {
        const isAdminMsg = m.senderRole === "admin";
        const cls = isAdminMsg ? "from-admin" : "from-visitor";
        const senderHtml = isAdminMsg
          ? `<div class="chat-sender"><i class="fa-solid fa-shield-halved"></i> <span>${escapeHtml(m.senderName || "Hamza Gamal")}</span></div>`
          : "";
        const textHtml = m.text ? `<div>${escapeHtml(m.text).replace(/\n/g, "<br>")}</div>` : "";
        const imgs = Array.isArray(m.images) && m.images.length ? m.images : (m.imageData ? [m.imageData] : []);
        const videos = Array.isArray(m.videos) ? m.videos : [];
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
        const audioHtml = audios
          .map((a) =>
            typeof a === "object" && a?.chunked && a?.mediaId
              ? `<div class="chat-media-loading" data-hydrate-media="${escapeHtml(a.mediaId)}" data-hydrate-kind="audio"><i class="fa-solid fa-spinner fa-spin"></i><span>${escapeHtml(currentLang === "ar" ? "جاري تحميل الصوت..." : "Loading voice...")}</span></div>`
              : `<audio class="chat-audio-player" controls src="${escapeHtml(typeof a === "string" ? a : (a?.data || ""))}"></audio>`
          )
          .join("");
        const fileHtml = files
          .map((f) =>
            f.chunked && f.mediaId
              ? `<div class="chat-media-loading" data-hydrate-media="${escapeHtml(f.mediaId)}" data-hydrate-kind="file" data-hydrate-name="${escapeHtml(f.name || "File")}"><i class="fa-solid fa-spinner fa-spin"></i><span>${escapeHtml(f.name || "Loading...")}</span></div>`
              : `<a class="chat-file-link" href="${escapeHtml(f.data)}" download="${escapeHtml(f.name || "attachment")}"><i class="fa-solid fa-file-arrow-down"></i><span>${escapeHtml(f.name || "File")}</span></a>`
          )
          .join("");
        return `
          <div class="chat-bubble ${cls}">
            ${senderHtml}
            ${textHtml}
            ${imgHtml}
            ${videoHtml}
            ${audioHtml}
            ${fileHtml}
            <div class="chat-time">${escapeHtml(formatClock(m.createdAt))} ${!isAdminMsg ? '<i class="fa-solid fa-check-double"></i>' : ""}</div>
          </div>`;
      })
      .join("");
    messagesListEl.scrollTop = messagesListEl.scrollHeight;
    hydrateChunkedMediaElements();
  }

  function syncRoleStarterVisibility() {
    const isAdmin = Boolean(chatApi?.isAdmin?.());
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
    if (closedBannerEl) closedBannerEl.hidden = true;
    if (messagesWrap) messagesWrap.hidden = true;
    if (newPanel) newPanel.hidden = false;
  }

  function openTicket(ticketId) {
    const tk = tickets.find((x) => x.id === ticketId);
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
    if (activeMetaEl) activeMetaEl.textContent = metaParts.join(" • ") || "Live Conversation";
    if (activeStatusChip) {
      activeStatusChip.hidden = false;
      activeStatusChip.textContent = t(tk.status || "opened");
      activeStatusChip.classList.toggle("is-closed", tk.status === "closed");
    }
    updateStepper(tk.status);

    const isAdmin = Boolean(chatApi?.isAdmin?.());
    if (adminBarEl) adminBarEl.hidden = !isAdmin;
    if (isAdmin && tk.status === "opened" && !autoReviewedIds.has(ticketId)) {
      autoReviewedIds.add(ticketId);
      chatApi?.updateTicketStatus?.(ticketId, "reviewing").catch(() => {});
    }

    const isClosed = tk.status === "closed" && !isAdmin;
    if (closedBannerEl) closedBannerEl.hidden = !isClosed;
    if (replyForm) replyForm.hidden = isClosed;

    chatApi?.watchMessages?.(ticketId, renderMessages, () => {});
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

  // Strict Login Gate to create ticket
  createTicketBtn?.addEventListener("click", async () => {
    const user = chatApi?.getUser?.();
    if (!user) {
      showToast(t("loginGateNote"), "error");
      openAuthModal();
      return;
    }

    const title = (subjectInput?.value || "").trim() || (currentLang === "ar" ? "استفسار من الموقع" : "Portfolio Inquiry");
    const payload = newComposer.getPayload();
    const hasMedia = payload.images.length || payload.videos.length || payload.files.length || payload.audios.length;
    if (!payload.text && !hasMedia) {
      showToast(t("msgPh"), "error");
      newComposer.textInput?.focus();
      return;
    }

    createTicketBtn.disabled = true;
    try {
      const created = await chatApi.createTicket({
        title,
        message: payload.text,
        images: payload.images,
        videos: payload.videos,
        files: payload.files,
        audios: payload.audios,
        imageData: payload.imageData,
        fileData: payload.fileData,
        fileName: payload.fileName,
        audioData: payload.audioData,
      });
      const pingSummary =
        payload.text ||
        (payload.videos.length ? `[Videos ×${payload.videos.length}]` : payload.audios.length ? `[Voice ×${payload.audios.length}]` : payload.files.length ? `[Files ×${payload.files.length}]` : `[Images ×${payload.images.length}]`);
      sendWeb3FormsEmailPing({
        ticketNumber: created.ticketNumber,
        title,
        visitorName: created.visitorName,
        visitorEmail: created.visitorEmail,
        message: pingSummary,
      });
      if (subjectInput) subjectInput.value = "";
      newComposer.clearAll();
      showToast(currentLang === "ar" ? "تم إرسال رسالتك بنجاح!" : "Conversation started!");
      openTicket(created.id);
    } catch (err) {
      showToast(localizeError(err, "Could not send message.", "تعذر إرسال الرسالة."), "error");
    } finally {
      createTicketBtn.disabled = false;
    }
  });

  replyForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!chatApi?.getUser?.()) { openAuthModal(); return; }
    if (!activeTicketId) return;
    const payload = replyComposer.getPayload();
    const hasMedia = payload.images.length || payload.videos.length || payload.files.length || payload.audios.length;
    if (!payload.text && !hasMedia) return;

    const tk = tickets.find((x) => x.id === activeTicketId);
    replyComposer.clearAll();

    try {
      await chatApi.sendMessage(activeTicketId, payload);
      if (!chatApi.isAdmin()) {
        const pingSummary =
          payload.text ||
          (payload.videos.length ? `[Videos ×${payload.videos.length}]` : payload.audios.length ? `[Voice ×${payload.audios.length}]` : payload.files.length ? `[Files ×${payload.files.length}]` : `[Images ×${payload.images.length}]`);
        sendWeb3FormsEmailPing({
          ticketNumber: tk?.ticketNumber,
          title: tk?.title || "Reply",
          visitorName: tk?.visitorName,
          visitorEmail: tk?.visitorEmail,
          message: pingSummary,
        });
      }
    } catch (err) {
      showToast(localizeError(err, "Could not send reply.", "تعذر إرسال الرد."), "error");
    }
  });

  adminBarEl?.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-set-status]");
    if (btn && activeTicketId) {
      try {
        await chatApi?.updateTicketStatus(activeTicketId, btn.dataset.setStatus);
      } catch (err) {
        showToast(localizeError(err, "Could not update status.", "تعذر تحديث الحالة."), "error");
      }
      return;
    }
    if (e.target.closest("#adminDeleteTicketBtn") && activeTicketId) {
      const ok = window.confirm(
        currentLang === "ar" ? "هل تريد حذف هذه المحادثة نهائيًا؟" : "Delete this ticket permanently?"
      );
      if (!ok) return;
      try {
        const deletedId = activeTicketId;
        await chatApi?.deleteTicket?.(deletedId);
        showNewTicketForm();
        showToast(currentLang === "ar" ? "تم حذف الطلب" : "Ticket deleted.");
      } catch (err) {
        showToast(localizeError(err, "Could not delete ticket.", "تعذر حذف الطلب."), "error");
      }
    }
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
    if (adminBadgeEl) adminBadgeEl.hidden = !isAdmin;
    syncFilterTabsForRole(isAdmin);
    syncRoleStarterVisibility();
    if (!activeTicketId) updateStarterHeaderText();
  }

  window.addEventListener("hg:chat-auth", (e) => {
    const user = e.detail?.user || null;
    const ssoUser = e.detail?.ssoUser || null;
    const isAdmin = Boolean(e.detail?.isAdmin);
    updateAuthUIState(user, ssoUser, isAdmin);

    if (user) {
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
