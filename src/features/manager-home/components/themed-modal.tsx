import { type ReactNode, useContext } from "react";
import { Modal, View, type ViewProps } from "react-native";

import { ThemeSchemeContext, themeVars } from "@/styles/theme";
import tokens from "@/styles/tokens";

/**
 * A veiled modal in the app's colors. A modal renders outside the themed root,
 * so its content has to set them itself.
 */
export function ThemedModal({
  onClose,
  style,
  children,
  ...view
}: ViewProps & { onClose: () => void; children: ReactNode }) {
  const scheme = useContext(ThemeSchemeContext) ?? "light";

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View
        {...view}
        style={[
          themeVars[scheme],
          { backgroundColor: tokens.managerShell.veil },
          style,
        ]}
      >
        {children}
      </View>
    </Modal>
  );
}
