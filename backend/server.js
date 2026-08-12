const express = require("express");
const cors = require("cors");
const multer = require("multer");
const pdf = require("pdf-parse");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

function analyzeResume(resumeText) {
  const text = resumeText.toLowerCase().trim();
  let score = 0;
  const suggestions = [];
  const foundKeywords = [];

  if (text.includes("experience") || text.includes("work experience")) {
    score += 20;
  } else {
    suggestions.push("Add a clear Work Experience section.");
  }

  if (text.includes("education")) {
    score += 15;
  } else {
    suggestions.push("Add an Education section.");
  }

  if (text.includes("skills")) {
    score += 15;
  } else {
    suggestions.push("Add a Skills section with relevant technical and soft skills.");
  }

  if (text.includes("project") || text.includes("projects")) {
    score += 10;
  } else {
    suggestions.push("Add a Projects section to show practical experience.");
  }

  const keywords = [
    "html",
    "css",
    "javascript",
    "react",
    "node.js",
    "node",
    "python",
    "java",
    "sql",
    "mongodb",
    "communication",
    "teamwork",
    "leadership",
    "problem solving"
  ];

  keywords.forEach(function (keyword) {
    if (text.includes(keyword)) {
      foundKeywords.push(keyword);
      score += 2;
    }
  });

  if (text.length >= 300) {
    score += 10;
  } else {
    suggestions.push("Add more details about your roles, projects, and achievements.");
  }

  if (text.length >= 700) {
    score += 5;
  }

  if (/\d/.test(text)) {
    score += 5;
  } else {
    suggestions.push("Add measurable achievements, such as improved performance by 20%.");
  }

  score = Math.min(score, 100);

  if (suggestions.length === 0) {
    suggestions.push(
      "Great work! Tailor keywords to the specific job description before applying."
    );
  }

  return {
    atsScore: score,
    message:
      score >= 80
        ? "Excellent! Your resume is ATS-friendly."
        : score >= 50
          ? "Good resume, but a few changes can improve your ATS score."
          : "Your resume needs improvement for better ATS compatibility.",
    foundKeywords: foundKeywords,
    scoreBreakdown: {
      keywordsMatch: Math.min(foundKeywords.length * 10, 100),
      formatting:
        text.includes("experience") &&
        text.includes("education") &&
        text.includes("skills")
          ? 90
          : 60,
      contentQuality: Math.min(Math.round(text.length / 8), 100),
      readability: text.length > 400 ? 85 : 65
    },
    suggestions: suggestions
  };
}

app.get("/", function (req, res) {
  res.send("ResumeAI backend is running!");
});

app.post("/api/analyze-resume", function (req, res) {
  const resumeText = req.body.resumeText || "";

  if (!resumeText.trim()) {
    return res.status(400).json({
      message: "Please provide resume text."
    });
  }

  res.json(analyzeResume(resumeText));
});

app.post("/api/analyze-pdf", upload.single("resume"), async function (req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please choose a PDF file."
      });
    }

    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).json({
        message: "Only PDF files are supported."
      });
    }

    const pdfData = await pdf(req.file.buffer);
    const resumeText = pdfData.text.trim();

    if (!resumeText) {
      return res.status(400).json({
        message: "This PDF is scanned or image-based. Please paste the resume text for analysis."
      });
    }

    res.json(analyzeResume(resumeText));
  } catch (error) {
    console.error("PDF analysis error:", error);

    res.status(500).json({
      message: "Unable to read this PDF. Please paste the resume text for analysis."
    });
  }
});

app.listen(PORT, function () {
  console.log("Server running at http://localhost:" + PORT);
});