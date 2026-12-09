import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Text,
  TextInput,
  type TextInputInstance,
  View,
} from "react-native";

import { Button, Logo } from "@/shared/components";

import { useLogin } from "../hooks/use-login";
import { LoginScene } from "./login-scene";
import { LoginStage } from "./login-stage";

const fieldStyle =
  "min-h-12 rounded-md border border-line-forte px-3 py-2 font-sans text-base text-ink";

export function LoginScreen({
  onSignIn,
  sessionExpired = false,
}: {
  onSignIn: (token: string) => Promise<void>;
  sessionExpired?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const passwordInput = useRef<TextInputInstance>(null);
  const [attempt, setAttempt] = useState(0);
  const { status, error, submit } = useLogin(onSignIn);
  const isSubmitting = status === "submitting";

  // A live region alone is not announced on Android (manager-home design D7).
  useEffect(() => {
    if (error) AccessibilityInfo.announceForAccessibility(error);
  }, [error, attempt]);

  useEffect(() => {
    if (sessionExpired) {
      AccessibilityInfo.announceForAccessibility(
        "Sessão vencida. Entre novamente.",
      );
    }
  }, [sessionExpired]);

  function submitForm() {
    setAttempt((count) => count + 1);
    void submit({ email, password }).then((outcome) => {
      if (outcome === "manager-required") {
        setEmail("");
        setPassword("");
      }
    });
  }

  return (
    <LoginStage
      scene={<LoginScene />}
      header={
        <View className="items-center gap-1">
          <Logo width={236} />
          <Text className="font-display-semibold text-xs uppercase tracking-widest text-ink-muted">
            Comercial · Gerência
          </Text>
        </View>
      }
    >
      <Text
        accessibilityRole="header"
        className="font-display-extrabold text-[30px] leading-[34px] text-ink"
      >
        Sua pauta da semana, onde você estiver.
      </Text>
      {sessionExpired ? (
        <Text
          accessibilityRole="alert"
          className="font-medium text-base text-warn"
        >
          Sessão vencida. Entre novamente.
        </Text>
      ) : null}
      <View className="gap-1">
        <Text className="font-display-semibold text-[13px] leading-4 text-ink">
          E-mail
        </Text>
        <TextInput
          accessibilityLabel="E-mail"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          className={fieldStyle}
          editable={!isSubmitting}
          keyboardType="email-address"
          onChangeText={setEmail}
          onSubmitEditing={() => passwordInput.current?.focus()}
          returnKeyType="next"
          value={email}
        />
      </View>
      <View className="gap-1">
        <Text className="font-display-semibold text-[13px] leading-4 text-ink">
          Senha
        </Text>
        <TextInput
          ref={passwordInput}
          accessibilityLabel="Senha"
          autoCapitalize="none"
          autoComplete="current-password"
          autoCorrect={false}
          className={fieldStyle}
          editable={!isSubmitting}
          onChangeText={setPassword}
          onSubmitEditing={submitForm}
          returnKeyType="go"
          secureTextEntry
          value={password}
        />
      </View>
      {error ? (
        <Text
          accessibilityRole="alert"
          className="font-sans text-base text-bad"
        >
          {error}
        </Text>
      ) : null}
      {isSubmitting ? (
        <Text
          accessibilityLiveRegion="polite"
          className="font-medium text-sm text-ink-muted"
        >
          Entrando…
        </Text>
      ) : null}
      <Button
        accessibilityLabel="Entrar"
        label="Entrar"
        loading={isSubmitting}
        onPress={submitForm}
      />
      <Text className="text-center font-sans text-sm leading-5 text-ink-muted">
        Use o mesmo e-mail e senha do portal. Esqueceu a senha? Fale com a TI.
      </Text>
    </LoginStage>
  );
}
