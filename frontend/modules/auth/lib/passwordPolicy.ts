export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

export const passwordRules: PasswordRule[] = [
  {
    id: "length",
    label: `Entre ${PASSWORD_MIN_LENGTH} y ${PASSWORD_MAX_LENGTH} caracteres`,
    test: (password) =>
      password.length >= PASSWORD_MIN_LENGTH &&
      password.length <= PASSWORD_MAX_LENGTH,
  },
  {
    id: "lowercase",
    label: "Una letra minúscula",
    test: (password) => /\p{Ll}/u.test(password),
  },
  {
    id: "uppercase",
    label: "Una letra mayúscula",
    test: (password) => /\p{Lu}/u.test(password),
  },
  { id: "number", label: "Un número", test: (password) => /\d/.test(password) },
  {
    id: "symbol",
    label: "Un símbolo (por ejemplo ! @ # $ %)",
    test: (password) => /[^\p{L}\d\s]/u.test(password),
  },
];

export function checkPassword(password: string) {
  const results = passwordRules.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }));
  return { results, isStrong: results.every((rule) => rule.passed) };
}
