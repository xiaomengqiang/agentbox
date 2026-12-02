import { useState, useRef, useEffect } from "react";
import Button from "../../components/base/Button/index.jsx";
import DropdownButton from "../../components/base/DropdownButton/index.jsx";
import MenuItem from "../../components/base/MenuItem/index.jsx";
import { Icon } from "../../components/base/Icon/index.jsx";

export default function PluginDropdownMenu({ label, ariaLabel, items, activeId, onSelect, leadingIcon = true, triggerIconSize = 20, textTrigger, size = "medium" }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  function close() { setOpen(false); root.current?.querySelector('button')?.focus(); }
  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!root.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    root.current?.querySelector('.plugins-dropdown__popup button')?.focus();
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return <div className="plugins-dropdown" ref={root} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }} onKeyDown={event => {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    if (open && ['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      event.preventDefault();
      const buttons = Array.from(root.current.querySelectorAll('.plugins-dropdown__popup button'));
      const index = buttons.indexOf(document.activeElement);
      buttons[event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus();
    }
  }}>
    {textTrigger ? <Button variant="secondary" size="large" onClick={() => setOpen(value => !value)}>{textTrigger}</Button> : label ? <DropdownButton variant="secondary" size={size} dropdownIcon="chevron-down" aria-label={ariaLabel} aria-expanded={open} onClick={() => setOpen(value => !value)}>{label}</DropdownButton> : <button type="button" className="plugins-page__action" aria-label={ariaLabel} aria-expanded={open} data-tooltip="更多" onClick={() => setOpen(value => !value)}><Icon mask="../assets/icons/sidebar/more.svg" size={triggerIconSize}/></button>}
    {open && <div className="plugins-dropdown__popup" aria-label={ariaLabel}>
      {items.map(item => <MenuItem key={item.id} variant={item.variant || "default"} size="medium" dropdownIcon={false} className={item.dividerAfter ? "plugins-dropdown__section-end" : ""} leadingIcon={item.leadingIcon === undefined ? leadingIcon : item.leadingIcon} trailingIcon={false} newChatAction={false} activeId={activeId} items={[{...item, suffix: item.id === activeId ? <Icon name="check" size={16}/> : item.suffix}]} onSelect={selected => { if (!item.keepOpen) close(); onSelect?.(selected); }}/>)}
    </div>}
  </div>;
}
