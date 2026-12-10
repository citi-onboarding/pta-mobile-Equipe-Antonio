import {
  type ComponentRef,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AccessibilityInfo,
  findNodeHandle,
  Platform,
  Linking,
  Modal,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { Button } from "@/shared/components";
import { canCopyText, copyText } from "@/shared/utils";
import { ThemeSchemeContext, themeVars } from "@/styles/theme";
import tokens from "@/styles/tokens";

import { firstNameOf, whatsAppLink } from "../message-to-seller";

// The forwarded mark lives only in the list's state and is set when WhatsApp
// opens, not when the message is sent, so the note promises no record.
const NOTE =
  "O app não envia nem guarda nada. Você revisa e envia pelo seu WhatsApp; a marca de encaminhado vale só enquanto esta lista estiver aberta.";

/**
 * The review dialog for the message to a seller: an editable text, opened in
 * WhatsApp with no contact chosen, or copied. The app never sends anything.
 */
export function MessageDialog({
  seller,
  initialMessage,
  onForward,
  onClose,
}: {
  seller: string;
  initialMessage: string;
  /** The manager took the message to WhatsApp: the customers are forwarded. */
  onForward: () => void;
  onClose: () => void;
}) {
  const scheme = useContext(ThemeSchemeContext) ?? "light";
  const [message, setMessage] = useState(initialMessage);
  const [status, setStatus] = useState<string | null>(null);
  const title = useRef<ComponentRef<typeof Text>>(null);
  const name = firstNameOf(seller);

  // The dialog takes the focus when it opens, on the screen reader.
  useEffect(() => {
    // `findNodeHandle` does not exist on web, where the modal keeps its own focus.
    if (Platform.OS === "web") return;
    const handle = title.current ? findNodeHandle(title.current) : null;
    if (handle) AccessibilityInfo.setAccessibilityFocus(handle);
  }, []);

  const say = (text: string) => {
    setStatus(text);
    AccessibilityInfo.announceForAccessibility(text);
  };

  const openWhatsApp = async () => {
    try {
      await Linking.openURL(whatsAppLink(message));
    } catch {
      say("Não foi possível abrir o WhatsApp.");
      return;
    }
    onForward();
    onClose();
  };

  // On a phone the share sheet stands in for the clipboard, and its answer
  // does not tell whether anything was sent, so the notice claims nothing.
  const copyLabel = canCopyText() ? "Copiar texto" : "Compartilhar texto";
  const copy = async () => {
    const result = await copyText(message);
    say(
      result === "copied"
        ? "Texto copiado."
        : result === "offered"
          ? "Escolha onde colar ou enviar."
          : "Não foi possível copiar.",
    );
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View
        testID="message-dialog"
        accessibilityViewIsModal
        style={[
          themeVars[scheme],
          { backgroundColor: tokens.managerShell.veil },
        ]}
        className="flex-1 items-center justify-center px-5"
      >
        <ScrollView
          className="max-h-[90%] w-full max-w-md grow-0 rounded-xl border border-line bg-surface"
          contentContainerClassName="gap-3 p-5"
          keyboardShouldPersistTaps="handled"
        >
          <Text
            ref={title}
            accessible
            accessibilityRole="header"
            className="font-display text-xl text-ink"
          >
            {`Mensagem para ${name}`}
          </Text>
          <Text className="font-display-semibold text-sm text-azul">
            Revise o texto antes de enviar
          </Text>
          <TextInput
            multiline
            value={message}
            onChangeText={setMessage}
            accessibilityLabel={`Mensagem para ${name}`}
            textAlignVertical="top"
            className="h-44 rounded-md border border-line bg-surface-alt p-3 font-sans text-sm text-ink"
          />
          <Text className="font-sans text-[13px] text-ink-muted">{NOTE}</Text>
          {status ? (
            <Text
              accessibilityLiveRegion="polite"
              className="font-sans text-sm text-ink"
            >
              {status}
            </Text>
          ) : null}
          <Button
            label="Abrir no WhatsApp"
            accessibilityLabel="Abrir no WhatsApp"
            onPress={openWhatsApp}
          />
          <Button
            label={copyLabel}
            accessibilityLabel={copyLabel}
            variant="secondary"
            onPress={copy}
          />
          <Button
            label="Cancelar"
            accessibilityLabel="Cancelar"
            variant="ghost"
            onPress={onClose}
          />
        </ScrollView>
      </View>
    </Modal>
  );
}
