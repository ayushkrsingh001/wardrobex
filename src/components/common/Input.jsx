/**
 * Input Component
 * Elegant floating label input with validation states and icons.
 */
import { useState } from 'react';
import './Input.css';

export default function Input({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  icon,
  error,
  helperText,
  required = false,
  disabled = false,
  multiline = false,
  rows = 4,
  className = '',
  id,
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = value && value.length > 0;
  const inputId = id || `input-${label?.toLowerCase().replace(/\s+/g, '-')}`;

  const InputTag = multiline ? 'textarea' : 'input';

  return (
    <div className={`input-wrapper ${focused ? 'focused' : ''} ${hasValue ? 'has-value' : ''} ${error ? 'has-error' : ''} ${disabled ? 'disabled' : ''} ${className}`}>
      {icon && <span className="input-icon">{icon}</span>}
      <InputTag
        id={inputId}
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={focused ? placeholder : ' '}
        disabled={disabled}
        required={required}
        className={`input-field ${icon ? 'has-icon' : ''} ${multiline ? 'input-textarea' : ''}`}
        rows={multiline ? rows : undefined}
        {...props}
      />
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
          {required && <span className="input-required">*</span>}
        </label>
      )}
      {(error || helperText) && (
        <span className={`input-helper ${error ? 'error' : ''}`}>
          {error || helperText}
        </span>
      )}
    </div>
  );
}
