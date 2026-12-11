import { usePathname, useRouter } from "expo-router";
import {
  useContext,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  AccessibilityInfo,
  findNodeHandle,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  SlideInLeft,
} from "react-native-reanimated";
import {
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import { useAppearancePreference } from "@/providers/theme-provider";
import { Button, Logo } from "@/shared/components";
import { useWebExitGuard } from "@/shared/hooks";
import { ThemeSchemeContext, themeVars } from "@/styles/theme";
import tokens, { useTokens } from "@/styles/tokens";

import { useLogout } from "../hooks/use-logout";
import { DrawerBackground } from "./drawer-background";

// Only the screens that read the portal are in the menu. The example boards
// (orders, customers, triage and contracts) stay in the code, out of the menu,
// until each one reads its API.
const destinations = [
  {
    label: "Painel",
    href: "/",
    icon: "M3 3v16a2 2 0 0 0 2 2h16 M18 17V9 M13 17V5 M8 17v-3",
  },
  {
    label: "Clientes em risco",
    href: "/churn-risk",
    icon: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
  },
] as const;
// Boards whose content is entirely illustrative today, still reachable by their
// address. The overview and the at-risk list show portal figures and must never
// be labeled as a simulation.
const simulated: readonly string[] = [
  "/pedidos",
  "/clientes",
  "/triagem",
  "/contratos",
];
const appearances = [
  { label: "Sistema", value: "system", icon: "M3 4h18v13H3z M8 21h8m-4-4v4" },
  {
    label: "Claro",
    value: "light",
    icon: "M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
  },
  {
    label: "Escuro",
    value: "dark",
    icon: "M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z",
  },
] as const;
const labelStyle = "font-display-semibold text-ink-muted";

function focusControl(control: ComponentRef<typeof View> | null) {
  if (!control) return;
  if (Platform.OS === "web") {
    control.focus();
  } else {
    const node = findNodeHandle(control);
    if (node != null) AccessibilityInfo.setAccessibilityFocus(node);
  }
}

function MenuIcon({ path, active }: { path: string; active?: boolean }) {
  const { inkMuted, ink } = useTokens();
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
      <Path
        d={path}
        stroke={active ? ink : inkMuted}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

function AccentLine() {
  const { azul } = useTokens();
  return (
    <View pointerEvents="none" className="absolute inset-x-0 bottom-0 h-0.5">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="header-line" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={azul} />
            <Stop offset="0.45" stopColor={azul} stopOpacity={0.45} />
            <Stop offset="0.9" stopColor={azul} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#header-line)" />
      </Svg>
    </View>
  );
}

export function ManagerShell({
  children,
  onSignOut,
}: {
  children: ReactNode;
  onSignOut: (revoke: () => Promise<void>) => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const scheme = useContext(ThemeSchemeContext) ?? "light";
  const colors = useTokens();
  const shell = tokens.managerShell;
  const palette = shell[scheme];
  const { preference, select } = useAppearancePreference();
  const [open, setOpen] = useState(false);
  const [accountExpanded, setAccountExpanded] = useState(false);
  const opener = useRef<ComponentRef<typeof View>>(null);
  const closer = useRef<ComponentRef<typeof View>>(null);
  const path = usePathname();
  const route = path.startsWith("/clientes/") ? "/clientes" : path;
  const router = useRouter();
  const { submit, signingOut } = useLogout(onSignOut);
  const exitGuard = useWebExitGuard(true);

  function close(restoreFocus = true) {
    if (signingOut) return;
    setOpen(false);
    setAccountExpanded(false);
    if (restoreFocus) requestAnimationFrame(() => focusControl(opener.current));
  }

  return (
    <View className="flex-1 bg-surface">
      <View
        className="flex-1"
        aria-hidden={open || undefined}
        accessibilityElementsHidden={open}
        importantForAccessibility={open ? "no-hide-descendants" : "auto"}
      >
        <View
          className="flex-row items-center gap-3 px-4 pb-2"
          style={{
            paddingTop: insets.top + 8,
            marginLeft: insets.left,
            marginRight: insets.right,
            backgroundColor: palette.surface,
          }}
        >
          <Pressable
            ref={opener}
            accessibilityRole="button"
            accessibilityLabel="Abrir menu"
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(true)}
            className="h-12 w-12 items-center justify-center"
          >
            <View className="h-10 w-10 items-center justify-center rounded-md border border-line-forte">
              <MenuIcon path="M4 6h16M4 12h16M4 18h16" />
            </View>
          </Pressable>
          <Logo width={128} />
          <View className="ml-auto flex-row items-center gap-2">
            {simulated.includes(route) ? (
              <View className="rounded-full border border-dashed border-line-forte px-2 py-0.5">
                <Text className="font-sans text-xs text-ink-muted">
                  Simulação
                </Text>
              </View>
            ) : null}
            <View
              accessible
              accessibilityLabel="Gerência"
              className="h-8 w-8 items-center justify-center rounded-full border border-line bg-surface-raised"
            >
              <Text className="font-display text-sm text-azul">G</Text>
            </View>
          </View>
          <AccentLine />
        </View>
        <SafeAreaInsetsContext.Provider value={{ ...insets, top: 0 }}>
          {children}
        </SafeAreaInsetsContext.Provider>
      </View>
      <Modal
        testID="manager-menu-modal"
        transparent
        visible={open}
        animationType="none"
        onRequestClose={() => close()}
        onShow={() => {
          requestAnimationFrame(() => focusControl(closer.current));
        }}
      >
        <View className="flex-1" style={themeVars[scheme]}>
          <Animated.View
            entering={FadeIn.duration(shell.veilDuration).reduceMotion(
              ReduceMotion.System,
            )}
            style={[StyleSheet.absoluteFill, { backgroundColor: shell.veil }]}
          >
            <Pressable
              testID="manager-menu-backdrop"
              accessible={false}
              importantForAccessibility="no"
              className="flex-1"
              onPress={() => close()}
            />
          </Animated.View>
          <Animated.View
            accessibilityLabel="Menu"
            accessibilityViewIsModal
            entering={SlideInLeft.duration(shell.drawerDuration)
              .easing(Easing.bezier(0.2, 0.8, 0.2, 1))
              .reduceMotion(ReduceMotion.System)}
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.line,
              height: "100%",
              width: 284,
              maxWidth: "100%",
              overflow: "hidden",
              borderRightWidth: 1,
              borderTopRightRadius: shell.drawerRadius,
              borderBottomRightRadius: shell.drawerRadius,
              boxShadow: shell.shadow,
            }}
          >
            <DrawerBackground scheme={scheme} />
            <ScrollView
              contentContainerStyle={{
                flexGrow: 1,
                paddingTop: insets.top + 16,
                paddingBottom: insets.bottom + 16,
                paddingLeft: insets.left + 12,
                paddingRight: 12,
                gap: 4,
              }}
            >
              <View className="flex-row items-center justify-between pl-3">
                <Text
                  accessibilityRole="header"
                  className={labelStyle}
                  style={{
                    fontSize: shell.labelSize,
                    letterSpacing: shell.tracking,
                  }}
                >
                  MENU
                </Text>
                <Pressable
                  ref={closer}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar menu"
                  className="h-12 w-12 items-center justify-center"
                  disabled={signingOut}
                  onPress={() => close()}
                >
                  <MenuIcon path="m6 6 12 12M6 18 18 6" />
                </Pressable>
              </View>
              {destinations.map(({ label, href, icon }) => (
                <Pressable
                  key={href}
                  accessibilityRole="link"
                  accessibilityLabel={label}
                  accessibilityState={{ selected: route === href }}
                  disabled={signingOut}
                  className="min-h-12 flex-row items-center gap-3 px-3"
                  style={{
                    borderRadius: shell.rowRadius,
                    backgroundColor:
                      route === href ? palette.selected : undefined,
                    boxShadow:
                      route === href
                        ? shell.selectedEdge.replace("accent", colors.azul)
                        : undefined,
                  }}
                  onPress={() => {
                    if (route === href) return close();
                    close(false);
                    if (href === "/") router.dismissTo("/");
                    else router.push(href);
                  }}
                >
                  <MenuIcon path={icon} active={route === href} />
                  <Text
                    className={
                      route === href ? "font-display text-ink" : labelStyle
                    }
                    style={{ fontSize: shell.itemSize }}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
              <View className="mt-auto gap-2 border-t border-line px-1 pt-3">
                <Text
                  testID="theme-caption"
                  aria-hidden
                  className={labelStyle}
                  style={{
                    fontSize: shell.labelSize,
                    letterSpacing: shell.tracking,
                    paddingLeft: 8,
                  }}
                >
                  TEMA
                </Text>
                <View
                  accessibilityRole="radiogroup"
                  accessibilityLabel="Tema"
                  className="flex-row gap-1 border border-line bg-surface p-1"
                  style={{ borderRadius: shell.trackRadius }}
                >
                  {appearances.map(({ label, value, icon }) => (
                    <Pressable
                      key={value}
                      accessibilityRole="radio"
                      accessibilityLabel={label}
                      accessibilityState={{ checked: preference === value }}
                      aria-checked={preference === value}
                      className={
                        preference === value
                          ? "min-h-14 flex-1 items-center justify-center gap-0.5 bg-surface-alt"
                          : "min-h-14 flex-1 items-center justify-center gap-0.5"
                      }
                      style={{ borderRadius: shell.rowRadius }}
                      onPress={() => select(value)}
                    >
                      <MenuIcon path={icon} active={preference === value} />
                      <Text
                        aria-hidden
                        className={
                          preference === value
                            ? "font-display text-ink"
                            : labelStyle
                        }
                        style={{ fontSize: shell.labelSize }}
                      >
                        {label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Gerência"
                  accessibilityState={{ expanded: accountExpanded }}
                  disabled={signingOut}
                  className="min-h-12 flex-row items-center gap-3 px-2"
                  onPress={() => setAccountExpanded(!accountExpanded)}
                >
                  <View
                    className="shrink-0 items-center justify-center rounded-full border border-line bg-surface-raised"
                    style={{ width: 36, height: 36 }}
                  >
                    <Text className="font-display text-sm text-azul">G</Text>
                  </View>
                  <Text
                    className="flex-1 font-display text-ink"
                    style={{ fontSize: shell.accountSize }}
                  >
                    Gerência
                  </Text>
                  <MenuIcon
                    path={accountExpanded ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"}
                  />
                </Pressable>
                {accountExpanded ? (
                  <View>
                    {signingOut ? (
                      <Text
                        accessibilityLiveRegion="polite"
                        className="font-medium text-ink-muted"
                      >
                        Saindo…
                      </Text>
                    ) : null}
                    <Button
                      variant="secondary"
                      label="Sair"
                      accessibilityLabel="Sair"
                      loading={signingOut}
                      onPress={() => void submit()}
                    />
                  </View>
                ) : null}
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
      {exitGuard.askingToLeave ? (
        <View
          testID="exit-notice"
          accessibilityLiveRegion="polite"
          className="absolute inset-x-4 gap-3 rounded-md border border-line-forte bg-surface-raised p-4"
          style={{ bottom: insets.bottom + 16 }}
        >
          <Text className="font-display-semibold text-base text-ink">
            Toque em voltar de novo para sair.
          </Text>
          <Text className="font-sans text-sm leading-5 text-ink-muted">
            Ao sair, será preciso entrar de novo com e-mail e senha.
          </Text>
          <View className="items-start">
            <Button
              variant="secondary"
              label="Continuar no app"
              accessibilityLabel="Continuar no app"
              onPress={exitGuard.stay}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}
