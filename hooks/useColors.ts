import { useTheme } from "@/contexts/ThemeContext";
import colors from "@/constants/colors";

export function useColors() {
  const { themeMode } = useTheme();
  const palette =
    themeMode === "dark" && "dark" in colors
      ? colors.dark
      : colors.light;
  return { ...palette, radius: colors.radius };
}
