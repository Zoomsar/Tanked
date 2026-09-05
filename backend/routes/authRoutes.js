import express from "express";
import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import jwt from "jsonwebtoken";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

/** @type {import("express").CookieOptions} */
const cookieOptions = {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });
};

// Add registered users data to DB
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Username, email, and password are required",
            });
        }

        if (username.length < 4 || username.length > 20) {
            return res.status(400).json({
                message: "Username must be between 4-20 characters long",
            });
        }

        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1 OR username = $2",
            [email, username],
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email or username already exists",
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (username, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, username, email`,
            [username, email, passwordHash],
        );

        const registeredUser = result.rows[0];
        const token = generateToken(registeredUser.id);

        res.cookie("token", token, cookieOptions);

        return res.status(201).json({
            user: registeredUser,
            message: "User registered successfully",
        });
    } catch (error) {
        console.error("Registration error:", error);
        return res.status(500).json({ message: "Server error" });
    }
});

// Login user
router.post("/login", async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({
                message: "Please provide all fields",
            });
        }

        const user = await pool.query(
            "SELECT * FROM users WHERE email = $1 OR username = $1",
            [identifier],
        );

        if (user.rows.length === 0) {
            return res.status(400).json({
                message: "Invalid credentials",
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.rows[0].password_hash,
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid credentials",
            });
        }

        const token = generateToken(user.rows[0].id);

        res.cookie("token", token, cookieOptions);

        return res.json({
            user: {
                id: user.rows[0].id,
                username: user.rows[0].username,
                email: user.rows[0].email,
            },
            message: "User logged in successfully",
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Server error" });
    }
});

// Logout user
router.post("/logout", (req, res) => {
    res.clearCookie("token", cookieOptions);

    return res.json({
        message: "User logged out successfully",
    });
});

// Get current user info
router.get("/me", authMiddleware, (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Not authorized" });
    }

    return res.json({ user: req.user });
});

export default router;
