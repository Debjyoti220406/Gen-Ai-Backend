import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import { generateToken } from "../utils/generateToken.js";
import { ApiError } from "../utils/ApiError.js";
import type { RegisterInput, LoginInput, ChangePasswordInput } from "../validators/auth.validation.js";

export class AuthService {
  public async register(input: RegisterInput) {
    const existingUser = await User.findOne({ email: input.email });

    if (existingUser) {
      throw new ApiError("Email already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = await User.create({
      name: input.name,
      email: input.email,
      password: hashedPassword,
    });

    return {
      user: user.toJSON(),
      token: generateToken(user._id.toString()),
    };
  }

  public async login(input: LoginInput) {
    const user = await User.findOne({ email: input.email });

    if (!user) {
      throw new ApiError("Invalid credentials", 401);
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);

    if (!isPasswordValid) {
      throw new ApiError("Invalid credentials", 401);
    }

    return {
      user: user.toJSON(),
      token: generateToken(user._id.toString()),
    };
  }

  public async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError("User not found", 404);
    }

    const isCurrentPasswordValid = await bcrypt.compare(input.currentPassword, user.password);

    if (!isCurrentPasswordValid) {
      throw new ApiError("Current password is incorrect", 401);
    }

    user.password = await bcrypt.hash(input.newPassword, 10);
    await user.save();

    return { user: user.toJSON() };
  }
}
