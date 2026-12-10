import jwt, { JwtPayload } from "jsonwebtoken";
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
    const token = jwt.sign({ email }, secret, { expiresIn: "24h" });
    return token;
  },

  async login(email: string, password: string): Promise<string | null> {
    const isValid = await this.checkCredentials(email, password);
    if (!isValid){
      console.log("Credenziali non valide per l'email:", email, " e password:", password);  
      return null;
    }
    
    return this.issueToken(email);
  },
  
  async signUp(newUser: { email: string, password: string, isAdmin: boolean }): Promise<User | null> {
    const existingUser = await User.findOne({ where: { email: newUser.email } });
    if (existingUser) return null;
      return await User.create({
        email: newUser.email,
        password: newUser.password,
        isAdmin: newUser.isAdmin
      });
  },
  
  async deleteAccount(email: string): Promise<User | null> {
    const user = await User.findOne({ where: { email } });
    if (!user) return null;
    await user.destroy();
    return user;
  },
  checkToken(token: string): string | JwtPayload | null {
    const secret = process.env.JWT_SECRET ?? "dev-secret";
    try{
      return jwt.verify(token, secret);
    }
    catch (error) {
      throw new Error("Token non valido o scaduto.");
    }
  }
}