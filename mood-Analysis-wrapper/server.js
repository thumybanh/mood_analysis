
import 'dotenv/config'; // Load environment variables from .env file (e.g., RAPIDAPI_KEY)
import express from "express"; // Express framework for building the server
import cors from "cors"; // Middleware to enable CORS (allows front-end to call this API)

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors()); 
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// Your long-term endpoint (your frontend uses THIS)
app.get("/api/track-analysis", async (req, res) => { // Expects query params: song (required), artist (optional)
  try {
    const { song, artist } = req.query; // Extract query parameters

    if (!song || typeof song !== "string") { 
      return res.status(400).json({ error: "Missing required query param: song" });
    }

    const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
    const RAPIDAPI_HOST = "track-analysis.p.rapidapi.com"; 

    if (!RAPIDAPI_KEY) {
      return res.status(500).json({ error: "Server misconfigured: RAPIDAPI_KEY missing" });
    }

    const url = new URL("https://track-analysis.p.rapidapi.com/pktx/analysis"); // Upstream API endpoint
    url.searchParams.set("song", song); // Required param
    if (artist && typeof artist === "string" && artist.trim() !== "") {  // Optional param
      url.searchParams.set("artist", artist); // Add artist param if provided
    }

    const upstream = await fetch(url, { // Make request to upstream API
      method: "GET", // GET request
      headers: { 
        "x-rapidapi-key": RAPIDAPI_KEY, // API key for authentication
        "x-rapidapi-host": RAPIDAPI_HOST, // API host
      },
    });

    const data = await upstream.json(); // Parse JSON response

    // Pass through upstream status + data
    return res.status(upstream.status).json(data); // Return upstream response
  } catch (err) { // Catch unexpected errors
    console.error(err);
    return res.status(500).json({ error: "Unexpected server error" });
  }
});

app.listen(PORT, () => { // Start the server
  console.log(`Running on http://localhost:${PORT}`); // Log the server URL
});

// http://localhost:3000/api/track-analysis?song=Respect&artist=Aretha%20Franklin