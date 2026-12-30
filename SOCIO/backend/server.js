const express = require("express");
const cors = require("cors");
const path = require("path");

require("dotenv").config();

const pool = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const postRoutes = require("./routes/postRoutes");
const interactionRoutes = require("./routes/interactionRoutes");
const followRoutes = require("./routes/followRoutes");
const userRoutes = require("./routes/userRoutes");
const storyRoutes = require("./routes/storyRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

app.get("/", (req, res) => {
    res.send("Welcome to SOCIO API!");
});

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            message: "Database connected successfully!",
            databaseTime: result.rows[0].now
        });

    } catch (error) {
        console.error("Database test error:", error);

        res.status(500).json({
            message: "Database connection failed."
        });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/posts", postRoutes);
app.use("/api", interactionRoutes);
app.use("/api/users", followRoutes);
app.use("/api/users", userRoutes);
app.use("/api/stories", storyRoutes);

// JSON error handler for upload and route errors
app.use((error, req, res, next) => {
    console.error("Server error:", error);

    res.status(error.status || 500).json({
        message: error.message || "Something went wrong."
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
const messageRoutes = require("./routes/messageRoutes");
app.use("/api/messages", messageRoutes);