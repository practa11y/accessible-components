import {
  useCallback,
  useId,
  useMemo,
  useState,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type LiHTMLAttributes,
} from "react";

export interface ComboboxItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface UseComboboxOptions {
  items: ComboboxItem[];
  /** Called when the user commits a value with Enter or a pointer click. */
  onSelect?: (item: ComboboxItem) => void;
  defaultInputValue?: string;
}

export interface UseComboboxResult {
  open: boolean;
  inputValue: string;
  filteredItems: ComboboxItem[];
  activeId: string | undefined;
  selectedItem: ComboboxItem | undefined;
  statusMessage: string;
  inputProps: InputHTMLAttributes<HTMLInputElement> & {
    role: "combobox";
    "aria-autocomplete": "list";
    "aria-expanded": boolean;
    "aria-controls": string;
    "aria-activedescendant"?: string;
    "aria-haspopup": "listbox";
  };
  listboxProps: HTMLAttributes<HTMLUListElement> & {
    role: "listbox";
    id: string;
    hidden: boolean;
  };
  getOptionProps: (
    item: ComboboxItem,
    index: number,
  ) => LiHTMLAttributes<HTMLLIElement> & {
    role: "option";
    id: string;
    "aria-selected": boolean;
    "aria-disabled"?: boolean;
  };
  statusProps: HTMLAttributes<HTMLDivElement> & {
    role: "status";
    "aria-live": "polite";
  };
}

/**
 * Headless editable combobox with list autocomplete.
 *
 * Focus stays on the input. The active option is exposed with
 * `aria-activedescendant`. Do not move DOM focus into the listbox.
 *
 * Pitfall: `Home` and `End` move the text caret when the popup is closed.
 * When the popup is open they move the active option, matching this library's
 * documented keyboard matrix.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
 */
export function useCombobox({
  items,
  onSelect,
  defaultInputValue = "",
}: UseComboboxOptions): UseComboboxResult {
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const [inputValue, setInputValue] = useState(defaultInputValue);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selectedItem, setSelectedItem] = useState<ComboboxItem | undefined>();

  const filteredItems = useMemo(() => {
    const query = inputValue.trim().toLowerCase();
    if (!query) {
      return items.filter((item) => !item.disabled);
    }
    return items.filter(
      (item) => !item.disabled && item.label.toLowerCase().includes(query),
    );
  }, [inputValue, items]);

  const optionId = useCallback((item: ComboboxItem) => `${baseId}-option-${item.id}`, [baseId]);
  const activeItem = activeIndex >= 0 ? filteredItems[activeIndex] : undefined;
  const activeId = open && activeItem ? optionId(activeItem) : undefined;

  const statusMessage = open
    ? filteredItems.length === 1
      ? "1 result available"
      : `${filteredItems.length} results available`
    : "";

  const commit = useCallback(
    (item: ComboboxItem) => {
      setSelectedItem(item);
      setInputValue(item.label);
      setOpen(false);
      setActiveIndex(-1);
      onSelect?.(item);
    },
    [onSelect],
  );

  const moveActive = useCallback(
    (nextIndex: number) => {
      if (filteredItems.length === 0) {
        setActiveIndex(-1);
        return;
      }
      const bounded = (nextIndex + filteredItems.length) % filteredItems.length;
      setActiveIndex(bounded);
    },
    [filteredItems.length],
  );

  const onInputKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActiveIndex(filteredItems.length > 0 ? 0 : -1);
          return;
        }
        moveActive(activeIndex + 1);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActiveIndex(filteredItems.length > 0 ? filteredItems.length - 1 : -1);
          return;
        }
        moveActive(activeIndex <= 0 ? filteredItems.length - 1 : activeIndex - 1);
        return;
      }
      if (event.key === "Home" && open) {
        event.preventDefault();
        moveActive(0);
        return;
      }
      if (event.key === "End" && open) {
        event.preventDefault();
        moveActive(filteredItems.length - 1);
        return;
      }
      if (event.key === "Enter" && open && activeItem) {
        event.preventDefault();
        commit(activeItem);
        return;
      }
      if (event.key === "Escape") {
        if (open) {
          event.preventDefault();
          setOpen(false);
          setActiveIndex(-1);
        }
      }
    },
    [activeIndex, activeItem, commit, filteredItems.length, moveActive, open],
  );

  return {
    open,
    inputValue,
    filteredItems,
    activeId,
    selectedItem,
    statusMessage,
    inputProps: {
      role: "combobox",
      "aria-autocomplete": "list",
      "aria-expanded": open,
      "aria-controls": listboxId,
      "aria-activedescendant": activeId,
      "aria-haspopup": "listbox",
      autoComplete: "off",
      value: inputValue,
      onChange: (event) => {
        setInputValue(event.target.value);
        setOpen(true);
        setActiveIndex(0);
      },
      onKeyDown: onInputKeyDown,
      onBlur: () => {
        window.setTimeout(() => {
          setOpen(false);
          setActiveIndex(-1);
        }, 120);
      },
    },
    listboxProps: {
      role: "listbox",
      id: listboxId,
      hidden: !open,
    },
    getOptionProps: (item, index) => ({
      role: "option",
      id: optionId(item),
      "aria-selected": selectedItem?.id === item.id,
      "data-active": activeIndex === index ? "true" : undefined,
      "aria-disabled": item.disabled ? true : undefined,
      onMouseDown: (event) => {
        event.preventDefault();
      },
      onClick: () => {
        if (!item.disabled) {
          commit(item);
        }
      },
    }),
    statusProps: {
      role: "status",
      "aria-live": "polite",
    },
  };
}
