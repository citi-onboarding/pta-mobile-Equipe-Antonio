import { useRef, useState } from "react";

import { HttpError } from "@/services/http";

import { login, LoginError } from "../services/login";

type LoginState =
  | { status: "idle" | "submitting" | "success"; error: null }
  | { status: "error"; error: string };

function describeLoginError(error: unknown): string {
  if (error instanceof LoginError) {
    if (error.code === "manager-required") {
      return "O app é exclusivo da gerência";
    }
    if (error.code === "api-not-configured") {
      return "Não foi possível conectar à API do DistriLux.";
    }
  }

  if (error instanceof HttpError) {
    switch (error.status) {
      case 0:
        return "Verifique sua conexão e tente novamente.";
      case 400:
        return "Confira o e-mail e a senha e tente novamente.";
      case 401:
        return "E-mail ou senha incorretos";
      case 429:
        return "Muitas tentativas. Aguarde um pouco e tente novamente.";
    }
  }

  return "Não foi possível entrar agora. Tente novamente.";
}

export function useLogin(establishSession: (token: string) => Promise<void>) {
  const [state, setState] = useState<LoginState>({
    status: "idle",
    error: null,
  });
  const submitting = useRef(false);

  async function submit(credentials: Parameters<typeof login>[0]) {
    if (submitting.current) return;

    const email = credentials.email.trim();
    const { password } = credentials;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length === 0) {
      setState({
        status: "error",
        error: "Informe um e-mail válido e preencha a senha.",
      });
      return;
    }

    submitting.current = true;
    setState({ status: "submitting", error: null });

    try {
      const token = await login({ email, password });
      await establishSession(token);
      setState({ status: "success", error: null });
    } catch (error) {
      setState({ status: "error", error: describeLoginError(error) });
      if (error instanceof LoginError && error.code === "manager-required") {
        return error.code;
      }
    } finally {
      submitting.current = false;
    }
  }

  return { ...state, submit };
}
