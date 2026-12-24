import { Suspense } from "react";
import { AuthFrame } from "@/components/auth-frame";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
export default function ForgotPasswordPage(){return <AuthFrame><Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-white"/>}><ForgotPasswordForm/></Suspense></AuthFrame>;}
