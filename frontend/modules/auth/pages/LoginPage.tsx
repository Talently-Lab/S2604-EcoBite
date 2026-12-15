"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  homeForRole,
  routes,
  safeNextPath,
  withNextParam,
} from "@/shared/config/routes";
import { AuthField } from "../components/AuthField";
import { AuthForm } from "../components/AuthForm";
import { FormError } from "../components/FormError";
import { GoogleButton } from "../components/GoogleButton";
import { SubmitButton } from "../components/SubmitButton";
import { loginUser } from "../services/authService";

export function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Completá tu email y contraseña");
      return;
    }

    setIsLoading(true);

    try {
      const result = await loginUser({
        email: email.trim(),
        password,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }

      router.replace(homeForRole(result.user.role, next));
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      setError("No se pudo conectar con el servidor. Intentá nuevamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <h1 className="text-3xl font-bold">Iniciar sesión</h1>

      <p className="mt-2 mb-8 text-stone-600">
        Ingresá para seguir pidiendo comida que cuida el planeta.
      </p>

      <GoogleButton />

      <AuthForm onSubmit={handleSubmit}>
        <FormError message={error} />

        <AuthField
          label="Correo electrónico"
          name="email"
          type="email"
          autoComplete="email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <AuthField
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="current-password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <SubmitButton disabled={isLoading}>
          {isLoading ? "Ingresando..." : "Iniciar sesión"}
        </SubmitButton>
      </AuthForm>

      <p className="mt-6 text-sm text-stone-600">
        ¿No tenés cuenta?{" "}
        <Link
          href={withNextParam(routes.register, next)}
          className="font-medium text-emerald-800 hover:underline"
        >
          Registrate
        </Link>
      </p>
    </>
  );
}
