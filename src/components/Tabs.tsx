import { createContext, useContext, type ReactNode } from "react";
import {
  useTabs,
  type TabsActivationMode,
  type TabsOrientation,
  type UseTabsResult,
} from "../hooks/useTabs";

const TabsContext = createContext<UseTabsResult | null>(null);

function useTabsContext(component: string): UseTabsResult {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error(`${component} must be used within <Tabs>.`);
  }
  return context;
}

export interface TabsProps {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  activationMode?: TabsActivationMode;
  orientation?: TabsOrientation;
  children: ReactNode;
  className?: string;
}

/**
 * Styled tabs supporting automatic and manual activation.
 */
export function Tabs({
  defaultValue,
  value,
  onValueChange,
  activationMode = "automatic",
  orientation = "horizontal",
  children,
  className,
}: TabsProps) {
  const tabs = useTabs({ defaultValue, value, onValueChange, activationMode, orientation });

  return (
    <TabsContext.Provider value={tabs}>
      <div className={["p11y-tabs", className].filter(Boolean).join(" ")}>{children}</div>
    </TabsContext.Provider>
  );
}

function TabsList({
  children,
  ...aria
}: {
  children: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}) {
  const tabs = useTabsContext("Tabs.List");
  return (
    <div className="p11y-tabs__list" {...tabs.listProps} {...aria}>
      {children}
    </div>
  );
}

function TabsTab({
  value,
  children,
  disabled = false,
}: {
  value: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  const tabs = useTabsContext("Tabs.Tab");
  return (
    <button className="p11y-tabs__tab" {...tabs.getTabProps(value, disabled)}>
      {children}
    </button>
  );
}

function TabsPanel({ value, children }: { value: string; children: ReactNode }) {
  const tabs = useTabsContext("Tabs.Panel");
  return (
    <div className="p11y-tabs__panel" {...tabs.getPanelProps(value)}>
      {children}
    </div>
  );
}

Tabs.List = TabsList;
Tabs.Tab = TabsTab;
Tabs.Panel = TabsPanel;
