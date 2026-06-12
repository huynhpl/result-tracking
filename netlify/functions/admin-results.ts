import { Handler } from '@netlify/functions'
import { supabase } from './_lib/supabase'
import { requireAuth } from './_lib/auth-guard'
import { json, error } from './_lib/response'
import { validateResultFields } from './_lib/validation'

async function writeAuditLog(
  examResultId: string,
  actor: string,
  operation: 'INSERT' | 'UPDATE' | 'DELETE',
  snapshotAfter: unknown,
  changedFields?: unknown
) {
  await supabase.from('audit_logs').insert({
    exam_result_id: examResultId,
    actor,
    operation,
    changed_fields: changedFields ?? null,
    snapshot_after: snapshotAfter,
  })
}

export const handler: Handler = async (event) => {
  let payload
  try { payload = requireAuth(event, ['admin']) } catch (e) { return e as ReturnType<typeof error> }

  const actor = payload.name ?? 'admin'
  const method = event.httpMethod
  const id = event.path.split('/').pop()

  // GET /api/admin-results
  if (method === 'GET') {
    const q = event.queryStringParameters ?? {}
    let query = supabase.from('exam_results').select(`
      id, exam_status, score_process_avg, score_midterm, score_clo2, score_clo3,
      score_clo4, score_final, gpa, group_name,
      students (student_code, first_name, last_name, date_of_birth, admin_class),
      credit_classes (class_code, subjects (code, name, semesters (code, name)))
    `)
    if (q.creditClassId) query = query.eq('credit_class_id', q.creditClassId)
    const { data, error: dbErr } = await query
    if (dbErr) return error(500, 'internal_error', dbErr.message)
    const results = (data ?? []).map((r: Record<string, unknown>) => {
      const s = r.students as Record<string, unknown>
      const cc = r.credit_classes as Record<string, unknown>
      const sub = cc?.subjects as Record<string, unknown>
      const sem = sub?.semesters as Record<string, unknown>
      return {
        id: r.id, semesterCode: sem?.code, semesterName: sem?.name,
        subjectCode: sub?.code, subjectName: sub?.name, creditClassCode: cc?.class_code,
        studentCode: s?.student_code, studentName: `${s?.last_name} ${s?.first_name}`,
        adminClass: s?.admin_class, dateOfBirth: s?.date_of_birth,
        examStatus: r.exam_status, scoreProcessAvg: r.score_process_avg,
        scoreMidterm: r.score_midterm, scoreClo2: r.score_clo2, scoreClo3: r.score_clo3,
        scoreClo4: r.score_clo4, scoreFinal: r.score_final, gpa: r.gpa, groupName: r.group_name,
      }
    })
    return json(200, { results })
  }

  // POST /api/admin-results
  if (method === 'POST') {
    let body: Record<string, unknown>
    try { body = JSON.parse(event.body ?? '{}') } catch { return error(400, 'invalid_json', 'Invalid JSON') }

    const errs = validateResultFields(body)
    if (!body.creditClassId) errs.push('creditClassId is required')
    if (!body.studentCode) errs.push('studentCode is required')
    if (errs.length) return json(400, { ok: false, errors: errs })

    const { data: student } = await supabase.from('students').select('id').eq('student_code', body.studentCode).single()
    if (!student) return error(404, 'not_found', `Student ${body.studentCode} not found`)

    const insertData = {
      student_id: student.id, credit_class_id: body.creditClassId,
      exam_status: body.exam_status ?? 'Đủ điều kiện',
      score_process_avg: body.score_process_avg ?? null, score_midterm: body.score_midterm ?? null,
      score_clo2: body.score_clo2 ?? null, score_clo3: body.score_clo3 ?? null,
      score_clo4: body.score_clo4 ?? null, score_final: body.score_final ?? null,
      gpa: body.gpa ?? null, group_name: body.group_name ?? null,
    }

    const { data: inserted, error: dbErr } = await supabase.from('exam_results').insert(insertData).select().single()
    if (dbErr) {
      if (dbErr.code === '23505') return error(409, 'result_exists', 'Result for this student in this credit class already exists')
      return error(500, 'internal_error', dbErr.message)
    }
    await writeAuditLog(inserted.id, actor, 'INSERT', inserted)
    return json(201, { ok: true, id: inserted.id })
  }

  // PUT /api/admin-results/:id
  if (method === 'PUT' && id && id !== 'admin-results') {
    let body: Record<string, unknown>
    try { body = JSON.parse(event.body ?? '{}') } catch { return error(400, 'invalid_json', 'Invalid JSON') }

    const errs = validateResultFields(body)
    if (errs.length) return json(400, { ok: false, errors: errs })

    const { data: existing, error: fetchErr } = await supabase.from('exam_results').select('*').eq('id', id).single()
    if (fetchErr || !existing) return error(404, 'not_found', 'Result not found')

    const updateData: Record<string, unknown> = {}
    const allowed = ['exam_status','score_process_avg','score_midterm','score_clo2','score_clo3','score_clo4','score_final','gpa','group_name']
    const changedFields: Record<string, { old: unknown; new: unknown }> = {}
    for (const key of allowed) {
      if (key in body) {
        changedFields[key] = { old: existing[key], new: body[key] }
        updateData[key] = body[key]
      }
    }
    updateData.updated_at = new Date().toISOString()

    const { error: updErr } = await supabase.from('exam_results').update(updateData).eq('id', id)
    if (updErr) return error(500, 'internal_error', updErr.message)

    const { data: after } = await supabase.from('exam_results').select('*').eq('id', id).single()
    await writeAuditLog(id, actor, 'UPDATE', after, changedFields)
    return json(200, { ok: true })
  }

  // DELETE /api/admin-results/:id
  if (method === 'DELETE' && id && id !== 'admin-results') {
    const { data: existing, error: fetchErr } = await supabase.from('exam_results').select('*').eq('id', id).single()
    if (fetchErr || !existing) return error(404, 'not_found', 'Result not found')

    await writeAuditLog(id, actor, 'DELETE', existing)
    const { error: delErr } = await supabase.from('exam_results').delete().eq('id', id)
    if (delErr) return error(500, 'internal_error', delErr.message)
    return json(200, { ok: true })
  }

  return error(405, 'method_not_allowed', 'Method not allowed')
}
