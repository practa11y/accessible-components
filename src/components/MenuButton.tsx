import { useMenuButton, type MenuItem } from "../hooks/useMenuButton";

export interface MenuButtonProps {
  label: string;
  items: MenuItem[];
  className?: string;
}

/**
 * Styled menu button with roving tabindex, typeahead, and focus restoration.
 */
export function MenuButton({ label, items, className }: MenuButtonProps) {
  const menu = useMenuButton({ items });

  return (
    <div className={["p11y-menu", className].filter(Boolean).join(" ")}>
      <button className="p11y-button p11y-menu__button" {...menu.buttonProps}>
        {label}
      </button>
      <div className="p11y-menu__list" aria-label={label} {...menu.menuProps}>
        {items.map((item, index) => (
          <div key={item.id} className="p11y-menu__item" {...menu.getItemProps(item, index)}>
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
