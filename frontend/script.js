document.addEventListener("DOMContentLoaded", function () {
  // Resume Builder
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");
  const addressInput = document.getElementById("address");
  const summaryInput = document.getElementById("summary");
  const experienceInput = document.getElementById("experience");
  const educationInput = document.getElementById("education");
  const skillsInput = document.getElementById("skills");

  const previewName = document.querySelector(".preview-name h2");
  const previewContact = document.querySelector(".preview-name small");
  const previewSections = document.querySelectorAll(".preview-section");

  function setPreviewText(element, value, fallback) {
    if (element) {
      element.textContent = value.trim() || fallback;
    }
  }

  if (nameInput) {
    nameInput.addEventListener("input", function () {
      setPreviewText(previewName, nameInput.value, "Your Name");
    });
  }

  function updateContact() {
    if (!previewContact) return;

    const email = emailInput.value.trim() || "your@email.com";
    const phone = phoneInput.value.trim() || "+91 98765 43210";
    const address = addressInput.value.trim() || "Your Location";

    previewContact.textContent = email + " · " + phone + " · " + address;
  }

  emailInput.addEventListener("input", updateContact);
  phoneInput.addEventListener("input", updateContact);
  addressInput.addEventListener("input", updateContact);

  const previewSummary = previewSections[0].querySelector("p");
  const previewExperience = previewSections[1].querySelector("p");
  const previewEducation = previewSections[2].querySelector("span");
  const previewSkills = previewSections[3].querySelector("p");

  summaryInput.addEventListener("input", function () {
    setPreviewText(previewSummary, summaryInput.value, "Add your professional summary.");
  });

  experienceInput.addEventListener("input", function () {
    setPreviewText(previewExperience, experienceInput.value, "Add work experience.");
  });

  educationInput.addEventListener("input", function () {
    setPreviewText(previewEducation, educationInput.value, "Add education details.");
  });

  skillsInput.addEventListener("input", function () {
    setPreviewText(previewSkills, skillsInput.value, "Add your skills.");
  });

  // Export
  const exportButton = document.querySelector(".resume-form .btn-primary");

  exportButton.addEventListener("click", function () {
    window.print();
  });

  // ATS Analyzer
  const analyzeButton = document.querySelector(".full-button");
  const resumeText = document.getElementById("resume-text");
  const resumeFile = document.getElementById("resume-file");

  resumeFile.addEventListener("change", function () {
    const uploadText = document.querySelector(".upload-box p");

    if (resumeFile.files.length > 0) {
      uploadText.textContent = "Selected file: " + resumeFile.files[0].name;
    }
  });

  analyzeButton.addEventListener("click", async function () {
    const text = resumeText.value.trim();
    const hasFile = resumeFile.files.length > 0;

    // User may paste text OR choose a PDF.
    if (!text && !hasFile) {
      alert("Please paste resume content or choose a PDF file.");
      return;
    }

    analyzeButton.textContent = "Analyzing...";
    analyzeButton.disabled = true;

    try {
      let response;

      // If a PDF is selected, analyze the PDF.
      if (hasFile) {
        const formData = new FormData();
        formData.append("resume", resumeFile.files[0]);

        response = await fetch("https://resume-ai-backend-za1d.onrender.com/api/analyze-pdf", {
          method: "POST",
          body: formData
        });
      } else {
        // Otherwise, analyze pasted text.
        response = await fetch("https://resume-ai-backend-za1d.onrender.com/api/analyze-resume", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            resumeText: text
          })
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not analyze the resume.");
      }

      document.querySelector(".score-circle strong").textContent = data.atsScore;
      document.querySelector(".ats-score-card h3").textContent = data.message;

      const scores = [
        data.scoreBreakdown.keywordsMatch,
        data.scoreBreakdown.formatting,
        data.scoreBreakdown.contentQuality,
        data.scoreBreakdown.readability
      ];

      document.querySelectorAll(".progress-bar span").forEach(function (bar, index) {
        bar.style.width = scores[index] + "%";
      });

      document.querySelectorAll(".progress-item strong").forEach(function (item, index) {
        item.textContent = scores[index] + "%";
      });

      const suggestionsBox = document.querySelector(".suggestion-grid");
      suggestionsBox.innerHTML = "";

      data.suggestions.forEach(function (suggestion) {
        const item = document.createElement("div");
        item.className = "suggestion";
        item.innerHTML = "<span>✓</span><p>" + suggestion + "</p>";
        suggestionsBox.appendChild(item);
      });

      alert("ATS Score: " + data.atsScore + "/100");
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      analyzeButton.textContent = "Analyze Resume";
      analyzeButton.disabled = false;
    }
  });
});