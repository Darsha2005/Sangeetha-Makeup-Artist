
import {
  initializeApp,
  getApps
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

// --------------------------------------------------
// FIREBASE CONFIGURATION
// --------------------------------------------------

const configured = Boolean(
  firebaseConfig?.apiKey &&
  !firebaseConfig.apiKey.startsWith("PASTE_") &&
  firebaseConfig.projectId &&
  firebaseConfig.projectId !== "YOUR_PROJECT_ID"
);

let db = null;

if (configured) {
  try {
    const app = getApps().length
      ? getApps()[0]
      : initializeApp(firebaseConfig);

    db = getFirestore(app);
  } catch (error) {
    console.error("Firebase initialization error:", error);
  }
}

// --------------------------------------------------
// DEFAULT WEBSITE CONTENT
// --------------------------------------------------

const defaults = {
  packages: [
    {
      name: "Reception Makeup",
      price: "₹10,000",
      description: "Elegant reception makeup and hairstyling. Confirm exact inclusions during consultation.",
      label: "THE CELEBRATION"
    },
    {
      name: "Muhurtham Makeup",
      price: "₹5,000",
      description: "Traditional bridal makeup for your special ceremony. Confirm exact inclusions during consultation.",
      label: "THE TRADITION"
    },
    {
      name: "Engagement & Special Events",
      price: "Enquire",
      description: "A personalized look for engagements, baby showers and special occasions.",
      label: "THE MOMENT"
    }
  ],
  gallery: [],
  reviews: []
};

// --------------------------------------------------
// SAFE HTML
// --------------------------------------------------

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

// Only allow secure image URLs.
function safeImageUrl(value) {
  try {
    const url = new URL(value);

    if (url.protocol === "https:") {
      return url.href;
    }
  } catch {
    // Invalid URL.
  }

  return "";
}

// --------------------------------------------------
// FIRESTORE COLLECTION LOADER
// --------------------------------------------------

async function loadCollection(name) {
  if (!db) {
    return defaults[name] || [];
  }

  try {
    const snapshot = await getDocs(
      query(
        collection(db, name),
        orderBy("createdAt", "desc")
      )
    );

    return snapshot.docs.map(document => ({
      id: document.id,
      ...document.data()
    }));

  } catch (error) {
    console.error(`Could not load ${name}:`, error);

    // If a collection is missing or unavailable,
    // show default packages where applicable.
    return defaults[name] || [];
  }
}

// --------------------------------------------------
// GALLERY
// --------------------------------------------------

function renderGallery(items) {
  const element = document.getElementById("galleryGrid");

  if (!element) return;

  const validItems = items.filter(item =>
    safeImageUrl(item.imageUrl)
  );

  if (!validItems.length) {
    element.innerHTML = `
      <div class="gallery-placeholder">
        Our bridal gallery is being curated.
        Please check back soon.
      </div>
    `;
    return;
  }

  element.innerHTML = validItems.slice(0, 12).map(item => {
    const imageUrl = safeImageUrl(item.imageUrl);

    return `
      <a class="gallery-item"
         href="${esc(imageUrl)}"
         target="_blank"
         rel="noopener noreferrer">

        <img
          src="${esc(imageUrl)}"
          alt="${esc(item.title || "Bridal makeup")}"
          loading="lazy">

        <span>${esc(item.title || "Bridal Look")}</span>
      </a>
    `;
  }).join("");
}

// --------------------------------------------------
// PACKAGES
// --------------------------------------------------

function renderPackages(items) {
  const element = document.getElementById("packageGrid");

  if (!element) return;

  if (!items.length) {
    element.innerHTML = `
      <div class="gallery-placeholder">
        Package details will be updated soon.
        Please contact us for enquiries.
      </div>
    `;
    return;
  }

  element.innerHTML = items.map((item, index) => `
    <article class="package-card ${index === 1 ? "featured" : ""}">

      <small>${esc(item.label || "SANGEETHA SIGNATURE")}</small>

      <h3>${esc(item.name || "Makeup Package")}</h3>

      <div class="package-price">
        ${esc(item.price || "Enquire")}
      </div>

      <p>
        ${esc(item.description || "Contact us for package details.")}
      </p>

      <a href="#book">ENQUIRE ABOUT THIS LOOK ↗</a>

    </article>
  `).join("");
}

// --------------------------------------------------
// REVIEWS
// --------------------------------------------------

function renderReviews(items) {
  const element = document.getElementById("reviewGrid");

  if (!element) return;

  // Hidden reviews must not appear publicly.
  // Older reviews without an approved field remain visible.
  const approvedItems = items.filter(item =>
    item.approved !== false
  );

  if (!approvedItems.length) {
    element.innerHTML = `
      <p class="gallery-placeholder">
        Customer testimonials will be added here.
      </p>
    `;
    return;
  }

  element.innerHTML = approvedItems.slice(0, 6).map(item => `
    <article class="review-card">

      <div class="stars" aria-label="5 out of 5 stars">
        ★★★★★
      </div>

      <p>“${esc(item.text || "A beautiful experience.")}”</p>

      <small>${esc(item.name || "OUR BRIDE")}</small>

    </article>
  `).join("");
}

// --------------------------------------------------
// MOBILE NAVIGATION
// --------------------------------------------------

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
    });
  });
}

// --------------------------------------------------
// FOOTER YEAR
// --------------------------------------------------

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// --------------------------------------------------
// LOAD WEBSITE CONTENT
// --------------------------------------------------

async function initializeWebsite() {
  const [gallery, packages, reviews] = await Promise.all([
    loadCollection("gallery"),
    loadCollection("packages"),
    loadCollection("reviews")
  ]);

  renderGallery(gallery);

  // Use default packages if Firestore collection is empty.
  renderPackages(
    packages.length ? packages : defaults.packages
  );

  renderReviews(reviews);
}

// --------------------------------------------------
// BOOKING FORM
// --------------------------------------------------

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
  bookingForm.addEventListener("submit", async event => {
    event.preventDefault();

    const data = Object.fromEntries(
      new FormData(bookingForm).entries()
    );

    const status = document.getElementById("formStatus");

    const submitButton = bookingForm.querySelector(
      'button[type="submit"]'
    );

    if (!data.name?.trim() || !data.phone?.trim() || !data.event || !data.date) {
      if (status) {
        status.textContent = "Please complete all required fields.";
      }
      return;
    }

    const phone = data.phone.replace(/\D/g, "");

    const message = [
      "Hi Sangeetha Makeup Artist!",
      "I would like to enquire about a booking.",
      `Name: ${data.name}`,
      `Phone: ${data.phone}`,
      `Event: ${data.event}`,
      `Date: ${data.date}`,
      `Location: ${data.location || "Not specified"}`,
      `Service: ${data.service || "Not specified"}`,
      `Notes: ${data.notes || "None"}`
    ].join("\n");

    const whatsappUrl =
      `https://wa.me/919042468594?text=${encodeURIComponent(message)}`;

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "SUBMITTING...";
    }

    let savedOnline = false;

    // Save enquiry to Firestore.
    if (db) {
      try {
        await addDoc(collection(db, "enquiries"), {
          ...data,
          status: "New",
          createdAt: serverTimestamp()
        });

        savedOnline = true;

      } catch (error) {
        console.error("Enquiry save error:", error);
      }
    }

    // Show correct submission status.
    if (status) {
      if (savedOnline) {
        status.textContent =
          "Thank you! Your enquiry has been saved. Opening WhatsApp...";
      } else {
        status.textContent =
          "Online saving is unavailable. WhatsApp is opening so you can still contact us.";
      }
    }

    // Open WhatsApp even if Firestore is unavailable.
    const whatsappWindow = window.open(
      whatsappUrl,
      "_blank",
      "noopener,noreferrer"
    );

    // If the browser blocks the new window, show a fallback link.
    if (!whatsappWindow && status) {
      status.innerHTML = `
        Enquiry ${savedOnline ? "saved" : "not saved online"}.
        <a href="${esc(whatsappUrl)}"
           target="_blank"
           rel="noopener noreferrer">
          Click here to continue on WhatsApp
        </a>.
      `;
    }

    bookingForm.reset();

    if (submitButton) {
      submitButton.disabled = false;
      submitButton.innerHTML =
        'SEND BOOKING ENQUIRY <span>→</span>';
    }
  });
}

// --------------------------------------------------
// START WEBSITE
// --------------------------------------------------

initializeWebsite().catch(error => {
  console.error("Website initialization error:", error);
});
