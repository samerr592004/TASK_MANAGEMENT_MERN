import api from "@/services/api";
import {
  LoginPayload,
  RegisterPayload,
  VerifyOtpPayload,
  AuthResponse,
  RegisterResponse,
  VerifyOtpResponse,
} from "../auth.types";

// Auth service functions for API calls
export const authService = {
  // Register a new user
  register: async (data: RegisterPayload): Promise<RegisterResponse> => {
    const response = await api.post<RegisterResponse>("/auth/register", {
      name: data.name,
      email: data.email,
      password: data.password,
    });
    return response.data;
  },

  // Verify OTP code
  verifyOtp: async (data: VerifyOtpPayload): Promise<VerifyOtpResponse> => {
    const response = await api.post<VerifyOtpResponse>("/auth/verify-otp", data);
    return response.data;
  },

  // Login user
  login: async (data: LoginPayload): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/login", data);
    return response.data;
  },
};

export default authService;
