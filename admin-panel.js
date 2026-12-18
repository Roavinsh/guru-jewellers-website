import { auth, googleProvider, db } from "./firebase.js";
import { signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  doc, getDoc, setDoc, updateDoc, collection, addDoc, getDocs, deleteDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const adminEmails = [
  "rravinshh.m@gmail.com",
  "gurujeweller@gmail.com"
].map(e => e.toLowerCase());

const status = document.getElementById("status");
const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const loginBtn = document.getElementById("loginBtn");
const saveBtn = document.getElementById("saveBtn");
const logoutBtn = document.getElementById("logoutBtn");
const addProductBtn = document.getElementById("addProductBtn");
const productList = document.getElementById("productList");
const enquiryList = document.getElementById("enquiryList");

let editingProductId = null;

loginBtn.addEventListener("click", async () => {
  try {
    status.textContent = "Signing in...";
    await signInWithPopup(auth, googleProvider);
  } catch (error) {
    status.textContent = "Login failed: " + error.message;
  }
});

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
});

onAuthStateChanged(auth, async (user) => {
  loginSection.style.display = "none";
  dashboard.style.display = "none";

  if (!user) {
    loginSection.style.display = "block";
    status.textContent = "Please sign in with your authorized account.";
    return;
  }

  const email = (user.email || "").toLowerCase();
  if (!adminEmails.includes(email) || !user.emailVerified) {
    status.textContent = "Access denied for " + user.email;
    await signOut(auth);
    return;
  }

  try {
    const rateDoc = await getDoc(doc(db, "rates", "current"));
    if (rateDoc.exists()) {
      const rates = rateDoc.data();
      document.getElementById("gold24k").value = rates.gold24k ?? 0;
      document.getElementById("gold22k").value = rates.gold22k ?? 0;
      document.getElementById("silver").value = rates.silver ?? 0;
    }
    dashboard.style.display = "block";
    status.textContent = "Logged in as " + user.email;
    await Promise.all([loadProducts(), loadEnquiries()]);
  } catch (error) {
    status.textContent = "Error: " + error.message;
  }
});

saveBtn.addEventListener("click", async () => {
  const gold24k = Number(document.getElementById("gold24k").value);
  const gold22k = Number(document.getElementById("gold22k").value);
  const silver = Number(document.getElementById("silver").value);

  if (![gold24k, gold22k, silver].every(v => Number.isFinite(v) && v > 0)) {
    status.textContent = "Please enter all three rates greater than zero.";
    return;
  }

  try {
    saveBtn.disabled = true;
    status.textContent = "Saving rates...";
    await setDoc(doc(db, "rates", "current"), {
      gold24k, gold22k, silver,
      updatedAt: serverTimestamp(),
      updatedBy: auth.currentUser.email
    }, { merge: true });
    status.textContent = "Rates saved successfully!";
  } catch (error) {
    status.textContent = "Save failed: " + error.message;
  } finally {
    saveBtn.disabled = false;
  }
});

addProductBtn.addEventListener("click", async () => {
  const name = document.getElementById("prodName").value.trim();
  const category = document.getElementById("prodCategory").value.trim();
  const weight = document.getElementById("prodWeight").value.trim();
  const price = document.getElementById("prodPrice").value.trim();
  const imageUrl = document.getElementById("prodImage").value.trim();

  if (!name) {
    status.textContent = "Please enter product name.";
    return;
  }

  try {
    addProductBtn.disabled = true;
    if (editingProductId) {
      await updateDoc(doc(db, "products", editingProductId), {
        name, category, weight, price, imageUrl,
        updatedAt: serverTimestamp()
      });
      status.textContent = "Product updated successfully!";
      editingProductId = null;
      addProductBtn.textContent = "Add Product";
    } else {
      await addDoc(collection(db, "products"), {
        name, category, weight, price, imageUrl,
        createdAt: serverTimestamp()
      });
      status.textContent = "Product added! Collections page par live ho gaya.";
    }

    document.getElementById("prodName").value = "";
    document.getElementById("prodCategory").value = "";
    document.getElementById("prodWeight").value = "";
    document.getElementById("prodPrice").value = "";
    document.getElementById("prodImage").value = "";
    await loadProducts();
  } catch (error) {
    status.textContent = "Product save error: " + error.message;
  } finally {
    addProductBtn.disabled = false;
  }
});

async function loadProducts() {
  productList.innerHTML = "<p style='color:#777'>Loading products...</p>";
  const snap = await getDocs(collection(db, "products"));
  if (snap.empty) {
    productList.innerHTML = "<p style='color:#777'>Abhi koi dynamic product added nahi hai.</p>";
    return;
  }
  productList.innerHTML = "";
  snap.forEach((d) => {
    const item = d.data();
    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;border:1px solid #eee;border-radius:8px;margin-top:8px";
    row.innerHTML = `
      <div><strong>${item.name}</strong><br><small style="color:#666">${[item.category, item.weight, item.price ? "₹" + item.price : ""].filter(Boolean).join(" • ")}</small></div>
      <div style="display:flex;gap:6px">
        <button class="edit-btn" style="background:#765323;color:#fff;padding:6px 12px;margin:0;font-size:13px">Edit</button>
        <button class="del-btn" style="background:#b3261e;color:#fff;padding:6px 12px;margin:0;font-size:13px">Delete</button>
      </div>
    `;
    row.querySelector(".edit-btn").addEventListener("click", () => {
      document.getElementById("prodName").value = item.name || "";
      document.getElementById("prodCategory").value = item.category || "";
      document.getElementById("prodWeight").value = item.weight || "";
      document.getElementById("prodPrice").value = item.price || "";
      document.getElementById("prodImage").value = item.imageUrl || "";
      editingProductId = d.id;
      addProductBtn.textContent = "Update Product";
      document.getElementById("prodName").focus();
      status.textContent = "Editing: " + item.name;
    });
    row.querySelector(".del-btn").addEventListener("click", async () => {
      if (confirm("Delete " + item.name + "?")) {
        await deleteDoc(doc(db, "products", d.id));
        await loadProducts();
      }
    });
    productList.appendChild(row);
  });
}

async function loadEnquiries() {
  enquiryList.innerHTML = "<p style='color:#777'>Loading enquiries...</p>";
  const snap = await getDocs(collection(db, "enquiries"));
  if (snap.empty) {
    enquiryList.innerHTML = "<p style='color:#777'>Abhi koi customer enquiry nahi hai.</p>";
    return;
  }
  enquiryList.innerHTML = "";
  snap.forEach((d) => {
    const item = d.data();
    const row = document.createElement("div");
    row.style.cssText = "padding:12px;border:1px solid #eee;border-radius:8px;margin-top:8px;background:#faf8f5";
    row.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:start;gap:10px">
        <div>
          <strong>${item.name || "Customer"}</strong> — <a href="tel:${item.phone}" style="color:#765323">${item.phone || ""}</a>
          <p style="margin:6px 0 0;font-size:14px">${item.message || ""}</p>
        </div>
        <button data-id="${d.id}" style="background:#b3261e;color:#fff;padding:6px 10px;margin:0;font-size:12px">Delete</button>
      </div>
    `;
    row.querySelector("button").addEventListener("click", async () => {
      if (confirm("Delete this enquiry?")) {
        await deleteDoc(doc(db, "enquiries", d.id));
        await loadEnquiries();
      }
    });
    enquiryList.appendChild(row);
  });
}
