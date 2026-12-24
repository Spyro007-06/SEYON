import { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import styles from './admin.module.css'

/** A photo slot that takes a dropped photo (computer) or opens the photo picker when tapped (phone) */
export function PhotoDrop({
  preview,
  label,
  onPhoto,
  className = '',
}: {
  preview?: string
  label: string
  onPhoto: (file: File) => void
  className?: string
}) {
  const [over, setOver] = useState(false)
  return (
    <label
      className={`${styles.drop} ${over ? styles.dropOver : ''} ${className}`}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        const file = e.dataTransfer.files[0]
        if (file) onPhoto(file)
      }}
    >
      {preview && <img src={preview} alt="" />}
      <span className={styles.dropLabel}>
        <ImagePlus size={20} strokeWidth={1.5} aria-hidden="true" />
        {label}
      </span>
      <input
        type="file"
        accept="image/*"
        className="visually-hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onPhoto(file)
          e.target.value = '' // so choosing the same photo again still counts
        }}
      />
    </label>
  )
}
