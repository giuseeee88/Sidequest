import jwt from "jsonwebtoken";
import { User } from "../models/Database.ts";

export const authService = {
  async checkCredentials(email: string, password: string): Promise<boolean> {
    const found = await User.findOne({
      where: {
        email,
        password: User.hashPassword(password),
      },
    });
    return found !== null;
  },

  issueToken(email: string): string {
    const secret = process.env.JWT_SECRET ?? "dev-secret";
    return jwt.sign({ email }, secret, { expiresIn: "24h" });
  },

  async login(email: string, password: string): Promise<string | null> {
    const isValid = await this.checkCredentials(email, password);
    if (!isValid) return null;
    return this.issueToken(email);
  },
};