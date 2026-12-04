import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
const configured = firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("PASTE_") && firebaseConfig.projectId !== "YOUR_PROJECT_ID";
let db = null;
if (configured) { const app = initializeApp(firebaseConfig); db = getFirestore(app); }
const defaults = {
 packages:[
  {name:"Reception Makeup",price:"₹10,000",description:"Elegant reception makeup and hairstyling. Confirm exact inclusions during consultation.",label:"THE CELEBRATION"},
  {name:"Muhurtham Makeup",price:"₹5,000",description:"Traditional bridal makeup for your special ceremony. Confirm exact inclusions during consultation.",label:"THE TRADITION"},
  {name:"Engagement & Special Events",price:"Enquire",description:"A personalized look for engagements, baby showers and special occasions.",label:"THE MOMENT"}
 ],
 gallery:[],reviews:[]
};
async function loadCollection(name){ if(!db) return defaults[name]||[]; try{const snap=await getDocs(query(collection(db,name),orderBy("createdAt","desc")));return snap.docs.map(d=>({id:d.id,...d.data()}));}catch(e){console.warn("Could not load",name,e);return defaults[name]||[];} }
function renderGallery(items){const el=document.getElementById("galleryGrid");if(!items.length){el.innerHTML='<div class="gallery-placeholder">Our bridal gallery is being curated. Please check back soon.</div>';return;}el.innerHTML=items.slice(0,12).map(x=>`<a class="gallery-item" href="${esc(x.imageUrl||"#")}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(x.imageUrl||"")}" alt="${esc(x.title||"Bridal makeup")}"><span>${esc(x.title||"Bridal Look")}</span></a>`).join("");}
function renderPackages(items){document.getElementById("packageGrid").innerHTML=items.map((x,i)=>`<article class="package-card ${i===1?"featured":""}"><small>${esc(x.label||"SANGEETHA SIGNATURE")}</small><h3>${esc(x.name)}</h3><div class="package-price">${esc(x.price)}</div><p>${esc(x.description||"Contact us for package details.")}</p><a href="#book">ENQUIRE ABOUT THIS LOOK ↗</a></article>`).join("");}
function renderReviews(items){const el=document.getElementById("reviewGrid");if(!items.length){el.innerHTML='<p class="gallery-placeholder">Customer testimonials will be added here.</p>';return;}el.innerHTML=items.slice(0,6).map(x=>`<article class="review-card"><div class="stars">★★★★★</div><p>“${esc(x.text||"A beautiful experience.")}”</p><small>${esc(x.name||"OUR BRIDE")}</small></article>`).join("");}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();
const [gallery,packages,reviews]=await Promise.all([loadCollection("gallery"),loadCollection("packages"),loadCollection("reviews")]);
renderGallery(gallery);renderPackages(packages);renderReviews(reviews);
const form=document.getElementById("bookingForm");
form.addEventListener("submit",async e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(form).entries());
 const status=document.getElementById("formStatus");const phone=data.phone.replace(/\D/g,"");
 const message=`Hi Sangeetha Makeup Artist! I would like to enquire about a booking.%0AName: ${encodeURIComponent(data.name)}%0APhone: ${encodeURIComponent(data.phone)}%0AEvent: ${encodeURIComponent(data.event)}%0ADate: ${encodeURIComponent(data.date)}%0ALocation: ${encodeURIComponent(data.location)}%0AService: ${encodeURIComponent(data.service)}%0ANotes: ${encodeURIComponent(data.notes)}`;
 if(db){try{await addDoc(collection(db,"enquiries"),{...data,status:"New",createdAt:serverTimestamp()});status.textContent="Thank you! Your enquiry has been submitted. Opening WhatsApp as well…";}catch(err){console.error(err);status.textContent="We couldn't save the enquiry online. WhatsApp is opening so you can still contact us.";}}
 else {status.textContent="Firebase is not connected yet. WhatsApp is opening with your enquiry details."; }
 window.open(`https://wa.me/919042468594?text=${message}`,"_blank","noopener");
 form.reset();
});
