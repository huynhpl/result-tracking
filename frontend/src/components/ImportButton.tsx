import { useRef, useState } from 'react'
import { importExcel, ImportResult } from '../services/import'

const MAX_SIZE = 5 * 1024 * 1024

interface Props {
  creditClassId?: string
  onComplete: (summary: ImportResult) => void
}

export default function ImportButton({ creditClassId, onComplete }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [clientError, setClientError] = useState('')

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setClientError('')

    if (file.size > MAX_SIZE) {
      setClientError('File vượt quá giới hạn 5 MB')
      return
    }
    if (!creditClassId) {
      setClientError('Vui lòng chọn lớp tín chỉ trước khi import')
      return
    }

    setLoading(true)
    try {
      const result = await importExcel(file, creditClassId)
      onComplete(result)
    } catch (err: unknown) {
      setClientError((err as Error).message)
    } finally {
      setLoading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div>
      <button
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        style={{ padding: '7px 16px', background: '#0891b2', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
      >
        {loading ? 'Đang import...' : 'Import Excel'}
      </button>
      <input ref={inputRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleFileChange} />
      {clientError && <div style={{ color: '#dc2626', marginTop: 4, fontSize: 13 }}>{clientError}</div>}
    </div>
  )
}
