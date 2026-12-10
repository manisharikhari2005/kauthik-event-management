
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { Request, Response } from "express";

import { Organization } from "../models";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";
import { asyncHandler } from "../utils/async-handler";

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  const existingOrganization = await Organization.findOne({
    where: { email },
  });

  if (existingOrganization) {
    throw new AppError("An organization with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(
    password,
    env.BCRYPT_SALT_ROUNDS,
  );

  const organization = await Organization.create({
    name,
    email,
    passwordHash,
  });

  const token = jwt.sign(
    { role: "organization" },
    env.JWT_SECRET,
    {
      subject: organization.id,
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    },
  );

  res.status(201).json({
    success: true,
    message: "Organization registered successfully",
    data: {
      token,
      organization: {
        id: organization.id,
        name: organization.name,
        email: organization.email,
      },
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const organization = await Organization.findOne({
    where: { email },
  });

  if (!organization) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    organization.passwordHash,
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    { role: "organization" },
    env.JWT_SECRET,
    {
      subject: organization.id,
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    },
  );

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      token,
      organization: {
        id: organization.id,
        name: organization.name,
        email: organization.email,
      },
    },
  });
});
