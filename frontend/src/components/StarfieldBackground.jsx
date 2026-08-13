import { useMemo } from 'react'

function seededRandom(seed) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

export default function StarfieldBackground() {
  const { dots, gridLines } = useMemo(() => {
    const rand = seededRandom(42)

    const dots = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      x: rand() * 100,
      y: rand() * 100,
      size: 1 + rand() * 2,
      opacity: 0.08 + rand() * 0.42,
    }))

    const gridLines = [
      { id: 0, y: 28 + rand() * 5 },
      { id: 1, y: 52 + rand() * 5 },
      { id: 2, y: 74 + rand() * 5 },
    ]

    return { dots, gridLines }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 bg-axes-page">
      {dots.map((dot) => (
        <div
          key={dot.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${dot.x}%`,
            top: `${dot.y}%`,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            opacity: dot.opacity,
          }}
        />
      ))}

      {gridLines.map((line) => (
        <div
          key={line.id}
          className="absolute left-0 right-0"
          style={{
            top: `${line.y}%`,
            height: '1px',
            opacity: 0.04,
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 2px, transparent 2px, transparent 8px)',
          }}
        />
      ))}
    </div>
  )
}
