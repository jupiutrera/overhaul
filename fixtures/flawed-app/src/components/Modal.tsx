import { useEffect } from 'react'

interface ModalProps {
  title: string
  message: string
  onYes: () => void
  onNo: () => void
}

export default function Modal({ title, message, onYes, onNo }: ModalProps) {
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3 className="modal-title">{title}</h3>
        <p className="modal-text">{message}</p>
        <div className="modal-actions">
          <button className="btn btn-danger" autoFocus onClick={onYes}>
            Yes
          </button>
          <button className="btn btn-primary" onClick={onNo}>
            No
          </button>
        </div>
      </div>
    </div>
  )
}
