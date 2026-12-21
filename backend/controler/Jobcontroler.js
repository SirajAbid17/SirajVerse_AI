const express = require("express");
const axios = require("axios");

const router = express.Router();

const TAVILY_API_URL = "https://api.tavily.com/search";

const searchJobs = async (req, res) => {
  try {
    const { query, maxResults = 20 } = req.body;

    
    const finalQuery =
      query && typeof query === "string" && query.trim()
        ? query.trim()
        : "latest jobs hiring";

    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "TAVILY_API_KEY .env mein nahi mili",
      });
    }

    const response = await axios.post(
      TAVILY_API_URL,
      {
        query: `${finalQuery} jobs`,
        search_depth: "advanced",
        max_results: Math.min(Number(maxResults) || 20, 20),
        include_domains: [
          "indeed.com",
          "linkedin.com",
          "glassdoor.com",
          "monster.com",
          "ziprecruiter.com",
          "simplyhired.com",
          "wellfound.com",
          "builtin.com",
          "bayt.com",
          "rozee.pk",
        ],
        include_raw_content: false,
        include_answer: false,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    const results = response.data.results || [];

    const jobs = results.map((item, index) => ({
      id: `${Date.now()}-${index}`,
      title: item.title || "Job Title",
      url: item.url || "#",
      snippet: item.content || "No description available.",
      score: item.score || 0,
    }));

    return res.status(200).json({
      success: true,
      jobs,
      count: jobs.length,
    });
  } catch (error) {
    console.error(
      "TAVILY JOB SEARCH ERROR:",
      error?.response?.data || error.message
    );

    let message = "Job search failed";
    if (error?.response?.status === 401) {
      message = "Tavily API key invalid hai";
    } else if (error?.response?.status === 429) {
      message = "Tavily rate limit exceeded. Thoda wait karein.";
    }

    return res.status(500).json({
      success: false,
      message,
      detail: error?.response?.data?.detail || error.message,
    });
  }
};

router.post("/jobs/search", searchJobs);

module.exports = router;