import { auth, googleProvider } from "./firebase.js";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

const authBox = document.getElementById("authBox");
const profileBox = document.getElementById("profileBox");
const userInfo = document.getElementById("userInfo");
const authStatus = document.getElementById("authStatus");

const emailInput = document.getElementById("custEmail");
const passInput = document.getElementById("custPass");

document.getElementById("emailLoginBtn").addEventListener("click", async () => {
  try {
    authStatus.textContent = "Logging in...";
    await signInWithEmailAndPassword(auth, emailInput.value.trim(), passInput.value);
  } catch (err) {
    authStatus.textContent = "Login error: " + err.message;
  }
});

document.getElementById("emailSignupBtn").addEventListener("click", async () => {
  try {
    authStatus.textContent = "Creating account...";
    await createUserWithEmailAndPassword(auth, emailInput.value.trim(), passInput.value);
  } catch (err) {
    authStatus.textContent = "Signup error: " + err.message;
  }
});

document.getElementById("googleLoginBtn").addEventListener("click", async () => {
  try {
    authStatus.textContent = "Signing in with Google...";
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    authStatus.textContent = "Google sign-in error: " + err.message;
  }
});

document.getElementById("custLogoutBtn").addEventListener("click", async () => {
  await signOut(auth);
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    authBox.style.display = "none";
    profileBox.style.display = "block";
    userInfo.textContent = `Welcome, ${user.displayName || user.email}!`;
    authStatus.textContent = "";
  } else {
    authBox.style.display = "block";
    profileBox.style.display = "none";
  }
});
