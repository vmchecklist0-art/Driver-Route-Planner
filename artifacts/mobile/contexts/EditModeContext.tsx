import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const EDIT_MODE_KEY = "@driver-route-planner/editMode";

type EditModeContextValue = {
  editMode: boolean;
  setEditMode: (value: boolean) => void;
};

const EditModeContext = createContext<EditModeContextValue | undefined>(undefined);

export function EditModeProvider({ children }: { children: React.ReactNode }) {
  const [editMode, setEditModeState] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(EDIT_MODE_KEY).then((value) => {
      if (value === "true") setEditModeState(true);
    });
  }, []);

  const setEditMode = (value: boolean) => {
    setEditModeState(value);
    AsyncStorage.setItem(EDIT_MODE_KEY, value ? "true" : "false").catch(() => undefined);
  };

  const ctx = useMemo(() => ({ editMode, setEditMode }), [editMode]);

  return <EditModeContext.Provider value={ctx}>{children}</EditModeContext.Provider>;
}

export function useEditMode() {
  const ctx = useContext(EditModeContext);
  if (!ctx) throw new Error("useEditMode must be used within EditModeProvider");
  return ctx;
}
