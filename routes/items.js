
const express = require("express");
const db = require("../database/database");

const router = express.Router();

// Report a lost or found item
router.post("/", (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Please login first."
        });
    }

    const {
        item_name,
        description,
        category,
        location,
        item_date,
        item_type
    } = req.body;

    if (
        !item_name ||
        !description ||
        !category ||
        !location ||
        !item_date ||
        !["lost", "found"].includes(item_type)
    ) {
        return res.status(400).json({
            message: "Please provide valid item information."
        });
    }

    db.run(
        `INSERT INTO items
        (user_id, item_name, description, category, location, item_date, item_type)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            req.session.userId,
            item_name.trim(),
            description.trim(),
            category,
            location.trim(),
            item_date,
            item_type
        ],
        function(err) {
            if (err) {
                return res.status(500).json({
                    message: "Failed to report item."
                });
            }

            res.status(201).json({
                message: "Item reported successfully!",
                itemId: this.lastID
            });
        }
    );
});

// Get all items
router.get("/", (req, res) => {
    db.all(
        `SELECT items.*, users.name AS reporter_name
         FROM items
         JOIN users ON items.user_id = users.id
         ORDER BY items.created_at DESC`,
        [],
        (err, items) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to retrieve items."
                });
            }

            res.json(items);
        }
    );
});

// Get items reported by the logged-in user
router.get("/my-items", (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Please login first."
        });
    }

    db.all(
        `SELECT * FROM items
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [req.session.userId],
        (err, items) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to retrieve your items."
                });
            }

            res.json(items);
        }
    );
});

module.exports = router;
