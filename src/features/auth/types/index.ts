export type AuthModalStep =
  | "login"
  | "register"
  | "create-password"
  | "forgot-password"
  | "verify-otp"
  | "change-password";

export interface LoginData {
  username: string;
  password: string;
}

export interface RegisterData {
  fullName: string;
  username: string;
  email: string;
}

export interface CreatePasswordData {
  password: string;
  confirmPassword: string;
}

export interface RegisterResponse {
  message: string;
  data: {
    id: number;
    username: string;
    name: string;
    email: string;
    phone: string;
    role: string;
  };
}

export interface LoginResponse {
  message: string;
  data: {
    id: number;
    username: string;
    name: string;
    email: string;
    role: string;
    is_fundraiser: boolean;
    token: string;
  };
}
