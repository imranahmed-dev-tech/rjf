রূপসা জনকল্যাণ ফাউন্ডেশন — ওয়েবসাইট
ফোল্ডার গঠন
rupsha-foundation/
├── index.html            মূল ওয়েবসাইট
├── css/style.css
├── js/
│   ├── firebase-config.js   Firebase config (আপনার তথ্য বসাতে হবে)
│   ├── main.js               UI ইন্টারঅ্যাকশন (nav, কাউন্টার)
│   └── donate.js             ডোনেশন/কন্টাক্ট ফর্ম লজিক
├── admin/
│   ├── index.html         অ্যাডমিন প্যানেল
│   ├── admin.css
│   └── admin.js
└── firestore.rules        Firestore সিকিউরিটি রুলস
ধাপে ধাপে সেটআপ
১. Firebase প্রজেক্ট তৈরি
https://console.firebase.google.com এ যান → Add project
প্রজেক্টের নাম দিন (যেমন rupsha-foundation)
২. Web App যোগ করুন
প্রজেক্ট ওভারভিউ → </> (Web) আইকনে ক্লিক করুন
অ্যাপ রেজিস্টার করুন, এবং যে firebaseConfig অবজেক্ট পাবেন সেটি js/firebase-config.js ফাইলে বসিয়ে দিন (৬টি মান: apiKey, authDomain, ইত্যাদি)
৩. Firestore চালু করুন
Build → Firestore Database → Create database → production mode
Rules ট্যাবে গিয়ে firestore.rules ফাইলের কন্টেন্ট পেস্ট করে Publish করুন
৪. Authentication চালু করুন (অ্যাডমিনের জন্য)
Build → Authentication → Sign-in method → Email/Password চালু করুন
Users ট্যাব থেকে নিজের জন্য একটি অ্যাডমিন ইউজার তৈরি করুন (ইমেইল + পাসওয়ার্ড) — এই ইমেইল/পাসওয়ার্ড দিয়েই /admin এ লগইন করবেন
৫. লোকালি টেস্ট করুন
fetch/module import ব্যবহার হয়েছে বলে সরাসরি ফাইল ওপেন করলে কাজ নাও করতে পারে। একটি লোকাল সার্ভার চালান, যেমন:
npx serve .
তারপর ব্রাউজারে http://localhost:3000 (বা যেই পোর্ট দেখায়) ওপেন করুন। অ্যাডমিন প্যানেল: http://localhost:3000/admin/
৬. ডিপ্লয় করুন (Netlify / Vercel)
পুরো rupsha-foundation ফোল্ডারটি একটি GitHub রিপোতে পুশ করুন
Netlify/Vercel এ "Import from GitHub" করে ডিপ্লয় করুন — কোনো বিল্ড কমান্ড লাগবে না (Build command: খালি রাখুন, Publish directory: .)
ডেটা মডেল (Firestore Collections)
donations
{ amount, donorName, donorPhone, donorEmail, message, anonymous,
  status: "pending" | "paid", createdAt }
messages
{ name, email, message, read, createdAt }
campaigns/winter-2026
{ target: 500000, raised: 0 }
— হোমপেজের "water meter" এই ডকুমেন্ট থেকে লাইভ ডেটা দেখায়। অ্যাডমিন কোনো অনুদান "পরিশোধিত" হিসেবে চিহ্নিত করলে raised স্বয়ংক্রিয়ভাবে বাড়ে।
গুরুত্বপূর্ণ নোট: পেমেন্ট গেটওয়ে
এই ফর্মটি বর্তমানে শুধু দাতার তথ্য Firestore-এ সংরক্ষণ করে (status: "pending")। প্রকৃত টাকা লেনদেনের জন্য bKash/Nagad/SSLCommerz-এর মতো একটি পেমেন্ট গেটওয়ে যুক্ত করতে হবে, এবং পেমেন্ট সফল হলে (সার্ভার/Cloud Function থেকে) status "paid" করা উচিত — যাতে অপরিশোধিত অনুদান goal meter-এ যোগ না হয়।
কাস্টমাইজেশন
রং/ফন্ট পরিবর্তন করতে css/style.css এর শুরুতে :root { } ব্লকের ভেরিয়েবল বদলান
ছবিগুলো এখন Unsplash placeholder — নিজের ছবি দিয়ে index.html-এ src বদলে দিন
ফোন/ইমেইল/ঠিকানা index.html-এর Contact সেকশনে বদলান