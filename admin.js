
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

const $ = id => document.getElementById(id);

const formIds = {
  gallery: "galleryForm",
  packages: "packageForm",
  reviews: "reviewForm"
};

const listIds = {
  gallery: "galleryList",
  packages: "packageList",
  reviews: "reviewList",
  enquiries: "enquiryList"
};

const ready =
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.startsWith("PASTE_") &&
  firebaseConfig.projectId !== "YOUR_PROJECT_ID";

let auth, db;

let cache = {
  gallery: [],
  packages: [],
  reviews: [],
  enquiries: []
};

if (ready) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  $("loginStatus").textContent =
    "Setup required: Check firebase-config.js";

  $("loginForm").querySelector("button").disabled = true;
}

// LOGIN
$("loginForm").addEventListener("submit", async e => {
  e.preventDefault();

  $("loginStatus").textContent = "Signing in...";

  try {
    await signInWithEmailAndPassword(
      auth,
      $("email").value.trim(),
      $("password").value
    );

    $("loginStatus").textContent = "";

  } catch (err) {
    $("loginStatus").textContent =
      `${err.code}: ${err.message}`;
  }
});

// LOGOUT
$("logout").addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (err) {
    alert(err.message);
  }
});

// AUTH STATE
if (ready) {
  onAuthStateChanged(auth, user => {
    $("loginPanel").hidden = !!user;
    $("appPanel").hidden = !user;

    if (user) {
      $("who").textContent = `Signed in: ${user.email}`;
      refreshAll();
    }
  });
}

// TABS
document.querySelectorAll(".tabs button").forEach(button => {
  button.onclick = () => {
    document.querySelectorAll(".tabs button").forEach(b => {
      b.classList.toggle("active", b === button);
    });

    document.querySelectorAll(".tab").forEach(tab => {
      tab.hidden = tab.id !== button.dataset.tab + "Tab";
    });
  };
});

// READ FIRESTORE DATA
async function all(name) {
  const result = await getDocs(
    query(
      collection(db, name),
      orderBy("createdAt", "desc")
    )
  );

  return result.docs.map(d => ({
    id: d.id,
    ...d.data()
  }));
}

// REFRESH ALL SECTIONS
async function refreshAll() {
  for (const name of [
    "gallery",
    "packages",
    "reviews",
    "enquiries"
  ]) {
    try {
      cache[name] = await all(name);
      render(name);
    } catch (err) {
      console.error(`Error loading ${name}:`, err);
    }
  }
}

// SAFE TEXT
function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

// DISPLAY DATA
function render(name) {
  const element = $(listIds[name]);

  if (!element) return;

  const items = cache[name] || [];

  if (!items.length) {
    element.innerHTML = '<p class="hint">No items yet.</p>';
    return;
  }

  element.innerHTML = items.map(item => `
    <div class="item">
      ${name === "gallery"
        ? `<img src="${safe(item.imageUrl)}" alt="">`
        : ""
      }

      <div class="grow">
        <b>${safe(item.title || item.name || item.event || "Enquiry")}</b>
        <small>${safe(item.price || item.category || item.date || item.phone || item.text || item.status || "")}</small>
      </div>

      ${name !== "enquiries"
        ? `<div class="item-actions">
            <button data-edit="${safe(item.id)}">Edit</button>
            <button class="delete" data-delete="${safe(item.id)}">Delete</button>
          </div>`
        : `<div>${safe(item.location || "")}</div>`
      }
    </div>
  `).join("");

  element.querySelectorAll("[data-edit]").forEach(button => {
    button.onclick = () => {
      const item = items.find(x => x.id === button.dataset.edit);
      fill(name, item);
    };
  });

  element.querySelectorAll("[data-delete]").forEach(button => {
    button.onclick = () => remove(name, button.dataset.delete);
  });
}

// EDIT ITEM
function fill(name, item) {
  const form = $(formIds[name]);

  if (!form || !item) return;

  for (const [key, value] of Object.entries(item)) {
    if (form.elements[key]) {
      form.elements[key].value = value ?? "";
    }
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// DELETE ITEM
async function remove(name, id) {
  if (!confirm("Delete this item?")) return;

  try {
    await deleteDoc(doc(db, name, id));
    await refreshAll();
  } catch (err) {
    alert(err.message);
  }
}

// SAVE FORM - NO FIREBASE STORAGE
async function saveForm(name, event) {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);
  const data = {};

  for (const [key, value] of formData.entries()) {
    if (key !== "file" && key !== "id") {
      data[key] = value;
    }
  }

  const id = formData.get("id");

  if (name === "gallery" && !data.imageUrl) {
    alert(
      "Please add an image URL. Upload your photo to the GitHub assets/gallery folder first."
    );
    return;
  }

  try {
    data.createdAt = serverTimestamp();

    if (id) {
      await updateDoc(doc(db, name, id), data);
    } else {
      await addDoc(collection(db, name), data);
    }

    form.reset();

    if (form.elements.id) {
      form.elements.id.value = "";
    }

    await refreshAll();

    alert("Saved successfully!");

  } catch (err) {
    alert(`${err.code || "Error"}: ${err.message}`);
  }
}

// FORM EVENTS
["gallery", "packages", "reviews"].forEach(name => {
  const form = $(formIds[name]);

  if (form) {
    form.addEventListener("submit", event => {
      saveForm(name, event);
    });
  }
});
