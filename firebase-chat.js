(() => {
  "use strict";

  const SCOPE = "portfolio";
  const FOUNDER_EMAIL = "thehamzagamal@gmail.com";
  const ACCEPTED_KEY = "hg_portfolio_auth_accepted_uid";
  const DECLINED_KEY = "hg_portfolio_auth_declined_uid";
  const api = () => window.CodevApi;

  let ticketsCb = null;
  let messagesCb = null;
  let activeTicketId = null;
  let prefsCb = null;
  let banCb = null;
  let currentBanned = false;
  let lastPhoneNumber = "";

  const isAdminUser = u => Boolean(u && (u.isFounder || u.isAdmin || String(u.email || "").trim().toLowerCase() === FOUNDER_EMAIL));

  function hydrateMessageShape(m) {
    const atts = Array.isArray(m.attachments) ? m.attachments : [];
    const resolve = u => (u ? api().resolveMediaUrl(u) : "");
    const images = [];
    const videos = [];
    const audioFiles = [];
    const audios = [];
    const files = [];
    atts.forEach(a => {
      const url = resolve(a.url || (a.mediaId ? `/api/media/${a.mediaId}` : ""));
      const k = a.kind || "";
      if (k === "image" || String(a.type || "").startsWith("image/")) images.push(url);
      else if (k === "video" || String(a.type || "").startsWith("video/")) videos.push({ name: a.name || "video.mp4", data: url, mediaId: a.mediaId });
      else if (k === "voice") audios.push(url);
      else if (k === "audioFile" || String(a.type || "").startsWith("audio/")) audioFiles.push({ name: a.name || "audio", data: url, mediaId: a.mediaId });
      else files.push({ name: a.name || "file", data: url, mediaId: a.mediaId });
    });
    return { ...m, images, videos, audioFiles, audios, files };
  }

  function getPendingSsoUser() {
    const raw = api()?.getUser?.();
    if (!raw) return null;
    const accepted = localStorage.getItem(ACCEPTED_KEY);
    const declined = localStorage.getItem(DECLINED_KEY);
    if (accepted === raw.uid || declined === raw.uid) return null;
    return raw;
  }

  function getActivePortfolioUser() {
    const raw = api()?.getUser?.();
    if (!raw) return null;
    return localStorage.getItem(ACCEPTED_KEY) === raw.uid ? raw : null;
  }

  function emitAuthEvent() {
    window.dispatchEvent(new CustomEvent("hg:chat-auth", {
      detail: {
        user: getActivePortfolioUser(),
        pendingSsoUser: getPendingSsoUser(),
        isAdmin: isAdminUser(getActivePortfolioUser())
      }
    }));
  }

  async function fetchTickets() {
    if (!ticketsCb) return;
    const u = getActivePortfolioUser();
    if (!u) { ticketsCb([]); return; }
    try {
      const data = await api().request(`/api/support/${SCOPE}/tickets`);
      ticketsCb(data.tickets || []);
    } catch {
      ticketsCb([]);
    }
  }

  async function fetchMessages() {
    if (!messagesCb || !activeTicketId) return;
    const u = getActivePortfolioUser();
    if (!u) { messagesCb([]); return; }
    try {
      const data = await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(activeTicketId)}/messages`);
      messagesCb((data.messages || []).map(hydrateMessageShape));
    } catch {
      messagesCb([]);
    }
  }

  async function fetchPrefs() {
    if (!prefsCb) return;
    const u = getActivePortfolioUser();
    if (!u) { prefsCb(null); return; }
    try {
      const data = await api().request(`/api/prefs/${SCOPE}`);
      prefsCb(data.prefs || {});
    } catch {
      prefsCb(null);
    }
  }

  async function fetchBan() {
    if (!banCb) return;
    const u = getActivePortfolioUser();
    if (!u || isAdminUser(u)) {
      currentBanned = false;
      banCb(false);
      return;
    }
    try {
      const data = await api().request(`/api/support/${SCOPE}/ban?uid=${encodeURIComponent(u.uid)}`);
      currentBanned = Boolean(data.banned);
      banCb(currentBanned);
    } catch {
      currentBanned = false;
      banCb(false);
    }
  }

  if (api()) {
    api().onAuthChange(() => {
      emitAuthEvent();
      fetchTickets();
      fetchMessages();
      fetchPrefs();
      fetchBan();
    });
    api().onEvent("support_updated", data => {
      if (data?.scope && data.scope !== SCOPE) return;
      fetchTickets();
      if (!data?.ticketId || data.ticketId === activeTicketId) fetchMessages();
    });
    api().onEvent("prefs_updated", data => {
      if (data?.scope === SCOPE && prefsCb) prefsCb(data.prefs || {});
    });
    api().onEvent("support_ban_updated", data => {
      if (data?.scope && data.scope !== SCOPE) return;
      fetchBan();
    });
  }

  window.PortfolioSupportChat = {
    getUser: getActivePortfolioUser,
    getPendingSsoUser,
    getSavedAccounts: () => api()?.getSavedAccounts?.() || [],
    isAdmin: () => isAdminUser(getActivePortfolioUser()),
    acceptSsoUser() {
      const raw = api()?.getUser?.();
      if (!raw) return;
      localStorage.setItem(ACCEPTED_KEY, raw.uid);
      localStorage.removeItem(DECLINED_KEY);
      emitAuthEvent();
      fetchTickets();
      fetchMessages();
      fetchPrefs();
      fetchBan();
    },
    declineSsoUser() {
      const raw = api()?.getUser?.();
      if (raw) localStorage.setItem(DECLINED_KEY, raw.uid);
      localStorage.removeItem(ACCEPTED_KEY);
      emitAuthEvent();
    },
    watchTickets(cb) { ticketsCb = cb; fetchTickets(); },
    stopTicketsWatch() { ticketsCb = null; },
    watchMessages(ticketId, cb) { activeTicketId = ticketId; messagesCb = cb; fetchMessages(); },
    stopMessagesWatch() { activeTicketId = null; messagesCb = null; },
    watchPrefs(cb) { prefsCb = cb; fetchPrefs(); },
    stopPrefsWatch() { prefsCb = null; },
    async savePrefs(patch) {
      if (!getActivePortfolioUser()) return;
      await api().request(`/api/prefs/${SCOPE}`, { method: "PUT", body: JSON.stringify(patch || {}) });
    },
    watchBanStatus(cb) { banCb = cb; fetchBan(); },
    stopBanWatch() { banCb = null; currentBanned = false; },
    isBanned: () => currentBanned,
    async setUserBanned(userId, banInfoOrBool, maybeBanned) {
      if (!isAdminUser(getActivePortfolioUser())) throw new Error("admin-required");
      const banned = typeof banInfoOrBool === "boolean" ? banInfoOrBool : Boolean(maybeBanned);
      const email = typeof banInfoOrBool === "object" && banInfoOrBool ? (banInfoOrBool.email || "") : "";
      await api().request(`/api/support/${SCOPE}/ban`, {
        method: "POST",
        body: JSON.stringify({ uid: userId, email, banned })
      });
      await fetchTickets();
    },
    async setTicketPinned(ticketId, pinned) {
      if (!isAdminUser(getActivePortfolioUser())) throw new Error("admin-required");
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}`, {
        method: "PATCH",
        body: JSON.stringify({ pinned: Boolean(pinned) })
      });
      await fetchTickets();
    },
    async renameTicket(ticketId, customTitle) {
      if (!isAdminUser(getActivePortfolioUser())) throw new Error("admin-required");
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}`, {
        method: "PATCH",
        body: JSON.stringify({ customTitle: String(customTitle || "").trim().slice(0, 120) })
      });
      await fetchTickets();
    },
    async markTicketSeen(ticketId) {
      if (!isAdminUser(getActivePortfolioUser())) return;
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}`, {
        method: "PATCH",
        body: JSON.stringify({ seenByAdmin: true, unreadByAdmin: false })
      }).catch(() => {});
    },
    async getAdminEmailRelayUrl() {
      if (!isAdminUser(getActivePortfolioUser())) return "";
      const data = await api().request(`/api/support/${SCOPE}/admin-config`);
      return data.adminEmailRelayUrl || "";
    },
    async saveAdminEmailRelayUrl(url) {
      if (!isAdminUser(getActivePortfolioUser())) throw new Error("admin-required");
      await api().request(`/api/support/${SCOPE}/admin-config`, {
        method: "PUT",
        body: JSON.stringify({ adminEmailRelayUrl: String(url || "").trim() })
      });
    },
    async createTicket(payload) {
      const u = getActivePortfolioUser();
      if (!u) throw new Error("auth-required");
      if (currentBanned && !isAdminUser(u)) throw new Error("user-banned");
      payload?.onProgress?.(35);
      const res = await api().request(`/api/support/${SCOPE}/tickets`, {
        method: "POST",
        body: JSON.stringify(payload || {})
      });
      payload?.onProgress?.(100);
      await fetchTickets();
      return { ...(res.ticket || {}), id: res.id };
    },
    async sendMessage(ticketId, payload) {
      const u = getActivePortfolioUser();
      if (!u) throw new Error("auth-required");
      if (currentBanned && !isAdminUser(u)) throw new Error("user-banned");
      payload?.onProgress?.(35);
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}/messages`, {
        method: "POST",
        body: JSON.stringify(payload || {})
      });
      payload?.onProgress?.(100);
      await fetchMessages();
      await fetchTickets();
    },
    async editMessage(ticketId, messageId, nextText) {
      const u = getActivePortfolioUser();
      if (!u) throw new Error("auth-required");
      if (currentBanned && !isAdminUser(u)) throw new Error("user-banned");
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}/messages/${encodeURIComponent(messageId)}`, {
        method: "PATCH",
        body: JSON.stringify({ text: nextText })
      });
      await fetchMessages();
      await fetchTickets();
    },
    async deleteMessage(ticketId, messageId) {
      const u = getActivePortfolioUser();
      if (!u) throw new Error("auth-required");
      if (currentBanned && !isAdminUser(u)) throw new Error("user-banned");
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}/messages/${encodeURIComponent(messageId)}`, {
        method: "DELETE"
      });
      await fetchMessages();
      await fetchTickets();
    },
    async loadChunkedMedia(arg1, arg2) {
      if (typeof arg1 === "object" && arg1) {
        if (arg1.dataUrl || arg1.data) return arg1.dataUrl || arg1.data;
        if (arg1.url) return api().resolveMediaUrl(arg1.url);
        if (arg1.mediaId) return api().resolveMediaUrl(`/api/media/${arg1.mediaId}`);
      }
      if (arg2) return api().resolveMediaUrl(`/api/media/${arg2}`);
      return null;
    },
    async updateTicketStatus(ticketId, status) {
      if (!isAdminUser(getActivePortfolioUser())) throw new Error("admin-required");
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      await fetchTickets();
    },
    async deleteTicket(ticketId) {
      if (!isAdminUser(getActivePortfolioUser())) throw new Error("admin-required");
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}`, { method: "DELETE" });
      await fetchTickets();
    },
    async updateDisplayName(nextName) {
      return await api().updateProfile({ displayName: String(nextName || "").trim() });
    },
    async updateProfilePhoto(photoData) {
      return await api().updateProfile({ photoURL: String(photoData || "") });
    },
    async switchAccount(uid) {
      const user = await api().switchAccount(uid);
      if (user) {
        localStorage.setItem(ACCEPTED_KEY, user.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuthEvent();
        fetchTickets();
        fetchMessages();
        fetchPrefs();
        fetchBan();
      }
      return user;
    },
    async signInWithGoogle(loginHint = "") {
      const user = await api().signInGooglePopup(loginHint);
      if (user) {
        localStorage.setItem(ACCEPTED_KEY, user.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuthEvent();
      }
      return user;
    },
    async signInWithEmail(email, password) {
      const user = await api().loginEmail(email, password);
      if (user) {
        localStorage.setItem(ACCEPTED_KEY, user.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuthEvent();
      }
      return user;
    },
    async createEmailAccount(email, password, displayName) {
      const user = await api().registerEmail(email, password, displayName);
      if (user) {
        localStorage.setItem(ACCEPTED_KEY, user.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuthEvent();
      }
      return user;
    },
    async requestPhoneVerification(phoneNumber) {
      lastPhoneNumber = String(phoneNumber || "").trim();
      return await api().requestPhoneOtp(lastPhoneNumber, false);
    },
    async verifyPhoneCode(code, phoneNumber) {
      const user = await api().verifyPhoneOtp(phoneNumber || lastPhoneNumber, code);
      lastPhoneNumber = "";
      if (user) {
        localStorage.setItem(ACCEPTED_KEY, user.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuthEvent();
      }
      return user;
    },
    async signOutPortfolio() {
      const cur = api()?.getUser?.();
      localStorage.removeItem(ACCEPTED_KEY);
      if (cur) localStorage.setItem(DECLINED_KEY, cur.uid);
      await api().signOut();
      ticketsCb?.([]);
      messagesCb?.([]);
      prefsCb?.(null);
      banCb?.(false);
      emitAuthEvent();
    }
  };
})();
