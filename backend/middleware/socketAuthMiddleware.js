import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export async function socketAuthMiddleware(socket, next) {
    try {
        const cookieHeader = socket.handshake.headers.cookie ?? "";
        const tokenCookie = cookieHeader
            .split(";")
            .map((cookie) => cookie.trim())
            .find((cookie) => cookie.startsWith("token="));

        if (!tokenCookie) {
            return next(new Error("Not authenticated"));
        }

        const token = decodeURIComponent(tokenCookie.slice("token=".length));
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (typeof decoded === "string" || !decoded.id) {
            return next(new Error("Not authenticated"));
        }

        const result = await pool.query(
            "SELECT id, username, email FROM users WHERE id = $1",
            [decoded.id],
        );

        if (result.rows.length === 0) {
            return next(new Error("User not found"));
        }

        socket.data.user = result.rows[0];
        next();
    } catch (error) {
        next(new Error("Not authenticated"));
    }
}
