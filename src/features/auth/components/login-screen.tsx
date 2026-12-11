import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Pressable,
  Text,
  TextInput,
  type TextInputInstance,
  View,
} from "react-native";

import Svg, { Circle, Path } from "react-native-svg";

import { Button } from "@/shared/components";
import { useTokens } from "@/styles/tokens";

import { useLogin } from "../hooks/use-login";
import { LoginHeader } from "./login-logo";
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
  const [showPassword, setShowPassword] = useState(false);
  const { inkMuted } = useTokens();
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
      header={(progress) => <LoginHeader progress={progress} />}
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
      <View testID="login-fields" className="gap-5">
        <View className="gap-2">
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
        <View className="gap-2">
          <Text className="font-display-semibold text-[13px] leading-4 text-ink">
            Senha
          </Text>
          <View className="justify-center">
            <TextInput
              ref={passwordInput}
              accessibilityLabel="Senha"
              autoCapitalize="none"
              autoComplete="current-password"
              autoCorrect={false}
              className={`${fieldStyle} pr-14`}
              editable={!isSubmitting}
              onChangeText={setPassword}
              onSubmitEditing={submitForm}
              returnKeyType="go"
              secureTextEntry={!showPassword}
              value={password}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                showPassword ? "Ocultar senha" : "Mostrar senha"
              }
              hitSlop={4}
              onPress={() => setShowPassword((shown) => !shown)}
              className="absolute right-1 min-h-11 min-w-11 items-center justify-center rounded-md active:bg-surface-alt"
            >
              <Svg
                width={22}
                height={22}
                viewBox="0 0 24 24"
                fill="none"
                stroke={inkMuted}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <Circle cx={12} cy={12} r={3} />
                {showPassword ? <Path d="M3 3l18 18" /> : null}
              </Svg>
            </Pressable>
          </View>
        </View>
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
