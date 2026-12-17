import jwt, { type JwtPayload } from "jsonwebtoken";
import { Mission, User } from "../models/Database.ts";

export const authService = {
  async checkCredentials(email: string, password: string): Promise<boolean> {
  const found = await User.findOne({ where: { email } });
  if (!found) return false;
  return User.verifyPassword(password, found.password);
},

async checkCredentialsById(id: number, email: string, password: string): Promise<boolean> {
  const found = await User.findOne({ where: { id, email } });
  if (!found) return false;
  return User.verifyPassword(password, found.password);
},

  issueToken(id: number): string {
    const secret = process.env.JWT_SECRET ?? "dev-secret";
    const token = jwt.sign({ id }, secret, { expiresIn: "24h" });
    return token;
  },

  async login(id: number, email: string, password: string): Promise<string | null> {
    const isValid = await this.checkCredentials(email, password);
    if (!isValid)
        return null;
    return this.issueToken(id);
  },
  
  async signUp(newUser: {
    email: string;
    nickname: string;
    password: string;
    isAdmin?: boolean;
    isActive?: boolean;
    dataSuspended?: string | null;
  }): Promise<User | null> {
    const existingEmail = await User.findOne({ where: { email: newUser.email } });
    if (existingEmail) return null;

    const existingNickname = await User.findOne({ where: { nickname: newUser.nickname } });
    if (existingNickname) return null;

    return await User.create({
      email: newUser.email,
      nickname: newUser.nickname,
      password: newUser.password,
      isAdmin: newUser.isAdmin ?? false,
      dataSuspended: newUser.dataSuspended ?? null,
    });
  },
  
  async deleteAccount(id: number): Promise<boolean> {
    const user = await User.findByPk(id);
    if (!user) return false;
    // RD11: anonimizza e oscura le missioni create dall'autore preservando le partecipazioni altrui
    await Mission.update(
      { isVisible: false, status: "deleted_by_author", FkUserId: null },
      { where: { FkUserId: id } }
    );
    await user.destroy();
    return true;
  },

  checkToken(token: string): string | JwtPayload | null {
    const secret = process.env.JWT_SECRET ?? "dev-secret";
    try{
      return jwt.verify(token, secret);
    }
    catch (error) {
      throw new Error("Token non valido o scaduto.");
    }
  },
  
  async getUserIdByEmail(email: string): Promise<number | null> {
    const user = await User.findOne({ where: { email } });
    if (!user) 
      return null;
    return user.id;
  },

  async getUserById(id: number): Promise<User | null> {
    return User.findByPk(id, {
      attributes: { exclude: ["password"] },
    });
  },

  async checkIsAdmin(id: number): Promise<boolean> {
    const user = await User.findByPk(id);
    return Boolean(user?.isAdmin);
  },

    async getAllUsers(): Promise<User[]> {
    return User.findAll({
      attributes: { exclude: ["password"] },
    });
  },

  async checkIsBanned(id: number): Promise<Date | "permanent" | null> {
    const user = await User.findByPk(id);
    if (!user) return null;

    if (user.isBanned) return "permanent";

    if (user.dataSuspended) {
      const today = new Date().toISOString().slice(0, 10);
      if (user.dataSuspended > today) {
        return new Date(`${user.dataSuspended}T00:00:00.000Z`);
      }
    }

    return null;
  },

  async updateUser(id: number, updates: { email?: string; nickname?: string; password?: string }): Promise<User | null> {
    const user = await User.findByPk(id);
    if (!user) return null;

    if (updates.email && updates.email !== user.email) {
      const existingEmail = await User.findOne({ where: { email: updates.email } });
      if (existingEmail) return null;
    }

    if (updates.nickname && updates.nickname !== user.nickname) {
      const existingNickname = await User.findOne({ where: { nickname: updates.nickname } });
      if (existingNickname) return null;
    }

    await user.update(updates);
    return this.getUserById(id);
  },

  async updateSuspendedUser(id: number, newSuspendedData: string | null): Promise<User | null> {
    const user = await User.findByPk(id);
    if (!user) return null;
    await user.update({ dataSuspended: newSuspendedData, isBanned: false });
    return this.getUserById(id);
  },

  async updateBanStatus(id: number): Promise<User | null> {
    const user = await User.findByPk(id);
    if (!user) return null;
    await user.update({ dataSuspended: null, isBanned: true });
    return this.getUserById(id);
  },

  async createPasswordResetToken(email: string): Promise<string | null> {
    const user = await User.findOne({ where: { email } });
    if (!user) return null;

    const baseSecret = process.env.JWT_SECRET ?? "dev-secret";
    const resetSecret = `${baseSecret}:${user.password}`;
    return jwt.sign({ id: user.id, purpose: "password_reset" }, resetSecret, { expiresIn: "15m" });
  },

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    const decoded = jwt.decode(token);
    if (!decoded || typeof decoded === "string" || typeof decoded.id !== "number" || decoded.purpose !== "password_reset") {
      return false;
    }

    const user = await User.findByPk(decoded.id);
    if (!user) return false;

    const baseSecret = process.env.JWT_SECRET ?? "dev-secret";
    const resetSecret = `${baseSecret}:${user.password}`;

    try {
      const verified = jwt.verify(token, resetSecret);
      if (typeof verified === "string" || verified.id !== user.id || verified.purpose !== "password_reset") {
        return false;
      }
    } catch {
      return false;
    }

    await user.update({ password: newPassword });
    return true;
  },


}