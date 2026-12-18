import { db } from "./firebase.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const form = document.getElementById("enquiryForm");
const statusMsg = document.getElementById("enquiryStatus");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type='submit']");
    btn.disabled = true;
    btn.textContent = "Sending...";

    try {
      await addDoc(collection(db, "enquiries"), {
        name: document.getElementById("custName").value.trim(),
        phone: document.getElementById("custPhone").value.trim(),
        message: document.getElementById("custMessage").value.trim(),
        createdAt: serverTimestamp()
      });

      statusMsg.style.color = "#16834a";
      statusMsg.textContent = "Dhanyavaad! Aapki enquiry submit ho gayi hai.";
      form.reset();
    } catch (err) {
      console.error("Firestore error:", err);
      statusMsg.style.color = "#b3261e";
      statusMsg.textContent = "Error aaya hai. Console check karein.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Send Enquiry";
    }
  });
}
