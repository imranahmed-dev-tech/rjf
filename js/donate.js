<!-- js/donate.js/index.html -->

import { db } from "./firebase-config.js";
import {
  collection,
  addDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  increment
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ---------- Donation goal (water meter) ----------
// Reads/writes a single doc: campaigns/winter-2026 { raised, target }
const CAMPAIGN_ID = "winter-2026";
const campaignRef = doc(db, "campaigns", CAMPAIGN_ID);

function formatBDT(n) {
  return "৳ " + Number(n || 0).toLocaleString("bn-BD");
}

function listenToCampaign() {
  onSnapshot(campaignRef, (snap) => {
    const data = snap.exists() ? snap.data() : { raised: 0, target: 500000 };
    const raised = data.raised || 0;
    const target = data.target || 500000;
    const pct = Math.min(100, Math.round((raised / target) * 100));

    const fill = document.getElementById("waterFill");
    const percentLabel = document.getElementById("waterPercent");
    const raisedLabel = document.getElementById("raisedAmount");
    const targetLabel = document.getElementById("targetAmount");

    if (fill) fill.style.height = pct + "%";
    if (percentLabel) percentLabel.textContent = pct + "%";
    if (raisedLabel) raisedLabel.textContent = formatBDT(raised);
    if (targetLabel) targetLabel.textContent = formatBDT(target);
  }, (err) => {
    console.warn("Campaign listener not available yet (check Firebase config):", err.message);
  });
}
listenToCampaign();

// ---------- Donation form ----------
const donateForm = document.getElementById("donateForm");
const formNote = document.getElementById("formNote");
const submitBtn = document.getElementById("donateSubmit");

// Amount chip selection
document.querySelectorAll(".amount-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".amount-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    document.getElementById("amount").value = chip.dataset.amount;
  });
});

if (donateForm) {
  donateForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    formNote.textContent = "";
    formNote.className = "form-note";

    const amount = Number(document.getElementById("amount").value);
    const donorName = document.getElementById("donorName").value.trim();
    const donorPhone = document.getElementById("donorPhone").value.trim();
    const donorEmail = document.getElementById("donorEmail").value.trim();
    const message = document.getElementById("message").value.trim();
    const anonymous = document.getElementById("anonymous").checked;

    if (!amount || amount < 10) {
      formNote.textContent = "সঠিক পরিমাণ লিখুন (ন্যূনতম ৳১০)।";
      formNote.classList.add("error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "প্রসেস হচ্ছে...";

    try {
      // NOTE: this saves a donation record with status "pending".
      // Actual payment collection (bKash/Nagad/Card) should happen through
      // your payment gateway; on payment-gateway success callback, mark this
      // record's status "paid" (ideally from a secure backend/Cloud Function)
      // before incrementing the campaign total, to avoid unpaid amounts
      // inflating the goal meter.
      await addDoc(collection(db, "donations"), {
        amount,
        donorName: anonymous ? "অজ্ঞাতনামা" : donorName,
        donorPhone,
        donorEmail: donorEmail || null,
        message: message || null,
        anonymous,
        status: "pending",
        createdAt: serverTimestamp()
      });

      formNote.textContent = "ধন্যবাদ! আপনার অনুদান গ্রহণ করা হয়েছে। শীঘ্রই আমরা যোগাযোগ করব।";
      formNote.classList.add("success");
      donateForm.reset();
      document.querySelectorAll(".amount-chip").forEach((c) => c.classList.remove("active"));
    } catch (err) {
      console.error(err);
      formNote.textContent = "দুঃখিত, কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।";
      formNote.classList.add("error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-hand-holding-heart"></i> দান নিশ্চিত করুন';
    }
  });
}

// ---------- Contact form ----------
const contactForm = document.getElementById("contactForm");
const contactNote = document.getElementById("contactNote");

if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    contactNote.textContent = "";
    contactNote.className = "form-note";

    const name = document.getElementById("cName").value.trim();
    const email = document.getElementById("cEmail").value.trim();
    const msg = document.getElementById("cMsg").value.trim();

    try {
      await addDoc(collection(db, "messages"), {
        name, email, message: msg, read: false, createdAt: serverTimestamp()
      });
      contactNote.textContent = "বার্তা পাঠানো হয়েছে। ধন্যবাদ!";
      contactNote.classList.add("success");
      contactForm.reset();
    } catch (err) {
      console.error(err);
      contactNote.textContent = "বার্তা পাঠানো যায়নি, আবার চেষ্টা করুন।";
      contactNote.classList.add("error");
    }
  });
}
