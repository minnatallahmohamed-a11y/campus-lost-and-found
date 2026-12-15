
const express = require("express");
const path = require("path");
const session = require("express-session");
const db = require("./database/database");
const isAuthenticated = require("./middleware/authMiddleware");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || require("node:crypto").randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// Protect dashboard BEFORE serving public files
app.get("/dashboard.html", isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

// Serve public files
app.use(express.static(path.join(__dirname, "public"), {
    index: false
}));

// Authentication routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

// Items routes
const itemRoutes = require("./routes/items");
app.use("/api/items", itemRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Campus Lost and Found Server is Running!");
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
