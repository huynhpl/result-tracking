import { Handler } from '@netlify/functions'
import { supabase } from './_lib/supabase'
import { signToken } from './_lib/jwt'
import { makeSessionCookie } from './_lib/cookie'
import { json, error } from './_lib/response'

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') return error(405, 'method_not_allowed', 'Method not allowed')

  let body: Record<string, unknown>
  try {
    body = JSON.parse(event.body ?? '{}')
  } catch {
    return error(400, 'invalid_json', 'Invalid JSON body')
  }

  const { identifier, password, dateOfBirth } = body as {
    identifier?: string
    password?: string
    dateOfBirth?: string
  }

  if (!identifier) return error(400, 'validation_error', 'identifier is required')

  // Admin: identifier=huynhpl + password
  if (identifier === 'huynhpl') {
    if (password !== 'huynhpl') return error(401, 'invalid_credentials', 'Sai tên đăng nhập hoặc mật khẩu')
    const token = signToken({ role: 'admin', name: 'Huỳnh Phú Lợi' })
    return json(200, { ok: true, role: 'admin', name: 'Huỳnh Phú Lợi' }, {
      'Set-Cookie': makeSessionCookie(token),
    })
  }

  // Student: identifier=studentCode + dateOfBirth
  if (!dateOfBirth) return error(400, 'validation_error', 'dateOfBirth is required for student login')

  const { data: student, error: dbErr } = await supabase
    .from('students')
    .select('id, student_code, first_name, last_name, date_of_birth')
    .eq('student_code', identifier)
    .single()

  if (dbErr || !student) return error(401, 'invalid_credentials', 'Sai mã sinh viên hoặc ngày sinh')

  const dobFromDB = new Date(student.date_of_birth).toISOString().split('T')[0]
  if (dobFromDB !== dateOfBirth) return error(401, 'invalid_credentials', 'Sai mã sinh viên hoặc ngày sinh')

  const fullName = `${student.last_name} ${student.first_name}`
  const studentCode = student.student_code
  const token = signToken({ role: 'student', studentCode, name: fullName })
  return json(200, { ok: true, role: 'student', studentCode, name: fullName }, {
    'Set-Cookie': makeSessionCookie(token),
  })
}
