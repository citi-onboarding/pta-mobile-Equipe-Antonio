import { useRef, useState } from "react";

import { logout } from "../services/logout";

export function useLogout(
  signOut: (revoke: () => Promise<void>) => Promise<void>,
) {
  const [signingOut, setSigningOut] = useState(false);
  const pending = useRef(false);

  async function submit() {
    if (pending.current) return;
    pending.current = true;
    setSigningOut(true);
    try {
      await signOut(logout);
    } finally {
      pending.current = false;
      setSigningOut(false);
    }
  }

  return { signingOut, submit };
}
