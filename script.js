const enrollmentForm = document.getElementById("enrollment-form");
const previewButton = document.getElementById("preview-button");
const previewCard = document.getElementById("preview-card");
const timeline = document.getElementById("timeline");
const stepIndicator = document.getElementById("step-indicator");
const successOverlay = document.getElementById("success-overlay");
const closeSuccessButton = document.getElementById("close-success");
const contactForm = document.getElementById("contact-form");
const progressFill = document.getElementById("progress-fill");
const progressLabel = document.getElementById("progress-label");
const programSelect = document.getElementById("program");
const requirementInputs = document.querySelectorAll(".requirement-input");
const adminListPending = document.getElementById("admin-list-pending");
const adminListApproved = document.getElementById("admin-list-approved");
const adminListDeclined = document.getElementById("admin-list-declined");
const adminEmpty = document.getElementById("admin-empty");
const adminPanel = document.getElementById("admin-panel");
const adminAccessForm = document.getElementById("admin-access-form");
const adminCodeInput = document.getElementById("admin-code");
const adminAccessStatus = document.getElementById("admin-access-status");
const imageViewer = document.getElementById("image-viewer");
const imageViewerImg = document.getElementById("image-viewer-img");
const imageViewerClose = document.getElementById("image-viewer-close");
const strandAcceptedMenu = document.getElementById("strand-accepted-menu");
const strandAcceptedList = document.getElementById("strand-accepted-list");
const strandAcceptedEmpty = document.getElementById("strand-accepted-empty");
const clearSubmissionsBtn = document.getElementById("clear-submissions-btn");

const CONTACT_EMAIL = "justinerhiz35@gmail.com";
const QUEUE_KEY = "sjnhsAdminQueue";
const ADMIN_ACCESS_CODE = "SJSHS-REGISTRAR";
const PROGRAM_LABELS = {
  "stem-math": "STEM – Mathematics",
  "stem-sci": "STEM – Science",
  abm: "ABM – Accountancy, Business, and Management",
  humss: "HUMSS – Humanities and Social Sciences",
  "tvl-he": "TVL – Home Economics (H.E)",
  "ict-comprog": "ICT – Computer Programming",
  "ict-css": "ICT – Computer System Servicing (CSS)",
};
const steps = ["Profile", "Strand", "Goals"];
const requiredFieldSelectors = [
  "#fullName",
  "#email",
  "#phone",
  "#gender",
  "#gradeLevel",
  "#program",
  "#reportCard",
  "#birthCertificate",
];

const updateStepIndicator = () => {
  const requiredCount = requiredFieldSelectors.length;
  const filled = requiredFieldSelectors.filter((selector) => {
    const field = document.querySelector(selector);
    if (!field) return false;

    // Handle file inputs separately so we only count them
    // when an actual file has been attached.
    if (field.type === "file") {
      return field.files && field.files.length > 0;
    }

    return typeof field.value === "string" && field.value.trim();
  }).length;
  const progressRatio = filled / requiredCount;
  const stepIndex = Math.min(steps.length, Math.max(1, Math.ceil(progressRatio * steps.length)));
  stepIndicator.textContent = `Step ${stepIndex} of ${steps.length}`;
  const percent = Math.round(progressRatio * 100);
  if (progressFill) progressFill.style.width = `${percent}%`;
  if (progressLabel) progressLabel.textContent = `${percent}% complete`;
};

const formatPreview = () => {
  const formData = new FormData(enrollmentForm);
  const data = {};
  formData.forEach((value, key) => {
    data[key] = value;
  });
  if (!data.fullName) {
    previewCard.classList.remove("ready");
    previewCard.innerHTML = "<p>Fill out the form to see your personalized summary.</p>";
    return;
  }

  const reportCardName = enrollmentForm.reportCard?.files?.[0]?.name || "Not uploaded";
  const birthCertName = enrollmentForm.birthCertificate?.files?.[0]?.name || "Not uploaded";

  previewCard.classList.add("ready");
  previewCard.innerHTML = `
    <h3>${data.fullName}</h3>
    <p>${data.email || ""}</p>
    <div class="preview-grid">
      <div>
        <p class="eyebrow">Grade level</p>
        <p>${data.gradeLevel || "—"}</p>
      </div>
      <div>
        <p class="eyebrow">Gender</p>
        <p>${data.gender || "—"}</p>
      </div>
      <div>
        <p class="eyebrow">Program</p>
        <p>${PROGRAM_LABELS[data.program] || "TBD"}</p>
      </div>
    </div>
    <div class="preview-grid attachments-grid">
      <div>
        <p class="eyebrow">Report card</p>
        <p>${reportCardName}</p>
      </div>
      <div>
        <p class="eyebrow">Birth certificate</p>
        <p>${birthCertName}</p>
      </div>
    </div>
  `;
};

const addTimelineEvent = (title, description) => {
  const item = document.createElement("div");
  item.className = "timeline__item";
  item.innerHTML = `
    <div class="timeline__icon">★</div>
    <div class="timeline__copy">
      <h4>${title}</h4>
      <p>${description}</p>
    </div>
  `;
  timeline.prepend(item);

  // Keep the timeline focused by limiting the number of visible events.
  const maxItems = 8;
  const items = timeline.querySelectorAll(".timeline__item");
  if (items.length > maxItems) {
    items[items.length - 1].remove();
  }
};

// Live progress + preview while typing.
enrollmentForm.addEventListener("input", () => {
  updateStepIndicator();
  formatPreview();
});

previewButton.addEventListener("click", () => {
  formatPreview();
  addTimelineEvent(
    "Preview updated",
    "We refreshed your enrollment digest with the latest details."
  );
});

enrollmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formIsValid = enrollmentForm.reportValidity();
  if (!formIsValid) return;
  queueSubmission();
  successOverlay.hidden = false;
  addTimelineEvent(
    "Enrollment confirmed",
    "A confirmation email and next steps have been sent to your inbox."
  );
});

closeSuccessButton.addEventListener("click", () => {
  successOverlay.hidden = true;
});

// Keep program selection behavior simple and formal; no visual spotlight.

requirementInputs.forEach((input) => {
  input.addEventListener("change", () => {
    updateStepIndicator();
    formatPreview();
  });
});

if (adminAccessForm && adminPanel && adminCodeInput) {
  adminAccessForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const code = adminCodeInput.value.trim();
    if (!code) {
      adminCodeInput.focus();
      return;
    }

    if (code === ADMIN_ACCESS_CODE) {
      adminPanel.hidden = false;
      // Hide the access form once the registrar view is open.
      adminAccessForm.closest(".admin-access-panel").hidden = true;
      renderAdminQueue();
      if (adminAccessStatus) {
        adminAccessStatus.textContent = "";
        adminAccessStatus.classList.remove("admin-access-status--error", "admin-access-status--success");
      }
    } else {
      if (adminAccessStatus) {
        adminAccessStatus.textContent = "Registrar access code is incorrect.";
        adminAccessStatus.classList.remove("admin-access-status--success");
        adminAccessStatus.classList.add("admin-access-status--error");
      }
      adminCodeInput.value = "";
      adminCodeInput.focus();
    }
  });
}

if (imageViewer && imageViewerImg && imageViewerClose) {
  const hideImageViewer = () => {
    imageViewer.hidden = true;
    imageViewerImg.src = "";
  };

  imageViewerClose.addEventListener("click", hideImageViewer);
  imageViewer.addEventListener("click", (event) => {
    if (event.target === imageViewer || event.target.classList.contains("image-overlay__backdrop")) {
      hideImageViewer();
    }
  });
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formIsValid = contactForm.reportValidity();
  if (!formIsValid) return;
  const data = Object.fromEntries(new FormData(contactForm).entries());
  const subject = encodeURIComponent(`SHS Inquiry from ${data.contactName}`);
  const body = encodeURIComponent(
    `Hello Registrar,%0D%0A%0D%0AThis is ${data.contactName} from ${data.contactEmail}.%0D%0A%0D%0A${data.contactMessage}%0D%0A%0D%0AThank you!`
  );
  // Open Gmail compose in a new tab for better reliability,
  // then fall back to the default mail client.
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}&su=${subject}&body=${body}`;
  window.open(gmailUrl, "_blank");
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  addTimelineEvent(
    "Message composed",
    `We opened an email draft to ${CONTACT_EMAIL}. Please review and press Send in your email app or Gmail.`
  );
  contactForm.reset();
});

// constellation background animation
const canvas = document.getElementById("constellation");
const ctx = canvas?.getContext ? canvas.getContext("2d") : null;

const resizeCanvas = () => {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
};

const particles = Array.from({ length: 60 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  vx: (Math.random() - 0.5) * 0.6,
  vy: (Math.random() - 0.5) * 0.6,
}));

const draw = () => {
  if (!canvas || !ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255,255,255,0.8)";

  particles.forEach((p, idx) => {
    p.x += p.vx;
    p.y += p.vy;

    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    ctx.fill();

    for (let j = idx + 1; j < particles.length; j++) {
      const q = particles[j];
      const dist = Math.hypot(p.x - q.x, p.y - q.y);
      if (dist < 140) {
        ctx.strokeStyle = `rgba(124,91,255,${1 - dist / 140})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(draw);
};

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
draw();

const getQueue = () => {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
  } catch (error) {
    console.error(error);
    return [];
  }
};

const saveQueue = (queue) => {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
};

const clearAllSubmissions = () => {
  saveQueue([]);
  renderAdminQueue();
  if (currentAcceptedStrand) {
    renderAcceptedByStrand(currentAcceptedStrand);
  }
};

const readFileAsDataURL = (file) =>
  new Promise((resolve) => {
    if (!file) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });

const queueSubmission = async () => {
  const data = new FormData(enrollmentForm);
  const reportFile = enrollmentForm.reportCard?.files?.[0] || null;
  const birthFile = enrollmentForm.birthCertificate?.files?.[0] || null;

  const entry = {
    // Use crypto.randomUUID when available, otherwise fall back
    // to a simple timestamp-based identifier.
    id:
      (window.crypto && crypto.randomUUID && crypto.randomUUID()) ||
      `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    timestamp: new Date().toISOString(),
    fullName: data.get("fullName"),
    email: data.get("email"),
    phone: data.get("phone"),
    gender: data.get("gender"),
    gradeLevel: data.get("gradeLevel"),
    program: data.get("program"),
    reportCard: reportFile?.name || "Uploaded file",
    birthCertificate: birthFile?.name || "Uploaded file",
    reportCardPreview: null,
    birthCertificatePreview: null,
    status: "pending",
  };

  // For image files, store a small preview so the registrar
  // can visually verify the uploaded documents.
  if (reportFile && reportFile.type.startsWith("image/")) {
    entry.reportCardPreview = await readFileAsDataURL(reportFile);
  }
  if (birthFile && birthFile.type.startsWith("image/")) {
    entry.birthCertificatePreview = await readFileAsDataURL(birthFile);
  }

  const queue = getQueue();
  queue.unshift(entry);
  saveQueue(queue);
  renderAdminQueue();
  addTimelineEvent(
    "Sent to registrar",
    "Your enrollment and documents are now waiting for admin review."
  );
};

const buildAdminCard = (entry) => {
    const card = document.createElement("article");
    card.className = `admin-card status-${entry.status}`;
    card.innerHTML = `
      <div class="admin-card__header">
        <div>
          <p class="eyebrow">${entry.gradeLevel} · ${entry.program?.toUpperCase() || "N/A"}</p>
          <h3>${entry.fullName}</h3>
        </div>
        <span class="status-chip status-${entry.status}">${entry.status}</span>
      </div>
      <div class="admin-card__meta">
        <span>Submitted: ${new Date(entry.timestamp).toLocaleString()}</span>
        <span>Contact: ${entry.email} · ${entry.phone}</span>
        <span>Gender: ${entry.gender || "—"}</span>
      </div>
      <div class="admin-card__files">
        <div>
          <span>📄 ${entry.reportCard}</span>
          ${
            entry.reportCardPreview
              ? `<img src="${entry.reportCardPreview}" alt="Report card preview" class="admin-file-preview" data-full-src="${entry.reportCardPreview}" />`
              : ""
          }
        </div>
        <div>
          <span>📑 ${entry.birthCertificate}</span>
          ${
            entry.birthCertificatePreview
              ? `<img src="${entry.birthCertificatePreview}" alt="Birth certificate preview" class="admin-file-preview" data-full-src="${entry.birthCertificatePreview}" />`
              : ""
          }
        </div>
      </div>
      <div class="admin-actions" data-id="${entry.id}">
        <button class="admin-btn admin-btn--accept" data-action="approved">Accept</button>
        <button class="admin-btn admin-btn--decline" data-action="declined">Decline</button>
      </div>
    `;

    const actions = card.querySelector(".admin-actions");
    actions.addEventListener("click", (event) => {
      const action = event.target.dataset.action;
      if (!action) return;
      updateSubmissionStatus(entry.id, action);
    });

    // Allow registrar to open document previews in full screen.
    const previews = card.querySelectorAll(".admin-file-preview");
    previews.forEach((img) => {
      img.addEventListener("click", () => {
        const fullSrc = img.dataset.fullSrc || img.src;
        if (!imageViewer || !imageViewerImg) return;
        imageViewerImg.src = fullSrc;
        imageViewer.hidden = false;
      });
    });

    return card;
};

const renderAdminQueue = () => {
  const queue = getQueue();
  if (!adminEmpty || !adminListPending || !adminListApproved || !adminListDeclined) return;

  adminListPending.innerHTML = "";
  adminListApproved.innerHTML = "";
  adminListDeclined.innerHTML = "";

  if (!queue.length) {
    adminEmpty.hidden = false;
    return;
  }
  adminEmpty.hidden = true;

  queue.forEach((entry) => {
    const card = buildAdminCard(entry);
    if (!card) return;

    if (entry.status === "approved") {
      adminListApproved.appendChild(card);
    } else if (entry.status === "declined") {
      adminListDeclined.appendChild(card);
    } else {
      adminListPending.appendChild(card);
    }
  });
};

let currentAcceptedStrand = "stem-math";

const computeApprovedCountsByStrand = () => {
  const queue = getQueue();
  const counts = {};
  queue.forEach((entry) => {
    if (entry.status === "approved" && entry.program) {
      counts[entry.program] = (counts[entry.program] || 0) + 1;
    }
  });
  return counts;
};

const updateStrandAcceptedCounts = () => {
  if (!strandAcceptedMenu) return;
  const counts = computeApprovedCountsByStrand();
  strandAcceptedMenu.querySelectorAll(".strand-accepted-tab").forEach((btn) => {
    const code = btn.dataset.strand;
    if (!code) return;
    const baseLabel = btn.dataset.label || btn.textContent.trim();
    btn.dataset.label = baseLabel;
    const total = counts[code] || 0;
    btn.textContent = `${baseLabel} (${total})`;
  });
};

const renderAcceptedByStrand = (strand) => {
  if (!strandAcceptedList || !strandAcceptedEmpty || !strandAcceptedMenu) return;

  currentAcceptedStrand = strand;

  const queue = getQueue();
  const accepted = queue.filter(
    (entry) => entry.status === "approved" && entry.program === strand
  );

  // Update active tab styles
  strandAcceptedMenu.querySelectorAll(".strand-accepted-tab").forEach((btn) => {
    btn.classList.toggle(
      "strand-accepted-tab--active",
      btn.dataset.strand === strand
    );
  });

  strandAcceptedList.innerHTML = "";

  if (!accepted.length) {
    strandAcceptedEmpty.hidden = false;
    return;
  }

  strandAcceptedEmpty.hidden = true;

  accepted.forEach((entry) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${entry.fullName}</span><span>${entry.gradeLevel || ""} ${entry.gender ? "· " + entry.gender : ""}</span>`;
    strandAcceptedList.appendChild(li);
  });

  updateStrandAcceptedCounts();
};

const updateSubmissionStatus = (id, status) => {
  const queue = getQueue();
  const entry = queue.find((item) => item.id === id);
  if (!entry) return;
  entry.status = status;
  saveQueue(queue);
  renderAdminQueue();
  if (currentAcceptedStrand) {
    renderAcceptedByStrand(currentAcceptedStrand);
  }
  addTimelineEvent(
    status === "approved" ? "Application approved" : "Application declined",
    `Registrar marked your submission as ${status}.`
  );
};

renderAdminQueue();

if (strandAcceptedMenu && strandAcceptedList && strandAcceptedEmpty) {
  strandAcceptedMenu.addEventListener("click", (event) => {
    const btn = event.target.closest(".strand-accepted-tab");
    if (!btn) return;
    const strand = btn.dataset.strand;
    if (!strand) return;
    renderAcceptedByStrand(strand);
  });

  // Initial render on load
  renderAcceptedByStrand(currentAcceptedStrand);
  updateStrandAcceptedCounts();
}

if (clearSubmissionsBtn) {
  clearSubmissionsBtn.addEventListener("click", () => {
    clearAllSubmissions();
    addTimelineEvent(
      "Submissions cleared",
      "All enrollment submissions were removed from this device for testing."
    );
  });
}

