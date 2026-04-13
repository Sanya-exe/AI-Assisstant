import { connectDB } from "@/lib/db/mongoose";
import { Project, IProject } from "@/lib/models/Project";

export async function getProjectBySlug(slug: string): Promise<IProject | null> {
  await connectDB();
  return Project.findOne({ slug }).lean<IProject>();
}

export async function getProjectById(id: string): Promise<IProject | null> {
  await connectDB();
  return Project.findById(id).lean<IProject>();
}

export async function getProjectsForUser(userId: string): Promise<IProject[]> {
  await connectDB();
  return Project.find({ "members.userId": userId }).lean<IProject[]>();
}
