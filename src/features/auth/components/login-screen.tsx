import { useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";

import { Button } from "@/shared/components";

import { useLogin } from "../hooks/use-login";
import { AuthFrame } from "./auth-frame";

const fieldStyle =
  "min-h-12 rounded-md border border-brand-dark px-3 py-2 font-sans text-base text-ink";

export function LoginScreen({
  onSignIn,
}: {
  onSignIn: (token: string) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const passwordInput = useRef<TextInput>(null);
  const { status, error, submit } = useLogin(onSignIn);
  const isSubmitting = status === "submitting";

  function submitForm() {
    void submit({ email, password }).then((outcome) => {
      if (outcome === "manager-required") {
        setEmail("");
        setPassword("");
      }
    });
  }

  return (
    <AuthFrame>
      <View className="gap-1">
        <Text className="font-medium text-base text-brand-dark">DistriLux</Text>
        <Text
          accessibilityRole="header"
          className="font-semibold text-2xl text-ink"
        >
          Entrar
        </Text>
        <Text className="font-sans text-base text-ink-muted">
          Use o mesmo e-mail e senha do portal.
        </Text>
      </View>
      <View className="gap-1">
        <Text className="font-medium text-base text-ink">E-mail</Text>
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
        <Text className="font-medium text-base text-ink">Senha</Text>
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
          accessibilityLiveRegion="polite"
          className="font-sans text-base text-danger"
        >
          {error}
        </Text>
      ) : null}
      {isSubmitting ? (
        <Text
          accessibilityLiveRegion="polite"
          className="font-sans text-sm text-ink-muted"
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
    </AuthFrame>
  );
}
