let currentUser = null;
let selectedRating = 0;

document.addEventListener("DOMContentLoaded", () => {
  if (serverUser) setCurrentUser(serverUser);
  else if (localStorage.getItem("token")) fetchUserProfile();

  initializeRating();
  handleReviewForm();
  generateStars();
});

function setCurrentUser(user) {
  currentUser = user;
  const userInfoEl = document.getElementById("user-info");
  if (userInfoEl) userInfoEl.style.display = "block";
  document.getElementById("userName").textContent = user.full_name || user.username;
  updateWelcomeTitle(user);
}

function updateWelcomeTitle(user) {
  const titleEl = document.querySelector(".welcome-title");
  if (titleEl) titleEl.textContent = `Welcome, ${user.full_name || user.username}!`;
}

async function fetchUserProfile() {
  try {
    const token = localStorage.getItem("token");
    const res = await fetch("/api/auth/profile", {
      headers: { "Authorization": `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.user) setCurrentUser(data.user);
  } catch {
    localStorage.removeItem("token");
  }
}

function getStarted() {
  if (!currentUser) return alert("You must be logged in to continue.");
  const userParam = encodeURIComponent(JSON.stringify(currentUser));
  const token = localStorage.getItem("token") || "";
  window.location.href = `/chat?token=${token}&user=${userParam}`;
}

// Rating
function initializeRating() {
  document.querySelectorAll(".rating-star").forEach(star => {
    star.addEventListener("mouseover", () => highlightStars(parseInt(star.dataset.rating)));
    star.addEventListener("mouseout", () => highlightStars(selectedRating));
    star.addEventListener("click", () => {
      selectedRating = parseInt(star.dataset.rating);
      highlightStars(selectedRating);
    });
  });
}

function highlightStars(rating) {
  document.querySelectorAll(".rating-star").forEach(star => {
    const val = parseInt(star.dataset.rating);
    star.classList.toggle("active", val <= rating);
  });
}

// Review form
function handleReviewForm() {
  const form = document.getElementById("reviewForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!selectedRating) return alert("Please select a rating!");
    if (!currentUser) return alert("You must be logged in to submit a review.");

    const reviewData = {
      rating: selectedRating,
      title: document.getElementById("reviewTitle").value.trim(),
      text: document.getElementById("reviewText").value.trim(),
    };

    if (!reviewData.title || !reviewData.text) return alert("Please fill in both title and review text.");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(reviewData),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Thank you for your review!");
        form.reset();
        selectedRating = 0;
        highlightStars(0);
        addReviewToPage({ ...reviewData, user_name: currentUser.full_name || currentUser.username });
      } else alert(data.error || "Failed to submit review");
    } catch (err) {
      console.error("Review submission error:", err);
      alert("Failed to submit review. Try again.");
    }
  });
}

function addReviewToPage(review) {
  const grid = document.querySelector(".testimonials-grid");
  if (!grid) return;

  const card = document.createElement("div");
  card.className = "testimonial-card";

  const initials = review.user_name.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase();
  const stars = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);

  card.innerHTML = `
    <div class="testimonial-header">
      <div class="testimonial-avatar">${initials}</div>
      <div class="testimonial-info">
        <h4>${review.user_name}</h4>
        <div class="testimonial-role">Space Explorer</div>
      </div>
    </div>
    <div class="rating">${stars.split("").map(s => `<span class="star">${s}</span>`).join("")}</div>
    <h5>${review.title}</h5>
    <p class="testimonial-text">"${review.text}"</p>
  `;

  grid.appendChild(card);
  card.style.opacity = "0";
  card.style.transform = "translateY(20px)";
  setTimeout(() => {
    card.style.transition = "all 0.5s ease";
    card.style.opacity = "1";
    card.style.transform = "translateY(0)";
  }, 50);
}

// Stars background
function generateStars() {
  const container = document.querySelector(".stars");
  if (!container) return;
  for (let i = 8; i < 100; i++) {
    const star = document.createElement("div");
    star.className = "star";
    star.style.top = `${Math.random()*100}%`;
    star.style.left = `${Math.random()*100}%`;
    star.style.animationDelay = `${Math.random()*3}s`;
    container.appendChild(star);
  }
}
