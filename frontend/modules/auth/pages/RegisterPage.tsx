"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { USE_MOCKS } from "@/shared/config/env";
import {
  restaurantDashboardRoutes,
  routes,
  safeNextPath,
  withNextParam,
} from "@/shared/config/routes";
import { AuthField } from "../components/AuthField";
import { AuthForm } from "../components/AuthForm";
import { FormError } from "../components/FormError";
import { PasswordChecklist } from "../components/PasswordChecklist";
import { RoleSelector } from "../components/RoleSelector";
import { SubmitButton } from "../components/SubmitButton";
import {
  checkPassword,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "../lib/passwordPolicy";
import { registerUser } from "../services/authService";
import type { UserRole } from "../types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterContent />
    </Suspense>
  );
}

function RegisterContent() {
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));
  const [role, setRole] = useState<UserRole>("usuario");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptsTerms, setAcceptsTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isRestaurant = role === "restaurante";
  const passwordCheck = checkPassword(password);
  const passwordsMatch = password === confirmPassword;
  const isEmailValid = EMAIL_PATTERN.test(email.trim());

  const requiredFilled =
    name.trim() !== "" &&
    email.trim() !== "" &&
    password !== "" &&
    confirmPassword !== "" &&
    (!isRestaurant || address.trim() !== "");

  const canSubmit =
    requiredFilled &&
    isEmailValid &&
    passwordCheck.isStrong &&
    passwordsMatch &&
    acceptsTerms &&
    !isLoading;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    // Same checks as `canSubmit`, in case the form is submitted another way (e.g. Enter).
    if (!requiredFilled) return setError("Completá todos los campos");
    if (!isEmailValid) return setError("Ingresá un correo electrónico válido");
    if (!passwordCheck.isStrong)
      return setError("La contraseña no cumple los requisitos de seguridad");
    if (!passwordsMatch) return setError("Las contraseñas no coinciden");
    if (!acceptsTerms)
      return setError("Tenés que aceptar los términos y condiciones");

    if (isRestaurant) {
      // TODO: integrate restaurant sign-up with the backend (POST /auth/register with rol "restaurante")
      router.push(restaurantDashboardRoutes.orders);
      return;
    }

    setIsLoading(true);
    const result = await registerUser({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    });
    setIsLoading(false);

    if (!result.success) {
      setError(result.error);
    } else if (USE_MOCKS) {
      router.replace(next ?? routes.account);
    } else {
      router.push(withNextParam(routes.login, next));
    }
  }

  const showMismatch = confirmPassword !== "" && !passwordsMatch;

  return (
    <>
      <h1 className="text-3xl font-bold">Crear cuenta</h1>
      <p className="mt-2 mb-8 text-stone-600">
        Creá tu cuenta en un minuto y empezá a medir tu impacto.
      </p>
      <AuthForm onSubmit={handleSubmit}>
        <RoleSelector
          value={role}
          onChange={(newRole) => {
            setRole(newRole);
            // The address input unmounts for customers: drop its value so it can't count as filled.
            setAddress("");
          }}
        />
        <FormError message={error} />
        <AuthField
          label={isRestaurant ? "Nombre del restaurante" : "Nombre"}
          name="name"
          autoComplete={isRestaurant ? "organization" : "name"}
          onChange={(e) => setName(e.target.value)}
        />
        <AuthField
          label="Correo electrónico"
          name="email"
          type="email"
          autoComplete="email"
          onChange={(e) => setEmail(e.target.value)}
        />
        {isRestaurant && (
          <AuthField
            label="Dirección del local"
            name="address"
            autoComplete="street-address"
            onChange={(e) => setAddress(e.target.value)}
          />
        )}
        <AuthField
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          describedBy={password ? "password-requirements" : undefined}
          invalid={password !== "" && !passwordCheck.isStrong}
          onChange={(e) => setPassword(e.target.value)}
        />
        {/* Requirements appear once the user starts typing the password. */}
        <PasswordChecklist
          id="password-requirements"
          results={passwordCheck.results}
          visible={password !== ""}
        />
        <AuthField
          label="Confirmar contraseña"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          describedBy={showMismatch ? "confirm-password-error" : undefined}
          invalid={showMismatch}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        {showMismatch && (
          <p id="confirm-password-error" className="-mt-2 text-xs text-red-600">
            Las contraseñas no coinciden
          </p>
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
          {isLoading ? "Creando cuenta..." : "Registrarse"}
        </SubmitButton>
        {!canSubmit && !isLoading && (
          <p className="-mt-2 text-center text-xs text-stone-500">
            Completá todos los campos con una contraseña segura para continuar.
          </p>
        )}
      </AuthForm>
      <p className="mt-6 text-sm text-stone-600">
        ¿Ya tenés cuenta?{" "}
        <Link
          href={withNextParam(routes.login, next)}
          className="font-medium text-emerald-800 hover:underline"
        >
          Iniciá sesión
        </Link>
      </p>
    </>
  );
}
