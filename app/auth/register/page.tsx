"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { RegisterForm } from "@/components/auth/register-form"
import { LoginForm } from "@/components/auth/login-form"

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(false)
  const router = useRouter()

  const handleSuccess = () => {
    if (isLogin) {
      router.push("/dashboard")
    } else {
      setIsLogin(true) // Switch to login after successful registration
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      {isLogin ? (
        <div className="space-y-4">
          <LoginForm />
          <div className="text-center">
            <button
              onClick={() => setIsLogin(false)}
              className="text-sm text-muted-foreground hover:text-primary underline"
            >
              Need to create an account? Register here
            </button>
          </div>
        </div>
      ) : (
        <RegisterForm onSuccess={handleSuccess} onSwitchToLogin={() => setIsLogin(true)} />
      )}
    </div>
  )
}
