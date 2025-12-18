import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { getDB } from "./db/mongo";
import { ObjectId } from "mongodb";
import { COL_TRAINERS } from "./utils";

dotenv.config();
const SECRET = process.env.JWT_SECRET || "secreto";

export const signToken = (id: string) => jwt.sign({ id }, SECRET, { expiresIn: "1h" });

export const getUserFromToken = async (token: string) => {
    try {
        const payload = jwt.verify(token, SECRET) as { id: string };
        const db = getDB();
        return await db.collection(COL_TRAINERS).findOne({ _id: new ObjectId(payload.id) });
    } catch (e) {
        return null;
    }
};