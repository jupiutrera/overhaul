import { useState } from 'react'
import type { ReactNode } from 'react'

export default function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  const [show, setShow] = useState(false)

  return (
    <span
      className="tooltip-wrap"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && <span className="tooltip">{text}</span>}
    </span>
  )
}
