"use server";

import { redirect } from "next/navigation";

import { createPersonalSession, isValidPersonalPassword } from "@/lib/auth";

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");

  if (!isValidPersonalPassword(password)) {
    redirect("/login");
  }

  await createPersonalSession();
  redirect("/verwaltung");
}
