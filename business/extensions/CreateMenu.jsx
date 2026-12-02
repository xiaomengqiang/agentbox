import { useState, useRef, useEffect } from "react";
import DropdownButton from "../../components/base/DropdownButton/index.jsx";
import MenuItem from "../../components/base/MenuItem/index.jsx";
import { Icon } from "../../components/base/Icon/index.jsx";

export default function PluginCreateMenu({ onSelect }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  function close() { setOpen(false); root.current?.querySelector('.dropdown-btn')?.focus(); }
  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!root.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    root.current?.querySelector('.plugins-create__popup button')?.focus();
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return <div className="plugins-create" ref={root} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }} onKeyDown={event => {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    if (open && ['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      event.preventDefault();
      const buttons = Array.from(root.current.querySelectorAll('.plugins-create__popup button'));
      const index = buttons.indexOf(document.activeElement);
      buttons[event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus();
    }
  }}>
    <DropdownButton size="large" aria-label="创建" aria-expanded={open} aria-controls="plugins-create-options" onClick={() => setOpen(value => !value)}>创建</DropdownButton>
    {open && <div id="plugins-create-options" className="plugins-create__popup" aria-label="创建扩展">
      <MenuItem size="medium" dropdownIcon={false} leadingIcon trailingIcon={false} newChatAction={false} items={[
        {id:'chat',label:'通过对话创建',icon:<Icon name="message-circle" size={16} strokeWidth={1.5}/>},
        {id:'manual',label:'手动创建',icon:<Icon name="square-pen" size={16} strokeWidth={1.5}/>}
      ]} onSelect={item => { close(); onSelect?.(item); }}/>
    </div>}
  </div>;
}
