import { Handler } from '@netlify/functions'
import * as XLSX from 'xlsx'
import { supabase } from './_lib/supabase'
import { requireAuth } from './_lib/auth-guard'
import { json, error } from './_lib/response'
import { validateScore, validateExamStatus } from './_lib/validation'

const EXPECTED_HEADERS = [
  'Mã người học', 'Họ đệm', 'Tên', 'Ngày sinh', 'Lớp hành chính',
  'Trạng thái thi', 'Trung bình kiểm tra', 'Ktra giữa kỳ',
  'CLO2 (Điểm CLO)', 'CLO3 (Điểm CLO)', 'CLO4 (Điểm CLO)', 'Điểm', 'GPA',
]

interface Rejection {
  row: number
  studentCode: string | null
  errors: string[]
}

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') return error(405, 'method_not_allowed', 'Method not allowed')
  let payload
  try { payload = requireAuth(event, ['admin']) } catch (e) { return e as ReturnType<typeof error> }

  const actor = payload.name ?? 'admin'
  const contentType = event.headers['content-type'] ?? ''

  if (!contentType.includes('multipart/form-data')) {
    return error(400, 'validation_error', 'Expected multipart/form-data')
  }

  // Netlify Functions receive the body as base64 when isBase64Encoded=true
  const rawBody = event.isBase64Encoded
    ? Buffer.from(event.body ?? '', 'base64')
    : Buffer.from(event.body ?? '')

  // Parse boundary
  const boundaryMatch = contentType.match(/boundary=([^\s;]+)/)
  if (!boundaryMatch) return error(400, 'validation_error', 'Missing multipart boundary')
  const boundary = boundaryMatch[1]

  // Simple multipart parser for file + creditClassId fields
  const parts = rawBody.toString('binary').split(`--${boundary}`)
  let fileBuffer: Buffer | null = null
  let creditClassId: string | null = null

  for (const part of parts) {
    if (part.includes('name="creditClassId"')) {
      creditClassId = part.split('\r\n\r\n')[1]?.replace(/\r\n--$/, '').trim() ?? null
    }
    if (part.includes('name="file"') && part.includes('filename=')) {
      const bodyStart = part.indexOf('\r\n\r\n') + 4
      const bodyEnd = part.lastIndexOf('\r\n')
      fileBuffer = Buffer.from(part.slice(bodyStart, bodyEnd), 'binary')
    }
  }

  if (!creditClassId) return error(400, 'validation_error', 'creditClassId is required')
  if (!fileBuffer) return error(400, 'validation_error', 'No file uploaded')
  if (fileBuffer.length > 5 * 1024 * 1024) return error(413, 'file_too_large', 'File exceeds 5 MB limit')

  // Parse workbook
  let wb: XLSX.WorkBook
  try {
    wb = XLSX.read(fileBuffer, { type: 'buffer', cellDates: true })
  } catch {
    return error(400, 'validation_error', 'Could not parse Excel file')
  }

  const ws = wb.Sheets[wb.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1, defval: null })
  if (rows.length === 0) return json(200, { ok: true, summary: { totalRows: 0, accepted: 0, rejected: 0 }, rejections: [] })

  // Validate header row
  const headerRow = rows[0].map((h) => String(h ?? '').trim())
  const missingHeaders = EXPECTED_HEADERS.filter((h) => !headerRow.includes(h))
  if (missingHeaders.length > 0) {
    return json(400, {
      ok: false,
      error: 'invalid_template',
      message: `Expected columns: ${EXPECTED_HEADERS.join(', ')}`,
    })
  }

  const hi = (name: string) => headerRow.indexOf(name)

  const dataRows = rows.slice(1).filter((r) => r.some((c) => c !== null))
  const rejections: Rejection[] = []
  const accepted: Record<string, unknown>[] = []

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i]
    const rowNum = i + 2
    const errs: string[] = []

    const studentCode = String(row[hi('Mã người học')] ?? '').trim()
    if (!studentCode) { errs.push('Mã người học là bắt buộc') }

    const examStatus = String(row[hi('Trạng thái thi')] ?? '').trim()
    const statusErr = validateExamStatus(examStatus)
    if (statusErr) errs.push(statusErr)

    const scoreFields: [string, string][] = [
      ['Trung bình kiểm tra', 'score_process_avg'],
      ['Ktra giữa kỳ', 'score_midterm'],
      ['CLO2 (Điểm CLO)', 'score_clo2'],
      ['CLO3 (Điểm CLO)', 'score_clo3'],
      ['CLO4 (Điểm CLO)', 'score_clo4'],
      ['Điểm', 'score_final'],
      ['GPA', 'gpa'],
    ]
    const scores: Record<string, number | null> = {}
    for (const [colName, fieldName] of scoreFields) {
      const raw = row[hi(colName)]
      if (raw === null || raw === undefined || raw === '') {
        scores[fieldName] = null
      } else {
        const scoreErr = validateScore(raw)
        if (scoreErr) errs.push(`${colName}: ${scoreErr}`)
        else scores[fieldName] = Number(raw)
      }
    }

    if (errs.length) { rejections.push({ row: rowNum, studentCode: studentCode || null, errors: errs }); continue }

    accepted.push({
      studentCode, examStatus, scores,
      lastName: String(row[hi('Họ đệm')] ?? '').trim(),
      firstName: String(row[hi('Tên')] ?? '').trim(),
      dateOfBirth: row[hi('Ngày sinh')],
      adminClass: String(row[hi('Lớp hành chính')] ?? '').trim(),
    })
  }

  // Upsert students and insert results in a transaction-like batch
  let insertedCount = 0
  for (const record of accepted) {
    const { data: student, error: sErr } = await supabase
      .from('students')
      .upsert({ student_code: record.studentCode, first_name: record.firstName, last_name: record.lastName,
        date_of_birth: record.dateOfBirth instanceof Date ? record.dateOfBirth.toISOString().split('T')[0] : record.dateOfBirth,
        admin_class: record.adminClass }, { onConflict: 'student_code' })
      .select('id').single()

    if (sErr || !student) {
      rejections.push({ row: -1, studentCode: record.studentCode as string, errors: [`Failed to upsert student: ${sErr?.message}`] })
      continue
    }

    const resultData = { student_id: student.id, credit_class_id: creditClassId,
      exam_status: record.examStatus, ...(record.scores as object) }
    const { data: inserted, error: rErr } = await supabase
      .from('exam_results').upsert(resultData, { onConflict: 'student_id,credit_class_id' }).select().single()

    if (rErr || !inserted) {
      rejections.push({ row: -1, studentCode: record.studentCode as string, errors: [`Failed to insert result: ${rErr?.message}`] })
      continue
    }
    await supabase.from('audit_logs').insert({
      exam_result_id: inserted.id, actor, operation: 'INSERT', snapshot_after: inserted,
    })
    insertedCount++
  }

  return json(200, {
    ok: true,
    summary: { totalRows: dataRows.length, accepted: insertedCount, rejected: rejections.length },
    rejections,
  })
}
