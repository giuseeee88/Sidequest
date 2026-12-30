import jwt, { type JwtPayload } from "jsonwebtoken";
import { Mission, User } from "../models/Database.ts";
import type { AuthCredentialsDTO, ResetPasswordDTO, SignUpDTO } from "../schemas/authSchema.ts";
import type { UpdateProfileDTO } from "../schemas/profileSchema.ts";

export async function checkCredentials(dto: AuthCredentialsDTO): Promise<boolean> {
  const found = await User.findOne({ where: { email: dto.email } });
  if (!found) return false;
  return User.verifyPassword(dto.password, found.password);
}

export async function checkCredentialsById(id: number, dto: AuthCredentialsDTO): Promise<boolean> {
  const found = await User.findOne({ where: { id, email: dto.email } });
  if (!found) return false;
  return User.verifyPassword(dto.password, found.password);
}

export function issueToken(id: number): string {
  const secret = process.env.JWT_SECRET ?? "dev-secret";
  const token = jwt.sign({ id }, secret, { expiresIn: "24h" });
  return token;
}

export async function login(id: number, dto: AuthCredentialsDTO): Promise<string | null> {
  const isValid = await checkCredentials(dto);
  if (!isValid) return null;
  return issueToken(id);
}

export async function signUp(dto: SignUpDTO): Promise<User | null> {
  const existingEmail = await User.findOne({ where: { email: dto.email } });
  if (existingEmail) return null;

  const existingNickname = await User.findOne({ where: { nickname: dto.nickname } });
  if (existingNickname) return null;

  return await User.create({
    email: dto.email,
    nickname: dto.nickname,
    password: dto.password,
    isAdmin: false,
    dataSuspended: null,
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
    console.warn("Verifica token fallita:", error);
    return null;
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

export async function updateUser(id: number, dto: UpdateProfileDTO): Promise<User | null> {
  const user = await User.findByPk(id);
  if (!user) return null;

  if (dto.email && dto.email !== user.email) {
    const existingEmail = await User.findOne({ where: { email: dto.email } });
    if (existingEmail) return null;
  }

  if (dto.nickname && dto.nickname !== user.nickname) {
    const existingNickname = await User.findOne({ where: { nickname: dto.nickname } });
    if (existingNickname) return null;
  }

  await user.update(dto);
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

export async function resetPassword(dto: ResetPasswordDTO): Promise<boolean> {
  const decoded = jwt.decode(dto.token);
  if (!decoded || typeof decoded === "string" || typeof decoded.id !== "number" || decoded.purpose !== "password_reset") {
    return false;
  }

  const user = await User.findByPk(decoded.id);
  if (!user) return false;

  const baseSecret = process.env.JWT_SECRET ?? "dev-secret";
  const resetSecret = `${baseSecret}:${user.password}`;

  try {
    const verified = jwt.verify(dto.token, resetSecret);
    if (typeof verified === "string" || verified.id !== user.id || verified.purpose !== "password_reset") return false;
  }
  catch (error) {
    console.warn("Verifica token di reset password fallita:", error);
    return false;
  }

  await user.update({ password: dto.newPassword });
  return true;
}