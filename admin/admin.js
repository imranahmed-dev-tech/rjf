import { auth, db } from "../js/firebase-config.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  setDoc,
  getDoc,
  increment
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const loginScreen = document.getElementById("loginScreen");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const loginNote = document.getElementById("loginNote");

// ---------- Auth ----------
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginNote.textContent = "";
  loginNote.className = "form-note";
  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPass").value;

  try {
    await signInWithEmailAndPassword(auth, email, pass);
  } catch (err) {
    loginNote.textContent = "লগইন ব্যর্থ হয়েছে। ইমেইল/পাসওয়ার্ড যাচাই করুন।";
    loginNote.classList.add("error");
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, (user) => {
  if (user) {
    loginScreen.hidden = true;
    dashboard.hidden = false;
    initDashboard();
  } else {
    loginScreen.hidden = false;
    dashboard.hidden = true;
  }
});

// ---------- Tabs ----------
document.querySelectorAll(".side-link").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".side-link").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  });
});

let dashboardInitialized = false;

function formatBDT(n) {
  return "৳ " + Number(n || 0).toLocaleString("bn-BD");
}

function initDashboard() {
  if (dashboardInitialized) return;
  dashboardInitialized = true;

  // ---------- Donations ----------
  const donationsBody = document.getElementById("donationsBody");
  const donationsQuery = query(collection(db, "donations"), orderBy("createdAt", "desc"));

  onSnapshot(donationsQuery, (snap) => {
    if (snap.empty) {
      donationsBody.innerHTML = '<tr><td colspan="6" class="empty-row">এখনো কোনো অনুদান নেই।</td></tr>';
      updateOverview([]);
      return;
    }

    const rows = [];
    const all = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      all.push({ id: docSnap.id, ...d });
      const dateStr = d.createdAt?.toDate ? d.createdAt.toDate().toLocaleDateString("bn-BD") : "—";
      rows.push(`
        <tr>
          <td>${dateStr}</td>
          <td>${escapeHtml(d.donorName || "—")}</td>
          <td>${escapeHtml(d.donorPhone || "—")}</td>
          <td>${formatBDT(d.amount)}</td>
          <td><span class="status-pill ${d.status}">${d.status === "paid" ? "পরিশোধিত" : "অপেক্ষমান"}</span></td>
          <td>${d.status === "paid"
            ? "—"
            : `<button class="mark-paid-btn" data-id="${docSnap.id}" data-amount="${d.amount}">পরিশোধিত হিসেবে চিহ্নিত করুন</button>`}
          </td>
        </tr>
      `);
    });
    donationsBody.innerHTML = rows.join("");
    updateOverview(all);

    donationsBody.querySelectorAll(".mark-paid-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        btn.textContent = "প্রসেস হচ্ছে...";
        try {
          await markDonationPaid(btn.dataset.id, Number(btn.dataset.amount));
        } catch (err) {
          console.error(err);
          btn.disabled = false;
          btn.textContent = "পরিশোধিত হিসেবে চিহ্নিত করুন";
        }
      });
    });
  });

  // ---------- Campaign ----------
  const campaignForm = document.getElementById("campaignForm");
  const campaignRef = doc(db, "campaigns", "winter-2026");

  getDoc(campaignRef).then((snap) => {
    if (snap.exists()) {
      document.getElementById("campaignTarget").value = snap.data().target || 500000;
      document.getElementById("campaignRaised").value = snap.data().raised || 0;
    } else {
      document.getElementById("campaignTarget").value = 500000;
      document.getElementById("campaignRaised").value = 0;
    }
  });

  campaignForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const note = document.getElementById("campaignNote");
    const target = Number(document.getElementById("campaignTarget").value);
    const raised = Number(document.getElementById("campaignRaised").value);
    try {
      await setDoc(campaignRef, { target, raised }, { merge: true });
      note.textContent = "সংরক্ষণ করা হয়েছে।";
      note.className = "form-note success";
    } catch (err) {
      note.textContent = "সংরক্ষণ ব্যর্থ হয়েছে।";
      note.className = "form-note error";
    }
  });

  // ---------- Messages ----------
  const messagesList = document.getElementById("messagesList");
  const messagesQuery = query(collection(db, "messages"), orderBy("createdAt", "desc"));

  onSnapshot(messagesQuery, (snap) => {
    if (snap.empty) {
      messagesList.innerHTML = '<p class="empty-row">কোনো বার্তা নেই।</p>';
      document.getElementById("statMessages").textContent = "0";
      return;
    }
    const cards = [];
    let unread = 0;
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (!d.read) unread++;
      const dateStr = d.createdAt?.toDate ? d.createdAt.toDate().toLocaleDateString("bn-BD") : "—";
      cards.push(`
        <div class="message-card">
          <div class="m-head"><span>${dateStr}</span><span>${escapeHtml(d.email || "")}</span></div>
          <strong>${escapeHtml(d.name || "—")}</strong>
          <p>${escapeHtml(d.message || "")}</p>
        </div>
      `);
    });
    messagesList.innerHTML = cards.join("");
    document.getElementById("statMessages").textContent = unread.toLocaleString("bn-BD");
  });
}

async function markDonationPaid(id, amount) {
  const donationRef = doc(db, "donations", id);
  await updateDoc(donationRef, { status: "paid" });

  const campaignRef = doc(db, "campaigns", "winter-2026");
  await setDoc(campaignRef, { raised: increment(amount) }, { merge: true });
}

function updateOverview(donations) {
  const paid = donations.filter((d) => d.status === "paid");
  const pending = donations.filter((d) => d.status !== "paid");
  const totalRaised = paid.reduce((sum, d) => sum + Number(d.amount || 0), 0);

  document.getElementById("statTotalRaised").textContent = formatBDT(totalRaised);
  document.getElementById("statPending").textContent = pending.length.toLocaleString("bn-BD");
  document.getElementById("statDonors").textContent = donations.length.toLocaleString("bn-BD");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
