import { UserRole } from "../../models/user.model";

export interface SafeArea {
  id: number;
  code: string;
  name: string;
}

export interface SafeUser {
  id: number;
  name: string;
  username: string;
  role: UserRole;
  isActive: boolean;
  hasGlobalAccess: boolean;
  areas: SafeArea[];
}
