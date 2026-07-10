// ============================================
// Firebase configuration
// ============================================
// 1. Go to https://console.firebase.google.com → create a project
// 2. Project settings → General → "Your apps" → Add a Web app
// 3. Copy the config object it gives you and paste it below
// 4. Enable Firestore (Build → Firestore Database → Create database)
// 5. Enable Authentication → Sign-in method → Email/Password (for the admin panel)
// ============================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBrtEkFQnNBhObYWOkmjQZdmBaU1VOuWe8",
  authDomain: "examiner-website.firebaseapp.com",
  projectId: "examiner-website",
  storageBucket: "examiner-website.firebasestorage.app",
  messagingSenderId: "1044485570165",
  appId: "1:1044485570165:web:b2e3ac83989536e4d8823c",
  measurementId: "G-6NWJGYYD4N"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
