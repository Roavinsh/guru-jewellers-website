import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAzOa4WXFZmElClxsO7-UWhUtlRpXFBi3U",
  authDomain: "guru-jewellers-pro.firebaseapp.com",
  projectId: "guru-jewellers-pro",
  storageBucket: "guru-jewellers-pro.firebasestorage.app",
  messagingSenderId: "937713394244",
  appId: "1:937713394244:web:24df626a6b0f10cdab9211",
  measurementId: "G-Y7DJPJ7Q2S"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
