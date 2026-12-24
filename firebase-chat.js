/* Real-Time Support Chat, Admin Control, Meta SSO & Full Sync (Firebase table-hub-514616) */
(function () {
  const firebaseConfig = {
    apiKey: "AIzaSyBlXhmRckcbwsAc9uX432CEnEbDRc3k7HE",
    authDomain: "table-hub-514616.firebaseapp.com",
    projectId: "table-hub-514616",
    storageBucket: "table-hub-514616.firebasestorage.app",
    messagingSenderId: "592566520210",
    appId: "1:592566520210:web:57bf5c0c38aa05c9b5194b"
  };

  const ADMIN_EMAILS = ["thehamzagamal@gmail.com", "hamzagamaldev@gmail.com"];
  const ACCEPTED_KEY = "hg_portfolio_auth_accepted_uid";
  const DECLINED_KEY = "hg_portfolio_sso_declined_uid";

  let app = null;
  let auth = null;
  let db = null;

  if (typeof firebase !== "undefined") {
    try {
      app = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);
      auth = app.auth();
      db = app.firestore();
      try {
        db.settings({ experimentalAutoDetectLongPolling: true, merge: true });
      } catch {}
      auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
      auth.getRedirectResult().then((res) => {
        if (res && res.user) {
          localStorage.setItem(ACCEPTED_KEY, res.user.uid);
          localStorage.removeItem(DECLINED_KEY);
        }
      }).catch(() => {});
    } catch (err) {
      console.warn("Portfolio chat Firebase init error:", err);
    }
  }

  function isAdminUser(user) {
    if (!user || !user.email) return false;
    return ADMIN_EMAILS.includes(String(user.email).trim().toLowerCase());
  }

  const ticketsRef = () => (db ? db.collection("portfolio_tickets") : null);
  const prefsRef = (uid) => (db && uid ? db.collection("users").doc(uid).collection("portfolio").doc("prefs") : null);

  let rawFirebaseUser = null;
  let ticketsUnsub = null;
  let messagesUnsub = null;
  let prefsUnsub = null;
  let phoneConfirmation = null;
  let phoneRecaptchaVerifier = null;

  function clearPhoneVerification() {
    phoneConfirmation = null;
    if (phoneRecaptchaVerifier) {
      try { phoneRecaptchaVerifier.clear(); } catch {}
      phoneRecaptchaVerifier = null;
    }
  }

  function getActivePortfolioUser() {
    if (!rawFirebaseUser) return null;
    const accepted = localStorage.getItem(ACCEPTED_KEY);
    return accepted === rawFirebaseUser.uid ? rawFirebaseUser : null;
  }

  function getPendingSsoUser() {
    if (!rawFirebaseUser) return null;
    const accepted = localStorage.getItem(ACCEPTED_KEY);
    const declined = localStorage.getItem(DECLINED_KEY);
    if (accepted === rawFirebaseUser.uid || declined === rawFirebaseUser.uid) return null;
    return rawFirebaseUser;
  }

  function emitAuthEvent() {
    const activeUser = getActivePortfolioUser();
    const ssoUser = getPendingSsoUser();
    window.dispatchEvent(
      new CustomEvent("hg:chat-auth", {
        detail: {
          user: activeUser,
          ssoUser,
          isAdmin: isAdminUser(activeUser)
        }
      })
    );
  }

  function stopTicketsWatch() {
    if (ticketsUnsub) { try { ticketsUnsub(); } catch {} ticketsUnsub = null; }
  }
  function stopMessagesWatch() {
    if (messagesUnsub) { try { messagesUnsub(); } catch {} messagesUnsub = null; }
  }
  function stopPrefsWatch() {
    if (prefsUnsub) { try { prefsUnsub(); } catch {} prefsUnsub = null; }
  }

  function watchPrefs(onPrefs) {
    stopPrefsWatch();
    const user = getActivePortfolioUser();
    if (!user || !prefsRef(user.uid)) return;
    prefsUnsub = prefsRef(user.uid).onSnapshot((snap) => {
      if (snap.exists && !snap.metadata.hasPendingWrites) {
        onPrefs?.(snap.data() || {});
      }
    }, () => {});
  }

  async function savePrefs(prefs) {
    const user = getActivePortfolioUser();
    if (!user || !prefsRef(user.uid)) return;
    try {
      await prefsRef(user.uid).set({ ...prefs, updatedAt: Date.now() }, { merge: true });
    } catch {}
  }

  function watchTickets(onData, onError) {
    stopTicketsWatch();
    const user = getActivePortfolioUser();
    const ref = ticketsRef();
    if (!user || !ref) {
      onData([]);
      return;
    }
    const admin = isAdminUser(user);
    const query = admin
      ? ref.orderBy("updatedAt", "desc").limit(120)
      : ref.where("ownerUid", "==", user.uid);

    ticketsUnsub = query.onSnapshot(
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
        onData(list);
      },
      (err) => onError?.(err)
    );
  }

  function watchMessages(ticketId, onData, onError) {
    stopMessagesWatch();
    const ref = ticketsRef();
    if (!ref || !ticketId) return;

    messagesUnsub = ref
      .doc(ticketId)
      .collection("messages")
      .orderBy("createdAt", "asc")
      .onSnapshot(
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          onData(list);
        },
        (err) => onError?.(err)
      );
  }

  function previewText(text, imageData, audioData, fileName) {
    if (text) return text.slice(0, 160);
    if (audioData) return "[Voice Message]";
    if (imageData) return "[Image]";
    if (fileName) return `[File: ${fileName}]`;
    return "";
  }

  async function createTicket({ title, category, message, imageData, audioData, fileData, fileName }) {
    const user = getActivePortfolioUser();
    if (!user) throw new Error("auth-required");
    const ref = ticketsRef();
    if (!ref) throw new Error("Firebase unavailable");

    const now = Date.now();
    const ticketNum = Math.floor(1000 + Math.random() * 9000);
    const docRef = ref.doc();
    const senderName = (user.displayName || user.email?.split("@")[0] || user.phoneNumber || "User").trim();
    const senderEmail = (user.email || user.phoneNumber || "").trim();
    const cleanText = String(message || "").trim();

    const ticketData = {
      ticketNumber: ticketNum,
      title: String(title || "General Inquiry").trim().slice(0, 120),
      category: String(category || "General").trim().slice(0, 40),
      status: "opened",
      ownerUid: user.uid,
      visitorName: senderName,
      visitorEmail: senderEmail,
      visitorPhoto: user.photoURL || "",
      lastMessage: previewText(cleanText, imageData, audioData, fileName),
      lastSenderRole: isAdminUser(user) ? "admin" : "visitor",
      createdAt: now,
      updatedAt: now
    };

    const msgRef = docRef.collection("messages").doc();
    const msgData = {
      senderRole: isAdminUser(user) ? "admin" : "visitor",
      senderName,
      senderUid: user.uid,
      text: cleanText,
      imageData: imageData || "",
      audioData: audioData || "",
      fileData: fileData || "",
      fileName: fileName || "",
      createdAt: now
    };

    const batch = db.batch();
    batch.set(docRef, ticketData);
    batch.set(msgRef, msgData);
    await batch.commit();
    return { id: docRef.id, ...ticketData };
  }

  async function sendMessage(ticketId, { text, imageData, audioData, fileData, fileName }) {
    const user = getActivePortfolioUser();
    if (!user) throw new Error("auth-required");
    const ref = ticketsRef();
    if (!ref || !ticketId) throw new Error("Missing ticket");

    const admin = isAdminUser(user);
    const now = Date.now();
    const cleanText = String(text || "").trim();
    if (!cleanText && !imageData && !audioData && !fileData) return;

    const senderRole = admin ? "admin" : "visitor";
    const senderName = admin
      ? (user.displayName || "Hamza Gamal")
      : (user.displayName || user.email?.split("@")[0] || user.phoneNumber || "User");

    const docRef = ref.doc(ticketId);
    const msgRef = docRef.collection("messages").doc();
    const batch = db.batch();
    batch.set(msgRef, {
      senderRole,
      senderName,
      senderUid: user.uid,
      text: cleanText,
      imageData: imageData || "",
      audioData: audioData || "",
      fileData: fileData || "",
      fileName: fileName || "",
      createdAt: now
    });
    batch.update(docRef, {
      lastMessage: previewText(cleanText, imageData, audioData, fileName),
      lastSenderRole: senderRole,
      status: admin ? "replied" : "opened",
      updatedAt: now
    });
    await batch.commit();
  }

  async function updateTicketStatus(ticketId, nextStatus) {
    const user = getActivePortfolioUser();
    if (!user || !isAdminUser(user)) throw new Error("admin-required");
    const ref = ticketsRef();
    if (!ref || !ticketId) return;
    await ref.doc(ticketId).update({
      status: nextStatus,
      updatedAt: Date.now()
    });
  }

  async function deleteTicket(ticketId) {
    const user = getActivePortfolioUser();
    if (!user || !isAdminUser(user)) throw new Error("admin-required");
    const ref = ticketsRef();
    if (!ref || !ticketId) return;
    const docRef = ref.doc(ticketId);
    const msgs = await docRef.collection("messages").get();
    const batch = db.batch();
    msgs.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(docRef);
    await batch.commit();
  }

  if (auth) {
    auth.onAuthStateChanged((user) => {
      rawFirebaseUser = user || null;
      emitAuthEvent();
    });
  }

  window.PortfolioSupportChat = {
    getUser: getActivePortfolioUser,
    getPendingSsoUser,
    isAdmin: () => isAdminUser(getActivePortfolioUser()),
    acceptSsoUser() {
      if (!rawFirebaseUser) return null;
      localStorage.setItem(ACCEPTED_KEY, rawFirebaseUser.uid);
      localStorage.removeItem(DECLINED_KEY);
      emitAuthEvent();
      return rawFirebaseUser;
    },
    declineSsoUser() {
      if (rawFirebaseUser) localStorage.setItem(DECLINED_KEY, rawFirebaseUser.uid);
      localStorage.removeItem(ACCEPTED_KEY);
      emitAuthEvent();
    },
    watchTickets,
    stopTicketsWatch,
    watchMessages,
    stopMessagesWatch,
    watchPrefs,
    savePrefs,
    createTicket,
    sendMessage,
    updateTicketStatus,
    deleteTicket,
    async updateDisplayName(nextName) {
      const user = getActivePortfolioUser();
      if (!user) throw new Error("auth-required");
      const clean = String(nextName || "").trim();
      await user.updateProfile({ displayName: clean });
      await savePrefs({ displayName: clean });
      emitAuthEvent();
      return user;
    },
    async updateProfilePhoto(photoData) {
      const user = getActivePortfolioUser();
      if (!user) throw new Error("auth-required");
      await savePrefs({ photoData: String(photoData || "") });
      return user;
    },
    async signInWithGoogle() {
      if (!auth) throw new Error("Firebase not loaded");
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try {
        const res = await auth.signInWithPopup(provider);
        if (res?.user) {
          localStorage.setItem(ACCEPTED_KEY, res.user.uid);
          localStorage.removeItem(DECLINED_KEY);
          emitAuthEvent();
        }
        return res.user;
      } catch (err) {
        if (err && err.code === "auth/popup-blocked") {
          await auth.signInWithRedirect(provider);
          return null;
        }
        throw err;
      }
    },
    async signInWithEmail(email, password) {
      if (!auth) throw new Error("Firebase not loaded");
      const res = await auth.signInWithEmailAndPassword(email, password);
      if (res?.user) {
        localStorage.setItem(ACCEPTED_KEY, res.user.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuthEvent();
      }
      return res.user;
    },
    async createEmailAccount(email, password, displayName) {
      if (!auth) throw new Error("Firebase not loaded");
      const res = await auth.createUserWithEmailAndPassword(email, password);
      if (displayName) await res.user.updateProfile({ displayName });
      if (res?.user) {
        localStorage.setItem(ACCEPTED_KEY, res.user.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuthEvent();
      }
      return res.user;
    },
    async requestPhoneVerification(phoneNumber) {
      if (!auth) throw new Error("Firebase not loaded");
      clearPhoneVerification();
      const container = document.getElementById("hgPhoneRecaptcha");
      if (!container) throw new Error("Missing reCAPTCHA container");
      phoneRecaptchaVerifier = new firebase.auth.RecaptchaVerifier(container, { size: "invisible" });
      try {
        phoneConfirmation = await auth.signInWithPhoneNumber(phoneNumber, phoneRecaptchaVerifier);
      } catch (err) {
        clearPhoneVerification();
        throw err;
      }
    },
    async verifyPhoneCode(code) {
      if (!phoneConfirmation) throw new Error("Request verification code first.");
      const res = await phoneConfirmation.confirm(code);
      clearPhoneVerification();
      if (res?.user) {
        localStorage.setItem(ACCEPTED_KEY, res.user.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuthEvent();
      }
      return res.user;
    },
    async signOutPortfolio() {
      localStorage.removeItem(ACCEPTED_KEY);
      if (rawFirebaseUser) localStorage.setItem(DECLINED_KEY, rawFirebaseUser.uid);
      stopTicketsWatch();
      stopMessagesWatch();
      stopPrefsWatch();
      emitAuthEvent();
    }
  };
})();
