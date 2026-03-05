'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import imageCompression from 'browser-image-compression'

interface Props {
  userId: string
  employeeName: string
  teamMembers: { id: string; name: string }[]
  existingShift: Record<string, unknown> | null
}

function calcHours(start: string, finish: string): number {
  if (!start || !finish) return 0
  const [sh, sm] = start.split(':').map(Number)
  const [fh, fm] = finish.split(':').map(Number)
  const diff = (fh * 60 + fm) - (sh * 60 + sm)
  return diff > 0 ? Math.round(diff / 60 * 100) / 100 : 0
}

export default function ShiftForm({ userId, employeeName, teamMembers, existingShift }: Props) {
  const router  = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const isEdit  = !!existingShift

  const [date,        setDate]       = useState<string>(existingShift?.date as string || new Date().toISOString().split('T')[0])
  const [teamMember,  setTeamMember] = useState<string>(existingShift?.team_member as string || '')
  const [startTime,   setStartTime]  = useState<string>(existingShift?.start_time as string || '')
  const [finishTime,  setFinishTime] = useState<string>(existingShift?.finish_time as string || '')
  const [heavyLifts,  setHeavyLifts] = useState<number>(existingShift?.heavy_lifts as number || 0)
  const [notes,       setNotes]      = useState<string>(existingShift?.notes as string || '')
  const [photoFile,   setPhotoFile]  = useState<File | null>(null)
  const [photoPreview,setPhotoPreview] = useState<string>(existingShift?.photo_url as string || '')
  const [loading,     setLoading]    = useState(false)
  const [success,     setSuccess]    = useState(false)
  const [error,       setError]      = useState('')

  const hoursWorked     = calcHours(startTime, finishTime)
  const heavyLiftHours  = heavyLifts
  const totalPaidHours  = hoursWorked + heavyLiftHours

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const compressed = await imageCompression(file, { maxSizeMB: 1, maxWidthOrHeight: 1200, useWebWorker: true })
      setPhotoFile(compressed)
      setPhotoPreview(URL.createObjectURL(compressed))
    } catch {
      setPhotoFile(file)
      setPhotoPreview(URL.createObjectURL(file))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setSuccess(false)

    if (!teamMember)                  return setError('Please select a team member.')
    if (!startTime || !finishTime)    return setError('Please enter start and finish times.')
    if (hoursWorked <= 0)             return setError('Finish time must be after start time.')
    if (!isEdit && !photoFile)        return setError('Please upload a proof photo.')

    setLoading(true)
    const supabase = createClient()

    let photoUrl  = existingShift?.photo_url as string || ''
    let photoPath = existingShift?.photo_path as string || ''

    if (photoFile) {
      const ext  = photoFile.name.split('.').pop() || 'jpg'
      photoPath  = `${userId}/${date}/${Date.now()}.${ext}`
      const { error: uploadErr } = await supabase.storage
        .from('shift-photos')
        .upload(photoPath, photoFile, { upsert: true })
      if (uploadErr) { setError('Photo upload failed: ' + uploadErr.message); setLoading(false); return }
      const { data: { publicUrl } } = supabase.storage.from('shift-photos').getPublicUrl(photoPath)
      photoUrl = publicUrl
    }

    const payload = {
      user_id:          userId,
      date,
      employee_name:    employeeName,
      team_member:      teamMember,
      start_time:       startTime,
      finish_time:      finishTime,
      hours_worked:     hoursWorked,
      heavy_lifts:      heavyLifts,
      heavy_lift_hours: heavyLiftHours,
      total_paid_hours: totalPaidHours,
      photo_url:        photoUrl,
      photo_path:       photoPath,
      notes,
      submitted_at:     new Date().toISOString(),
    }

    let err
    if (isEdit) {
      const res = await supabase.from('shifts').update(payload).eq('id', existingShift!.id as string)
      err = res.error
    } else {
      const res = await supabase.from('shifts').insert(payload)
      err = res.error
    }

    if (err) { setError(err.message); setLoading(false); return }

    setSuccess(true)
    setLoading(false)
    router.refresh()
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 mt-2">
      {/* DATE */}
      <div>
        <label className="lbl">Date</label>
        <input type="date" className="inp" value={date} onChange={e => setDate(e.target.value)} required />
      </div>

      {/* EMPLOYEE */}
      <div>
        <label className="lbl">Employee</label>
        <div className="inp bg-surface cursor-not-allowed opacity-70">{employeeName}</div>
      </div>

      {/* TEAM MEMBER */}
      <div>
        <label className="lbl">Team Member</label>
        <select className="inp" value={teamMember} onChange={e => setTeamMember(e.target.value)} required>
          <option value="">— Select team member —</option>
          {teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
        </select>
      </div>

      {/* TIMES */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="lbl">Start Time</label>
          <input type="time" className="inp" value={startTime} onChange={e => setStartTime(e.target.value)} required />
        </div>
        <div>
          <label className="lbl">Finish Time</label>
          <input type="time" className="inp" value={finishTime} onChange={e => setFinishTime(e.target.value)} required />
        </div>
      </div>

      {/* LIVE CALCULATION */}
      {hoursWorked > 0 && (
        <div className="chip text-center">⏱ {hoursWorked.toFixed(2)} hrs worked</div>
      )}

      {/* HEAVY LIFTS */}
      <div>
        <label className="lbl">🏋️ Heavy Lift Deliveries</label>
        <p className="text-muted text-xs mb-2">Each heavy lift = +1 bonus hour per team member</p>
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => setHeavyLifts(h => Math.max(0, h - 1))}
            className="w-12 h-12 bg-card border border-border rounded-xl text-2xl font-bold hover:border-orange transition-colors">−</button>
          <span className="font-display text-4xl text-[#E2E8F0] min-w-[40px] text-center leading-none">{heavyLifts}</span>
          <button type="button" onClick={() => setHeavyLifts(h => h + 1)}
            className="w-12 h-12 bg-card border border-border rounded-xl text-2xl font-bold hover:border-orange transition-colors">+</button>
        </div>
      </div>

      {/* PHOTO */}
      <div>
        <label className="lbl">📸 Proof Photo {!isEdit && <span className="text-danger">*</span>}</label>
        <label className="flex items-center justify-center bg-card border-2 border-dashed border-border rounded-2xl h-32 cursor-pointer hover:border-orange transition-colors overflow-hidden relative">
          {photoPreview
            ? <img src={photoPreview} alt="proof" className="w-full h-full object-cover" />
            : <span className="text-muted text-sm">Tap to upload end-of-shift photo</span>
          }
          <input type="file" ref={fileRef} accept="image/*" capture="environment"
            className="absolute inset-0 opacity-0 cursor-pointer" onChange={handlePhotoChange} />
        </label>
        {photoPreview && !photoFile && <p className="text-muted text-xs mt-1">Existing photo — upload new to replace</p>}
      </div>

      {/* NOTES */}
      <div>
        <label className="lbl">Notes (optional)</label>
        <textarea className="inp resize-none h-20" placeholder="Any extra details about the shift…"
          value={notes} onChange={e => setNotes(e.target.value)} maxLength={500} />
      </div>

      {/* TOTAL BOX */}
      {totalPaidHours > 0 && (
        <div className="flex items-center justify-between bg-orange/10 border border-orange/40 rounded-2xl px-5 py-4">
          <span className="font-bold text-[#E2E8F0]">Total Payable Hours</span>
          <span className="font-display text-4xl text-orange leading-none">{totalPaidHours.toFixed(2)}</span>
        </div>
      )}

      {error   && <div className="bg-danger/10 border border-danger/30 text-danger rounded-xl px-4 py-3 text-sm">{error}</div>}
      {success && <div className="bg-success/10 border border-success/30 text-success rounded-xl px-4 py-3 text-sm text-center font-bold">✓ Shift {isEdit ? 'updated' : 'submitted'} successfully!</div>}

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? 'Saving…' : isEdit ? 'Update Shift' : 'Submit Shift ✓'}
      </button>
    </form>
  )
}
