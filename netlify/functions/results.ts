import { Handler } from '@netlify/functions'
import { supabase } from './_lib/supabase'
import { requireAuth } from './_lib/auth-guard'
import { json, error } from './_lib/response'

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') return error(405, 'method_not_allowed', 'Method not allowed')

  let payload
  try { payload = requireAuth(event) } catch (e) { return e as ReturnType<typeof error> }

  const q = event.queryStringParameters ?? {}

  let query = supabase
    .from('exam_results')
    .select(`
      id,
      exam_status,
      score_process_avg,
      score_midterm,
      score_clo2,
      score_clo3,
      score_clo4,
      score_final,
      gpa,
      group_name,
      students (student_code, first_name, last_name, date_of_birth, admin_class),
      credit_classes (
        class_code,
        subjects (
          code, name,
          semesters (code, name)
        )
      )
    `)

  if (payload.role === 'student') {
    const { data: student } = await supabase
      .from('students')
      .select('id')
      .eq('student_code', payload.studentCode!)
      .single()
    if (!student) return json(200, { results: [] })
    query = query.eq('student_id', student.id)
  }

  if (q.creditClassId) query = query.eq('credit_class_id', q.creditClassId)
  if (q.subjectId) {
    const { data: classes } = await supabase.from('credit_classes').select('id').eq('subject_id', q.subjectId)
    const ids = (classes ?? []).map((c) => c.id)
    if (ids.length === 0) return json(200, { results: [] })
    query = query.in('credit_class_id', ids)
  }
  if (q.semesterId) {
    const { data: subjects } = await supabase.from('subjects').select('id').eq('semester_id', q.semesterId)
    const subIds = (subjects ?? []).map((s) => s.id)
    if (subIds.length === 0) return json(200, { results: [] })
    const { data: classes } = await supabase.from('credit_classes').select('id').in('subject_id', subIds)
    const ccIds = (classes ?? []).map((c) => c.id)
    if (ccIds.length === 0) return json(200, { results: [] })
    query = query.in('credit_class_id', ccIds)
  }

  const { data, error: dbErr } = await query
  if (dbErr) {
    console.error(JSON.stringify({ timestamp: new Date().toISOString(), function: 'results', error: dbErr.message }))
    return error(500, 'internal_error', 'Failed to fetch results')
  }

  const results = (data ?? []).map((r: Record<string, unknown>) => {
    const s = r.students as Record<string, unknown>
    const cc = r.credit_classes as Record<string, unknown>
    const sub = cc?.subjects as Record<string, unknown>
    const sem = sub?.semesters as Record<string, unknown>
    return {
      id: r.id,
      semesterCode: sem?.code,
      semesterName: sem?.name,
      subjectCode: sub?.code,
      subjectName: sub?.name,
      creditClassCode: cc?.class_code,
      studentCode: s?.student_code,
      studentName: `${s?.last_name} ${s?.first_name}`,
      adminClass: s?.admin_class,
      dateOfBirth: s?.date_of_birth,
      examStatus: r.exam_status,
      scoreProcessAvg: r.score_process_avg,
      scoreMidterm: r.score_midterm,
      scoreClo2: r.score_clo2,
      scoreClo3: r.score_clo3,
      scoreClo4: r.score_clo4,
      scoreFinal: r.score_final,
      gpa: r.gpa,
      groupName: r.group_name,
    }
  })

  return json(200, { results })
}
