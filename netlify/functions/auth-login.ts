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

  if (body.role === 'admin') {
    if (body.username !== 'admin' || body.password !== 'admin') {
      return error(401, 'invalid_credentials', 'Invalid admin credentials')
    }
    const token = signToken({ role: 'admin', name: 'Administrator' })
    return json(200, { ok: true, role: 'admin', name: 'Administrator' }, {
      'Set-Cookie': makeSessionCookie(token),
    })
  }

  if (body.role === 'student') {
    const { studentCode, dateOfBirth } = body as { studentCode?: string; dateOfBirth?: string }
    if (!studentCode || !dateOfBirth) {
      return error(400, 'validation_error', 'studentCode and dateOfBirth are required')
    }

    const { data: student, error: dbErr } = await supabase
      .from('students')
      .select('id, student_code, first_name, last_name, date_of_birth')
      .eq('student_code', studentCode)
      .single()

    if (dbErr || !student) return error(401, 'invalid_credentials', 'Invalid student ID or date of birth')

    const dobFromDB = new Date(student.date_of_birth).toISOString().split('T')[0]
    if (dobFromDB !== dateOfBirth) return error(401, 'invalid_credentials', 'Invalid student ID or date of birth')

    const fullName = `${student.last_name} ${student.first_name}`
    const token = signToken({ role: 'student', studentCode, name: fullName })
    return json(200, { ok: true, role: 'student', studentCode, name: fullName }, {
      'Set-Cookie': makeSessionCookie(token),
    })
  }

  return error(400, 'validation_error', 'role must be "student" or "admin"')
}
