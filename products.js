import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const grid = document.querySelector(".jewellery-grid");

async function loadProducts() {
  if (!grid) return;
  try {
    const snap = await getDocs(collection(db, "products"));
    if (snap.empty) return;

    const docs = [];
    snap.forEach((doc) => docs.push({ id: doc.id, ...doc.data() }));
    docs.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

    docs.forEach((item) => {
      const name = item.name || "Jewellery Design";
      const img = item.imageUrl || "images/jewellery/pexels-itslauravillela-27498182.jpg";
      const details = [item.category, item.weight, item.price ? `₹${item.price}` : ""]
        .filter(Boolean)
        .join(" • ");
      const waText = encodeURIComponent(`Hello Guru Jewellers, I am interested in ${name}.`);

      const card = document.createElement("article");
      card.className = "jewel-card";
      card.innerHTML = `
        <img src="${img}" alt="${name}" loading="lazy">
        <div class="jewel-info">
          <h3>${name}</h3>
          ${details ? `<p style="margin:0 0 12px;color:#72502e;font-size:14px;font-weight:600">${details}</p>` : ""}
          <a class="wa-button" href="https://wa.me/916386972403?text=${waText}" target="_blank" rel="noopener">Enquire on WhatsApp</a>
        </div>
      `;
      grid.prepend(card);
    });
  } catch (err) {
    console.error("Products load error:", err);
  }
}

loadProducts();
