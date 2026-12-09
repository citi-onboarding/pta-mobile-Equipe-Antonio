import { View } from "react-native";

import { GrowBar } from "@/shared/components";

import type { OverdueAge } from "../overdue-ages";
import { DECORATIVE } from "./decorative";

/** The older the range, the stronger the color. */
export const AGE_OPACITY = [0.4, 0.62, 0.82, 1];

/** One strip split by amount. The ranges are written out where it matters. */
export function AgeBar({
  ages,
  testID,
  className,
}: {
  ages: OverdueAge[];
  testID?: string;
  className: string;
}) {
  return (
    <GrowBar
      testID={testID}
      {...DECORATIVE}
      className={`flex-row gap-0.5 ${className}`}
    >
      {ages.map(({ label, cents }, index) =>
        cents > 0 ? (
          <View
            key={label}
            className="h-full rounded-sm bg-bad"
            style={{ flexGrow: cents, opacity: AGE_OPACITY[index] }}
          />
        ) : null,
      )}
    </GrowBar>
  );
}
