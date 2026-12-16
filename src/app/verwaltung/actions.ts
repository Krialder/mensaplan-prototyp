"use server";

import { redirect } from "next/navigation";

import { clearSession, requireRole } from "@/lib/auth";

export async function logout() {
  await requireRole("personal");
  await clearSession();
  redirect("/login");
}
