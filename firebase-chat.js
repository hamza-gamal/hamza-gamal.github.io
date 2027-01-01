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

  const ADMIN_EMAILS = ["thehamzagamal@gmail.com"];
  const ACCEPTED_KEY = "hg_portfolio_auth_accepted_uid";
  const DECLINED_KEY = "hg_portfolio_sso_declined_uid";
  const SSO_PROFILE_KEY = "codev_sso_profile";

  function writeSsoProfile(u) {
    if (!u || !u.uid) return;
    try {
      localStorage.setItem(SSO_PROFILE_KEY, JSON.stringify({
        uid: u.uid,
        email: u.email || "",
        displayName: u.displayName || "",
        photoURL: u.photoURL || "",
        updatedAt: Date.now()
      }));
    } catch {}
  }

  function readSsoProfile() {
    try {
      const raw = localStorage.getItem(SSO_PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  let app = null;
  let auth = null;
  let db = null;

  const ACCEPT_APP_NAME = "hg_support_hub";

  if (typeof firebase !== "undefined") {
    try {
      app = firebase.apps.find((a) => a.name === ACCEPT_APP_NAME) || firebase.initializeApp(firebaseConfig, ACCEPT_APP_NAME);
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
  let banUnsub = null;
  let currentBanInfo = null;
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
    const candidate = rawFirebaseUser || readSsoProfile();
    if (!candidate || !candidate.uid) return null;
    const accepted = localStorage.getItem(ACCEPTED_KEY);
    const declined = localStorage.getItem(DECLINED_KEY);
    if (accepted === candidate.uid || declined === candidate.uid) return null;
    return candidate;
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
  function stopBanWatch() {
    if (banUnsub) { try { banUnsub(); } catch {} banUnsub = null; }
    currentBanInfo = null;
  }

  function watchBanStatus(onBanChange) {
    stopBanWatch();
    const user = getActivePortfolioUser();
    if (!user || !db || isAdminUser(user)) {
      currentBanInfo = null;
      onBanChange?.(null);
      return;
    }
    banUnsub = db.collection("banned_users").doc(user.uid).onSnapshot((snap) => {
      currentBanInfo = snap.exists ? (snap.data() || { banned: true }) : null;
      onBanChange?.(currentBanInfo);
    }, () => {});
  }

  async function setUserBanned(uid, info = {}, shouldBan = true) {
    const user = getActivePortfolioUser();
    if (!user || !isAdminUser(user) || !db || !uid) throw new Error("admin-required");
    const banRef = db.collection("banned_users").doc(uid);
    if (shouldBan) {
      await banRef.set({
        banned: true,
        email: String(info.email || ""),
        name: String(info.name || ""),
        bannedAt: Date.now()
      });
    } else {
      await banRef.delete();
    }
    const ref = ticketsRef();
    if (ref) {
      try {
        const snap = await ref.where("ownerUid", "==", uid).get();
        if (!snap.empty) {
          const batch = db.batch();
          snap.docs.forEach((d) => batch.update(d.ref, { ownerBanned: Boolean(shouldBan) }));
          await batch.commit();
        }
      } catch {}
    }
  }

  async function setTicketPinned(ticketId, pinned) {
    const user = getActivePortfolioUser();
    if (!user || !isAdminUser(user)) throw new Error("admin-required");
    const ref = ticketsRef();
    if (!ref || !ticketId) return;
    await ref.doc(ticketId).update({ pinned: Boolean(pinned) });
  }

  async function renameTicket(ticketId, nextTitle) {
    const user = getActivePortfolioUser();
    if (!user || !isAdminUser(user)) throw new Error("admin-required");
    const ref = ticketsRef();
    const clean = String(nextTitle || "").trim().slice(0, 120);
    if (!ref || !ticketId || !clean) return;
    await ref.doc(ticketId).update({ title: clean, updatedAt: Date.now() });
  }

  async function markTicketSeen(ticketId) {
    const user = getActivePortfolioUser();
    if (!user || !isAdminUser(user)) return;
    const ref = ticketsRef();
    if (!ref || !ticketId) return;
    await ref.doc(ticketId).update({
      seenByAdmin: true,
      seenByAdminAt: Date.now()
    }).catch(() => {});
  }

  async function getAdminEmailRelayUrl() {
    const user = getActivePortfolioUser();
    if (!user || !isAdminUser(user) || !db) return "";
    try {
      const snap = await db.collection("portfolio_admin_config").doc("email_relay").get();
      return snap.exists ? String(snap.data()?.url || "") : "";
    } catch { return ""; }
  }

  async function saveAdminEmailRelayUrl(url) {
    const user = getActivePortfolioUser();
    if (!user || !isAdminUser(user) || !db) throw new Error("admin-required");
    await db.collection("portfolio_admin_config").doc("email_relay").set({
      url: String(url || "").trim(),
      updatedAt: Date.now()
    });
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
          .sort((a, b) => {
            if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
            return Number(b.updatedAt || 0) - Number(a.updatedAt || 0);
          });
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

  const CHUNK_CHAR_LIMIT = 520 * 1024;
  const resolvedMediaCache = new Map();

  function normalizeMediaPayload({ imageData, audioData, fileData, fileName, images, audios, files, videos, audioFiles } = {}) {
    const imgList = Array.isArray(images) && images.length
      ? images.filter(Boolean)
      : (imageData ? [imageData] : []);
    const audList = Array.isArray(audios) && audios.length
      ? audios.filter(Boolean)
      : (audioData ? [audioData] : []);
    const vidList = Array.isArray(videos)
      ? videos.filter((v) => v && (v.data || v.mediaId))
      : [];
    const afList = Array.isArray(audioFiles)
      ? audioFiles.filter((a) => a && (a.data || a.mediaId))
      : [];
    const fileList = Array.isArray(files) && files.length
      ? files.filter((f) => f && (f.data || f.mediaId))
      : (fileData ? [{ data: fileData, name: fileName || "Attachment" }] : []);
    return { imgList, audList, vidList, afList, fileList };
  }

  function previewText(text, media = {}) {
    if (text) return text.slice(0, 160);
    const { imgList, audList, vidList, afList, fileList } = normalizeMediaPayload(media);
    if (vidList.length > 1) return `[${vidList.length} Videos]`;
    if (vidList.length === 1) return "[Video]";
    if (afList.length > 1) return `[${afList.length} Audio Files]`;
    if (afList.length === 1) return `[Audio: ${afList[0].name || "Audio"}]`;
    if (audList.length > 1) return `[${audList.length} Voice Messages]`;
    if (audList.length === 1) return "[Voice Message]";
    if (imgList.length > 1) return `[${imgList.length} Images]`;
    if (imgList.length === 1) return "[Image]";
    if (fileList.length > 1) return `[${fileList.length} Files]`;
    if (fileList.length === 1) return `[File: ${fileList[0].name}]`;
    return "";
  }

  async function storeItemForSync(docRef, item, kind, onStep) {
    const data = String(item?.data || "");
    if (!data || data.length <= 280 * 1024) {
      onStep?.(1, 1);
      return kind === "audio"
        ? { data }
        : { data, name: item?.name || kind, duration: Number(item?.duration || 0), mime: item?.mime || "" };
    }
    const mediaId = `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const totalChunks = Math.ceil(data.length / CHUNK_CHAR_LIMIT);
    const mediaCol = docRef.collection("media");
    for (let i = 0; i < totalChunks; i += 1) {
      const slice = data.slice(i * CHUNK_CHAR_LIMIT, (i + 1) * CHUNK_CHAR_LIMIT);
      await mediaCol.doc(`${mediaId}_${i}`).set({
        mediaId,
        index: i,
        data: slice,
        createdAt: Date.now()
      });
      onStep?.(i + 1, totalChunks);
    }
    return {
      chunked: true,
      mediaId,
      chunkCount: totalChunks,
      name: item?.name || kind,
      duration: Number(item?.duration || 0),
      mime: item?.mime || ""
    };
  }

  async function prepareSyncedMedia(docRef, rawMedia, onProgress) {
    const allJobs = [
      ...rawMedia.vidList.map((item) => ({ item })),
      ...rawMedia.afList.map((item) => ({ item })),
      ...rawMedia.fileList.map((item) => ({ item })),
      ...rawMedia.audList.map((item) => ({ item: { data: item } }))
    ];
    let totalSteps = 0;
    allJobs.forEach((j) => {
      const len = String(j.item?.data || "").length;
      totalSteps += len > 280 * 1024 ? Math.ceil(len / CHUNK_CHAR_LIMIT) : 1;
    });
    let doneSteps = 0;
    const bump = () => {
      doneSteps += 1;
      if (totalSteps > 0) onProgress?.(Math.min(99, Math.round((doneSteps / totalSteps) * 100)));
    };

    const syncedVideos = [];
    for (const v of rawMedia.vidList) {
      syncedVideos.push(await storeItemForSync(docRef, v, "video", bump));
    }
    const syncedAudioFiles = [];
    for (const af of rawMedia.afList) {
      syncedAudioFiles.push(await storeItemForSync(docRef, af, "audioFile", bump));
    }
    const syncedFiles = [];
    for (const f of rawMedia.fileList) {
      syncedFiles.push(await storeItemForSync(docRef, f, "file", bump));
    }
    const syncedAudios = [];
    for (const a of rawMedia.audList) {
      const stored = await storeItemForSync(docRef, { data: a }, "audio", bump);
      syncedAudios.push(stored.chunked ? stored : stored.data);
    }
    return {
      imgList: rawMedia.imgList,
      vidList: syncedVideos,
      afList: syncedAudioFiles,
      fileList: syncedFiles,
      audList: syncedAudios,
    };
  }

  async function loadChunkedMedia(ticketId, mediaId) {
    if (!ticketId || !mediaId) return "";
    const cacheKey = `${ticketId}:${mediaId}`;
    if (resolvedMediaCache.has(cacheKey)) return resolvedMediaCache.get(cacheKey);
    const ref = ticketsRef();
    if (!ref) return "";
    const snap = await ref.doc(ticketId).collection("media").where("mediaId", "==", mediaId).get();
    const parts = snap.docs
      .map((d) => d.data())
      .sort((a, b) => Number(a.index || 0) - Number(b.index || 0))
      .map((d) => d.data || "");
    const joined = parts.join("");
    if (joined) resolvedMediaCache.set(cacheKey, joined);
    return joined;
  }

  async function createTicket({ title, category, message, imageData, audioData, fileData, fileName, images, audios, files, videos, audioFiles, onProgress }) {
    const user = getActivePortfolioUser();
    if (!user) throw new Error("auth-required");
    if (currentBanInfo && !isAdminUser(user)) throw new Error("visitor-banned");
    const ref = ticketsRef();
    if (!ref) throw new Error("Firebase unavailable");

    const now = Date.now();
    const ticketNum = Math.floor(1000 + Math.random() * 9000);
    const docRef = ref.doc();
    const senderName = (user.displayName || user.email?.split("@")[0] || user.phoneNumber || "User").trim();
    const senderEmail = (user.email || user.phoneNumber || "").trim();
    const cleanText = String(message || "").trim();
    const rawMedia = normalizeMediaPayload({ imageData, audioData, fileData, fileName, images, audios, files, videos, audioFiles });
    if (!cleanText && !rawMedia.imgList.length && !rawMedia.audList.length && !rawMedia.fileList.length && !rawMedia.vidList.length && !rawMedia.afList.length) {
      throw new Error("Empty message");
    }

    const summary = previewText(cleanText, {
      images: rawMedia.imgList,
      audios: rawMedia.audList,
      videos: rawMedia.vidList,
      audioFiles: rawMedia.afList,
      files: rawMedia.fileList
    });
    const admin = isAdminUser(user);
    const senderPhoto = admin ? "images/HG.png" : String(arguments[0]?.senderPhoto || user.photoURL || "");

    const ticketData = {
      ticketNumber: ticketNum,
      title: String(title || "General Inquiry").trim().slice(0, 120),
      category: String(category || "General").trim().slice(0, 40),
      status: "opened",
      seenByAdmin: admin,
      seenByAdminAt: admin ? now : 0,
      ownerUid: user.uid,
      visitorName: senderName,
      visitorEmail: senderEmail,
      visitorPhone: String(user.phoneNumber || ""),
      visitorPhoto: senderPhoto,
      lastMessage: summary,
      lastSenderRole: admin ? "admin" : "visitor",
      createdAt: now,
      updatedAt: now
    };

    // Opened (1 check) -> upload media -> Delivered/Reviewing (2 white checks automatically)
    await docRef.set(ticketData);
    const synced = await prepareSyncedMedia(docRef, rawMedia, onProgress);

    const msgRef = docRef.collection("messages").doc();
    const deliveredAt = Date.now();
    const msgData = {
      senderRole: admin ? "admin" : "visitor",
      senderName: admin ? "Hamza Gamal" : senderName,
      senderPhoto,
      senderUid: user.uid,
      text: cleanText,
      images: synced.imgList,
      videos: synced.vidList,
      audioFiles: synced.afList,
      audios: synced.audList,
      files: synced.fileList,
      imageData: synced.imgList[0] || "",
      audioData: typeof synced.audList[0] === "string" ? synced.audList[0] : "",
      fileData: synced.fileList[0] && !synced.fileList[0].chunked ? synced.fileList[0].data : "",
      fileName: synced.fileList[0]?.name || "",
      delivered: true,
      createdAt: now
    };

    await msgRef.set(msgData);
    const autoNextStatus = admin ? "replied" : "reviewing";
    await docRef.update({ status: autoNextStatus, updatedAt: deliveredAt });
    return { id: docRef.id, ...ticketData, status: autoNextStatus };
  }

  async function sendMessage(ticketId, { text, imageData, audioData, fileData, fileName, images, audios, files, videos, audioFiles, onProgress }) {
    const user = getActivePortfolioUser();
    if (!user) throw new Error("auth-required");
    if (currentBanInfo && !isAdminUser(user)) throw new Error("visitor-banned");
    const ref = ticketsRef();
    if (!ref || !ticketId) throw new Error("Missing ticket");

    const admin = isAdminUser(user);
    const now = Date.now();
    const cleanText = String(text || "").trim();
    const rawMedia = normalizeMediaPayload({ imageData, audioData, fileData, fileName, images, audios, files, videos, audioFiles });
    if (!cleanText && !rawMedia.imgList.length && !rawMedia.audList.length && !rawMedia.fileList.length && !rawMedia.vidList.length && !rawMedia.afList.length) return;

    const senderRole = admin ? "admin" : "visitor";
    const senderName = admin
      ? "Hamza Gamal"
      : (user.displayName || user.email?.split("@")[0] || user.phoneNumber || "User");
    const senderPhoto = admin ? "images/HG.png" : String(arguments[1]?.senderPhoto || user.photoURL || "");
    const summary = previewText(cleanText, {
      images: rawMedia.imgList,
      audios: rawMedia.audList,
      videos: rawMedia.vidList,
      audioFiles: rawMedia.afList,
      files: rawMedia.fileList
    });

    const docRef = ref.doc(ticketId);
    const synced = await prepareSyncedMedia(docRef, rawMedia, onProgress);
    const msgRef = docRef.collection("messages").doc();
    const batch = db.batch();
    batch.set(msgRef, {
      senderRole,
      senderName,
      senderPhoto,
      senderUid: user.uid,
      text: cleanText,
      images: synced.imgList,
      videos: synced.vidList,
      audioFiles: synced.afList,
      audios: synced.audList,
      files: synced.fileList,
      imageData: synced.imgList[0] || "",
      audioData: typeof synced.audList[0] === "string" ? synced.audList[0] : "",
      fileData: synced.fileList[0] && !synced.fileList[0].chunked ? synced.fileList[0].data : "",
      fileName: synced.fileList[0]?.name || "",
      delivered: true,
      createdAt: now
    });
    const ticketPatch = {
      lastMessage: summary,
      lastSenderRole: senderRole,
      status: admin ? "replied" : "reviewing",
      updatedAt: now
    };
    if (admin) {
      ticketPatch.seenByAdmin = true;
      ticketPatch.seenByAdminAt = now;
    } else {
      ticketPatch.seenByAdmin = false;
    }
    batch.update(docRef, ticketPatch);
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

  async function editMessage(ticketId, messageId, newText) {
    const user = getActivePortfolioUser();
    if (!user) throw new Error("auth-required");
    if (currentBanInfo && !isAdminUser(user)) throw new Error("visitor-banned");
    const ref = ticketsRef();
    if (!ref || !ticketId || !messageId) throw new Error("Missing message");
    const clean = String(newText || "").trim();
    if (!clean) throw new Error("empty-message");
    const docRef = ref.doc(ticketId);
    await docRef.collection("messages").doc(messageId).update({
      text: clean,
      editedAt: Date.now()
    });
    await docRef.update({ lastMessage: clean.slice(0, 120), updatedAt: Date.now() }).catch(() => {});
  }

  async function deleteMessage(ticketId, messageId) {
    const user = getActivePortfolioUser();
    if (!user) throw new Error("auth-required");
    if (currentBanInfo && !isAdminUser(user)) throw new Error("visitor-banned");
    const ref = ticketsRef();
    if (!ref || !ticketId || !messageId) throw new Error("Missing message");
    await ref.doc(ticketId).collection("messages").doc(messageId).delete();
  }

  async function deleteTicket(ticketId) {
    const user = getActivePortfolioUser();
    if (!user || !isAdminUser(user)) throw new Error("admin-required");
    const ref = ticketsRef();
    if (!ref || !ticketId) return;
    const docRef = ref.doc(ticketId);
    const [msgs, mediaDocs] = await Promise.all([
      docRef.collection("messages").get(),
      docRef.collection("media").get()
    ]);
    const allRefs = [...msgs.docs.map((d) => d.ref), ...mediaDocs.docs.map((d) => d.ref)];
    for (let i = 0; i < allRefs.length; i += 400) {
      const batch = db.batch();
      allRefs.slice(i, i + 400).forEach((r) => batch.delete(r));
      await batch.commit();
    }
    await docRef.delete();
  }

  if (auth) {
    auth.onAuthStateChanged((user) => {
      rawFirebaseUser = user || null;
      if (rawFirebaseUser && localStorage.getItem(ACCEPTED_KEY) === rawFirebaseUser.uid) {
        writeSsoProfile(rawFirebaseUser);
      }
      emitAuthEvent();
    });
  }

  window.PortfolioSupportChat = {
    getUser: getActivePortfolioUser,
    getPendingSsoUser,
    isAdmin: () => isAdminUser(getActivePortfolioUser()),
    acceptSsoUser() {
      const sso = getPendingSsoUser();
      if (rawFirebaseUser) {
        localStorage.setItem(ACCEPTED_KEY, rawFirebaseUser.uid);
        localStorage.removeItem(DECLINED_KEY);
        writeSsoProfile(rawFirebaseUser);
        emitAuthEvent();
        return rawFirebaseUser;
      }
      if (sso?.email && auth) this.signInWithGoogle(sso.email).catch(() => {});
      return null;
    },
    declineSsoUser() {
      const sso = getPendingSsoUser() || rawFirebaseUser;
      if (sso?.uid) localStorage.setItem(DECLINED_KEY, sso.uid);
      localStorage.removeItem(ACCEPTED_KEY);
      emitAuthEvent();
    },
    watchTickets,
    stopTicketsWatch,
    watchMessages,
    stopMessagesWatch,
    watchPrefs,
    stopPrefsWatch,
    watchBanStatus,
    stopBanWatch,
    isBanned: () => Boolean(currentBanInfo),
    setUserBanned,
    setTicketPinned,
    renameTicket,
    markTicketSeen,
    getAdminEmailRelayUrl,
    saveAdminEmailRelayUrl,
    savePrefs,
    createTicket,
    sendMessage,
    editMessage,
    deleteMessage,
    loadChunkedMedia,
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
    async signInWithGoogle(loginHint = "") {
      if (!auth) throw new Error("Firebase not loaded");
      const provider = new firebase.auth.GoogleAuthProvider();
      const params = { prompt: "select_account" };
      if (loginHint) params.login_hint = String(loginHint).trim();
      provider.setCustomParameters(params);
      try {
        const res = await auth.signInWithPopup(provider);
        if (res?.user) {
          localStorage.setItem(ACCEPTED_KEY, res.user.uid);
          localStorage.removeItem(DECLINED_KEY);
          writeSsoProfile(res.user);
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
      stopBanWatch();
      emitAuthEvent();
    }
  };
})();
