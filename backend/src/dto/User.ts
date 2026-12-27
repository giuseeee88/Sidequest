export class User {
  private id: number;
  private email: string;
  private name: string;
  private password: string;
  private profileImage: string | null = null;
  private isAdmin: boolean = false;

  constructor(id: number, email: string, name: string, password: string, profileImage?: string) {
    this.id = id;
    this.email = email;
    this.name = name;
    this.password = password;
    if (profileImage)
      this.profileImage = profileImage;
    
  }

  public getId(): number {
    return this.id;
  }

  public getEmail(): string {
    return this.email;
  }

  public getName(): string {
    return this.name;
  }

  public getPassword(): string {
    return this.password;
  }

  public getProfileImage(): string | null {
    return this.profileImage;
  }

  public getIsAdmin(): boolean {
    return this.isAdmin;
  }

  public setProfileImage(profileImage: string): void {
    this.profileImage = profileImage;
  }
  public setIsAdmin(isAdmin: boolean): void {
    this.isAdmin = isAdmin;
  }
  public setPassword(password: string): void {
    this.password = password;
  }
  public setName(name: string): void {
    this.name = name;
  }
}