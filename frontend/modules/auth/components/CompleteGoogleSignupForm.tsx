"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { homeForRole, routes } from "@/shared/config/routes";
import { completeGoogleSignup } from "../services/authService";
import type { GoogleSignup, SignupRole } from "../types";
import { AuthField } from "./AuthField";
import { AuthForm } from "./AuthForm";
import { FormError } from "./FormError";
import { RoleSelector } from "./RoleSelector";
import { SubmitButton } from "./SubmitButton";

type CompleteGoogleSignupFormProps = {
  signup: GoogleSignup;
  /** Page that sent the user to sign up, for customers. */
  next: string | null;
};

export function CompleteGoogleSignupForm({
  signup,
  next,
}: CompleteGoogleSignupFormProps) {
  const router = useRouter();
  const [role, setRole] = useState<SignupRole>("usuario");
  const [name, setName] = useState(signup.name);
  const [address, setAddress] = useState("");
  const [acceptsTerms, setAcceptsTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isRestaurant = role === "restaurante";
  const canSubmit =
    name.trim() !== "" &&
    (!isRestaurant || address.trim() !== "") &&
    acceptsTerms &&
    !isLoading;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim() || (isRestaurant && !address.trim())) {
      return setError("Completá todos los campos");
    }
    if (!acceptsTerms) {
      return setError("Tenés que aceptar los términos y condiciones");
    }

    setIsLoading(true);
    try {
      const result = await completeGoogleSignup({
        name: name.trim(),
        role,
        ...(isRestaurant ? { address: address.trim() } : {}),
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.replace(homeForRole(result.user.role, next));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <h1 className="text-3xl font-bold">Completá tu cuenta</h1>
      <p className="mt-2 mb-8 text-stone-600">
        Vas a crear tu cuenta con{" "}
        <strong className="font-medium text-stone-900">{signup.email}</strong>.
        Solo nos faltan un par de datos.
      </p>
      <AuthForm onSubmit={handleSubmit}>
        <RoleSelector
          value={role}
          onChange={(newRole) => {
            setRole(newRole);
            setAddress("");
          }}
        />
        <FormError message={error} />
        <AuthField
          label={isRestaurant ? "Nombre del restaurante" : "Nombre"}
          name="name"
          autoComplete={isRestaurant ? "organization" : "name"}
          defaultValue={signup.name}
          onChange={(e) => setName(e.target.value)}
        />
        {isRestaurant && (
          <AuthField
            label="Dirección del local"
            name="address"
            autoComplete="street-address"
            onChange={(e) => setAddress(e.target.value)}
          />
        )}
        <label className="flex items-start gap-2 text-sm text-stone-700">
          <input
            type="checkbox"
            name="acceptTerms"
            checked={acceptsTerms}
            onChange={(e) => setAcceptsTerms(e.target.checked)}
            required
            className="mt-0.5 size-4 accent-emerald-700"
          />
          <span>
            Acepto los{" "}
            <Link
              href="#"
              className="font-medium text-emerald-800 hover:underline"
            >
              términos y condiciones
            </Link>
          </span>
        </label>
        <SubmitButton disabled={!canSubmit}>
          {isLoading ? "Creando cuenta..." : "Crear cuenta"}
        </SubmitButton>
      </AuthForm>
      <p className="mt-6 text-sm text-stone-600">
        ¿No es tu cuenta?{" "}
        <Link
          href={routes.login}
          className="font-medium text-emerald-800 hover:underline"
        >
          Iniciá sesión de otra forma
        </Link>
      </p>
    </>
  );
}
