
const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../database/database");

const router = express.Router();

// Register a new user
router.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    if (typeof name!=='string'||name.trim().length<2||name.length>80||!validEmail(email)||!validPassword(password)) {
        return res.status(400).json({
            message: "Enter a name (2–80 characters), valid email and password (8–72 bytes)."
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters."
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
            `INSERT INTO users (name, email, password)
             VALUES (?, ?, ?)`,
            [name.trim(), email.trim().toLowerCase(), hashedPassword],
            function (err) {
                if (err) {
                    if (err.message.includes("UNIQUE")) {
                        return res.status(409).json({
                            message: "Email already exists."
                        });
                    }

                    return res.status(500).json({
                        message: "Registration failed."
                    });
                }

                return signIn(req,res,this.lastID,()=>{

                res.status(201).json({
                    message: "Account created successfully!",
                    userId: this.lastID
                });
                });
            }
        );
    } catch (error) {
        res.status(500).json({
            message: "Something went wrong."
        });
    }
});

// Login
router.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!validEmail(email) || !validPassword(password)) {
        return res.status(400).json({
            message: "Please enter your email and password."
        });
    }

    db.get(
        "SELECT * FROM users WHERE email = ?",
        [email.trim().toLowerCase()],
        async (err, user) => {
            if (err) {
                return res.status(500).json({
                    message: "Login failed."
                });
            }

            if (!user) {
                return res.status(401).json({
                    message: "Invalid email or password."
                });
            }

            const match = await bcrypt.compare(
                password,
                user.password
            );

            if (!match) {
                return res.status(401).json({
                    message: "Invalid email or password."
                });
            }

            return signIn(req,res,user.id,()=>{

            res.json({
                message: "Login successful!",
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
            });
        }
    );
});

// Logout
router.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                message: "Logout failed."
            });
        }

        res.json({
            message: "Logged out successfully!"
        });
    });
});

function validEmail(v){return typeof v==='string'&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())}
function validPassword(v){return typeof v==='string'&&v.trim().length>=8&&Buffer.byteLength(v)<=72}
function signIn(req,res,id,done){
 req.session.regenerate(err=>{
  if(err)return res.status(500).json({message:'Session failed.'})
  req.session.userId=id
  done()
 })
}
router.get('/me',(req,res)=>res.json({id:req.session.userId||null}))
module.exports = router;
