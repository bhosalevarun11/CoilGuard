// ============================================================
// FIREBASE & EMAILJS CONFIGURATION
// ============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDCZwOxhYXoBITkIyZR1OsCo--SIIMqb94",
  authDomain: "coilguard-28e9b.firebaseapp.com",
  projectId: "coilguard-28e9b",
  storageBucket: "coilguard-28e9b.firebasestorage.app",
  messagingSenderId: "1011715221943",
  appId: "1:1011715221943:web:c2c0bd0d8b122539212032",
  measurementId: "G-LMQWQ537XV"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const EMAILJS_CONFIG = {
  publicKey: "Ew8AZ92XeC2ecIsuE",
  serviceId: "service_5oax8tl",
  templateId: "template_xpbbgsf"
};
