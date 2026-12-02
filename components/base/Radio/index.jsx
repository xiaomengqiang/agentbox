import React from 'react';
import './index.css';

/** Native radio semantics with shared theme tokens and a 24px control. */
export default function Radio({name,value,checked,onChange,label,description,disabled=false}) {
  return <label className={'ab-radio'+(disabled?' is-disabled':'')}>
    <span className="ab-radio-control"><input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={()=>onChange?.(value)}/><span className="ab-radio-ring" aria-hidden="true"/></span>
    <span className="ab-radio-copy"><span className="ab-radio-label">{label}</span>{description&&<span className="ab-radio-description">{description}</span>}</span>
  </label>;
}
