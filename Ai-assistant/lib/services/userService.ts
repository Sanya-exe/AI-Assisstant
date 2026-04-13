import { connectDB } from "@/lib/db/mongoose";
import { User, IUser } from "@/lib/models/User";

export async function getUserById(id: string): Promise<IUser | null> {
  await connectDB();
  return User.findById(id).lean<IUser>();
}

export async function getUserByEmail(email: string): Promise<IUser | null> {
  await connectDB();
  return User.findOne({ email: email.toLowerCase() }).lean<IUser>();
}

export async function getAllUsers(): Promise<IUser[]> {
  await connectDB();
  return User.find().lean<IUser[]>();
}
