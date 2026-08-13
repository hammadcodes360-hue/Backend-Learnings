export default function AuthLogo() {
  return (
    <div
      className="relative flex h-[52px] w-[52px] items-center justify-center rounded-xl overflow-hidden"
      style={{ backgroundColor: '#16161f' }}
    >
      {/* Dotted texture overlay */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '6px 6px',
        }}
      />

      {/* Border */}
      <div className="absolute inset-0 rounded-xl border border-axes-btnBorder" />

      {/* S Logo */}
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10"
      >
        <path
          d="M18.5 8.5C18.5 6.5 16.5 5 14 5H10V8H13.5C14.6 8 15.5 8.7 15.5 9.75C15.5 10.8 14.6 11.5 13.5 11.5H10V15H14.5C16.5 15 18.5 13.5 18.5 11.5M7.5 17.5C7.5 19.5 9.5 21 12 21H16V18H12.5C11.4 18 10.5 17.3 10.5 16.25C10.5 15.2 11.4 14.5 12.5 14.5H16V11H11.5C9.5 11 7.5 12.5 7.5 14.5"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
