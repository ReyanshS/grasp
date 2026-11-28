import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Log in · Grasp" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ link?: string; next?: string }> }) {
  const { link, next } = await searchParams;
  const notice = link === "expired" ? "That link didn't work or has expired. Log in, or sign up again." : undefined;
  return <AuthForm mode="login" notice={notice} next={next} />;
}
