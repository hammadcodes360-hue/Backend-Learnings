import { useState } from 'react'

export default function InputField({
  icon: Icon,
  iconColor = 'text-axes-accent',
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  name,
}) {
  const [focused, setFocused] = useState(false)

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-[13px] font-medium text-axes-textSubtitle">
          {label}
        </label>
      )}
      <div
        className={`
          relative flex items-center
          rounded-xl border
          bg-axes-btn
          h-12 px-4
          transition-all duration-200
          ${
            focused
              ? 'border-axes-accent/40'
              : error
              ? 'border-red-500/50'
              : 'border-axes-btnBorder hover:border-white/20'
          }
        `}
      >
        <input
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full bg-transparent text-[14px] text-axes-textPrimary placeholder-axes-textMuted outline-none"
        />
        {Icon && (
          <Icon
            size={18}
            className={`shrink-0 transition-colors duration-200 ${
              focused ? iconColor : 'text-axes-textMuted'
            }`}
          />
        )}
      </div>
      {error && (
        <p className="text-xs text-red-400 pl-1">{error}</p>
      )}
    </div>
  )
}
