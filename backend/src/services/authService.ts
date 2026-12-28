import jwt, { type JwtPayload } from "jsonwebtoken";
import { Mission, User } from "../models/Database.ts";

export async function checkCredentials(email: string, password: string): Promise<boolean> {
  const found = await User.findOne({ where: { email } });
  if (!found) return false;
  return User.verifyPassword(password, found.password);
}

export async function checkCredentialsById(id: number, email: string, password: string): Promise<boolean> {
  const found = await User.findOne({ where: { id, email } });
  if (!found) return false;
  return User.verifyPassword(password, found.password);
}

export function issueToken(id: number): string {
  const secret = process.env.JWT_SECRET ?? "dev-secret";
  const token = jwt.sign({ id }, secret, { expiresIn: "24h" });
  return token;
}

export async function login(id: number, email: string, password: string): Promise<string | null> {
  const isValid = await checkCredentials(email, password);
  if (!isValid) return null;
  return issueToken(id);
}

export async function signUp(newUser: {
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
}

export async function deleteAccount(id: number): Promise<boolean> {
  const user = await User.findByPk(id);
  if (!user) return false;
  await Mission.update(
    { isVisible: false, status: "deleted_by_author", FkUserId: null },
    { where: { FkUserId: id } }
  );
  await user.destroy();
  return true;
}

export function checkToken(token: string): string | JwtPayload | null {
  const secret = process.env.JWT_SECRET ?? "dev-secret";
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    throw new Error("Token non valido o scaduto.");
  }
}

export async function getUserIdByEmail(email: string): Promise<number | null> {
  const user = await User.findOne({ where: { email } });
  if (!user) return null;
  return user.id;
}

export async function getUserById(id: number): Promise<User | null> {
  return User.findByPk(id, {
    attributes: { exclude: ["password"] },
  });
}

export async function checkIsAdmin(id: number): Promise<boolean> {
  const user = await User.findByPk(id);
  return Boolean(user?.isAdmin);
}

export async function getAllUsers(): Promise<User[]> {
  return User.findAll({
    attributes: { exclude: ["password"] },
  });
}

export async function checkIsBanned(id: number): Promise<Date | "permanent" | null> {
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
}

export async function updateUser(
  id: number,
  updates: { email?: string; nickname?: string; password?: string }
): Promise<User | null> {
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
  return getUserById(id);
}

export async function updateSuspendedUser(id: number, newSuspendedData: string | null): Promise<User | null> {
  const user = await User.findByPk(id);
  if (!user) return null;
  await user.update({ dataSuspended: newSuspendedData, isBanned: false });
  return getUserById(id);
}

export async function updateBanStatus(id: number): Promise<User | null> {
  const user = await User.findByPk(id);
  if (!user) return null;
  await user.update({ dataSuspended: null, isBanned: true });
  return getUserById(id);
}

export async function createPasswordResetToken(email: string): Promise<string | null> {
  const user = await User.findOne({ where: { email } });
  if (!user) return null;

  const baseSecret = process.env.JWT_SECRET ?? "dev-secret";
  const resetSecret = `${baseSecret}:${user.password}`;
  return jwt.sign({ id: user.id, purpose: "password_reset" }, resetSecret, { expiresIn: "15m" });
}

export async function resetPassword(token: string, newPassword: string): Promise<boolean> {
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
}