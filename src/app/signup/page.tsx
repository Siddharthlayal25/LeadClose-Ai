import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { AuthFrame } from "@/components/auth-frame";
export const metadata: Metadata = { title: "Create account" };
export default function SignupPage() { return <AuthFrame><Suspense fallback={<div className="h-[460px] animate-pulse rounded-2xl bg-white"/>}><AuthForm mode="signup"/></Suspense></AuthFrame>; }
