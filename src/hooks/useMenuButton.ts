import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type RefAttributes,
  type RefObject,
} from "react";
import { createTypeahead, matchTypeahead } from "../utils/typeahead";

export interface MenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface UseMenuButtonOptions {
  items: MenuItem[];
}

export interface UseMenuButtonResult {
  open: boolean;
  activeIndex: number;
  buttonRef: RefObject<HTMLButtonElement | null>;
  menuRef: RefObject<HTMLDivElement | null>;
  buttonProps: ButtonHTMLAttributes<HTMLButtonElement> &
    RefAttributes<HTMLButtonElement> & {
      "aria-haspopup": "menu";
      "aria-expanded": boolean;
      "aria-controls": string;
    };
  menuProps: HTMLAttributes<HTMLDivElement> &
    RefAttributes<HTMLDivElement> & {
      role: "menu";
      id: string;
      hidden: boolean;
      tabIndex: -1;
    };
  getItemProps: (
    item: MenuItem,
    index: number,
  ) => HTMLAttributes<HTMLDivElement> & {
    role: "menuitem";
    id: string;
    tabIndex: number;
    "aria-disabled"?: boolean;
  };
}

/**
 * Headless menu button following the APG menu button pattern.
 *
 * Opening with ArrowDown or Enter focuses the first item. ArrowUp focuses the
 * last item. Escape closes the menu and returns focus to the button.
 *
 * Pitfall: menu items use roving `tabindex`. Do not leave every item in the
 * tab order, and do not use `role="menu"` for site navigation.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
 */
export function useMenuButton({ items }: UseMenuButtonOptions): UseMenuButtonResult {
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const typeahead = useRef(createTypeahead());
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const enabledIndexes = useMemo(
    () => items.map((item, index) => (item.disabled ? -1 : index)).filter((index) => index >= 0),
    [items],
  );

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    typeahead.current.reset();
    if (restoreFocus) {
      buttonRef.current?.focus();
    }
  }, []);

  const openMenu = useCallback(
    (index: number) => {
      const fallback = enabledIndexes[0] ?? 0;
      setActiveIndex(index >= 0 ? index : fallback);
      setOpen(true);
    },
    [enabledIndexes],
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    const item = menuRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    item?.focus();
  }, [open, activeIndex]);

  const move = useCallback(
    (direction: 1 | -1) => {
      if (enabledIndexes.length === 0) {
        return;
      }
      const currentPos = enabledIndexes.indexOf(activeIndex);
      const nextPos =
        currentPos < 0
          ? 0
          : (currentPos + direction + enabledIndexes.length) % enabledIndexes.length;
      setActiveIndex(enabledIndexes[nextPos] ?? 0);
    },
    [activeIndex, enabledIndexes],
  );

  const activate = useCallback(
    (item: MenuItem) => {
      if (item.disabled) {
        return;
      }
      item.onSelect?.();
      close(true);
    },
    [close],
  );

  const onButtonKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMenu(enabledIndexes[0] ?? 0);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        openMenu(enabledIndexes[enabledIndexes.length - 1] ?? 0);
      }
    },
    [enabledIndexes, openMenu],
  );

  const onMenuKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
        return;
      }
      if (event.key === "Tab") {
        close(false);
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        move(1);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        move(-1);
        return;
      }
      if (event.key === "Home") {
        event.preventDefault();
        setActiveIndex(enabledIndexes[0] ?? 0);
        return;
      }
      if (event.key === "End") {
        event.preventDefault();
        setActiveIndex(enabledIndexes[enabledIndexes.length - 1] ?? 0);
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const item = items[activeIndex];
        if (item) {
          activate(item);
        }
        return;
      }
      if (event.key.length === 1 && /\S/.test(event.key)) {
        const query = typeahead.current.push(event.key);
        const match = matchTypeahead(items, query, (item) => item.label, activeIndex);
        if (match >= 0 && !items[match]?.disabled) {
          setActiveIndex(match);
        }
      }
    },
    [activate, activeIndex, close, enabledIndexes, items, move],
  );

  return {
    open,
    activeIndex,
    buttonRef,
    menuRef,
    buttonProps: {
      type: "button",
      ref: buttonRef,
      "aria-haspopup": "menu",
      "aria-expanded": open,
      "aria-controls": menuId,
      onClick: () => {
        if (open) {
          close(true);
        } else {
          openMenu(enabledIndexes[0] ?? 0);
        }
      },
      onKeyDown: onButtonKeyDown,
    },
    menuProps: {
      ref: menuRef,
      role: "menu",
      id: menuId,
      hidden: !open,
      tabIndex: -1,
      onKeyDown: onMenuKeyDown,
    },
    getItemProps: (item, index) => ({
      role: "menuitem",
      id: `${menuId}-${item.id}`,
      tabIndex: open && index === activeIndex ? 0 : -1,
      "aria-disabled": item.disabled ? true : undefined,
      "data-index": index,
      onClick: () => activate(item),
      onMouseEnter: () => {
        if (!item.disabled) {
          setActiveIndex(index);
        }
      },
    }),
  };
}
