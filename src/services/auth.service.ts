import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { generateToken } from "../utils/generateToken.js";
import type { ChangePasswordInput, ForgotPasswordInput, LoginInput, RegisterInput } from "../validators/auth.validation.js";
import { isMongoConnected } from "../config/db.js";

interface MockUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: "USER" | "ADMIN";
  avatar: string;
  createdAt: Date;
  updatedAt: Date;
}

const mockUsers: MockUser[] = [];

export const authService = {
  async register(input: RegisterInput) {
    if (!isMongoConnected) {
      const existingUser = mockUsers.find((u) => u.email === input.email.toLowerCase());
      if (existingUser) {
        throw new ApiError(409, "Email already registered");
      }

      const hashedPassword = await bcrypt.hash(input.password, 10);
      const user: MockUser = {
        _id: Date.now().toString(),
        name: input.name,
        email: input.email.toLowerCase(),
        password: hashedPassword,
        role: "USER",
        avatar: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUsers.push(user);
      const { password: _password, ...safeUser } = user;
      return { user: safeUser };
    }

    const existingUser = await User.findOne({ email: input.email });

    if (existingUser) {
      throw new ApiError(409, "Email already registered");
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = await User.create({
      name: input.name,
      email: input.email,
      password: hashedPassword,
    });

    const userResponse = user.toObject();
    const { password: _password, ...safeUser } = userResponse;

    return {
      user: safeUser,
    };
  },

  async login(input: LoginInput) {
    if (!isMongoConnected) {
      const user = mockUsers.find((u) => u.email === input.email.toLowerCase());
      if (!user) {
        throw new ApiError(401, "Invalid credentials");
      }

      const isPasswordValid = await bcrypt.compare(input.password, user.password);
      if (!isPasswordValid) {
        throw new ApiError(401, "Invalid credentials");
      }

      const token = generateToken(user._id);
      const { password: _password, ...safeUser } = user;

      return {
        token,
        user: safeUser,
      };
    }

    const user = await User.findOne({ email: input.email });

    if (!user) {
      throw new ApiError(401, "Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);

    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid credentials");
    }

    const token = generateToken(user._id.toString());
    const userResponse = user.toObject();
    const { password: _password, ...safeUser } = userResponse;

    return {
      token,
      user: safeUser,
    };
  },

  async forgotPassword(input: ForgotPasswordInput) {
    if (!isMongoConnected) {
      const user = mockUsers.find((u) => u.email === input.email.toLowerCase());
      if (!user) {
        return { message: "If an account exists, the password has been updated." };
      }

      user.password = await bcrypt.hash(input.newPassword, 10);
      user.updatedAt = new Date();
      return { message: "Password updated successfully" };
    }

    const user = await User.findOne({ email: input.email });

    if (!user) {
      return { message: "If an account exists, the password has been updated." };
    }

    user.password = await bcrypt.hash(input.newPassword, 10);
    await user.save();

    return { message: "Password updated successfully" };
  },

  async getCurrentUser(userId: string) {
    if (!isMongoConnected) {
      const user = mockUsers.find((u) => u._id === userId);
      if (!user) {
        throw new ApiError(404, "User not found");
      }
      const { password: _password, ...safeUser } = user;
      return { user: safeUser };
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return { user };
  },

  async changePassword(userId: string, input: ChangePasswordInput) {
    if (!isMongoConnected) {
      const user = mockUsers.find((u) => u._id === userId);
      if (!user) {
        throw new ApiError(404, "User not found");
      }

      const isCurrentPasswordValid = await bcrypt.compare(input.currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        throw new ApiError(401, "Current password is incorrect");
      }

      user.password = await bcrypt.hash(input.newPassword, 10);
      user.updatedAt = new Date();
      return { message: "Password updated successfully" };
    }

    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const isCurrentPasswordValid = await bcrypt.compare(input.currentPassword, user.password);

    if (!isCurrentPasswordValid) {
      throw new ApiError(401, "Current password is incorrect");
    }

    user.password = await bcrypt.hash(input.newPassword, 10);
    await user.save();

    return { message: "Password updated successfully" };
  },
};

