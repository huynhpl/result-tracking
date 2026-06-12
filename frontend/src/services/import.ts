export interface ImportRejection {
  row: number
  studentCode: string | null
  errors: string[]
}

export interface ImportSummary {
  totalRows: number
  accepted: number
  rejected: number
}

export interface ImportResult {
  ok: boolean
  summary: ImportSummary
  rejections: ImportRejection[]
}

export async function importExcel(file: File, creditClassId: string): Promise<ImportResult> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('creditClassId', creditClassId)

  const res = await fetch('/api/admin-import', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })

  const data = await res.json()
  if (!res.ok && !data.summary) {
    const err = new Error(data.message ?? `Import failed: ${res.status}`) as Error & { status: number; code: string }
    err.status = res.status
    err.code = data.error ?? 'unknown_error'
    throw err
  }
  return data as ImportResult
}
