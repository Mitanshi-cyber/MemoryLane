import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, Check, ImagePlus, LoaderCircle, ShieldCheck, Sparkles } from 'lucide-react'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import { FieldLabel, Input, Select, Textarea } from '../ui/Input'
import { apiRequest, getMediaCrossOrigin } from '../../services/api'

const MAX_SELECTED_PHOTOS = 8

function getMemoryDate(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

export default function AiMemoryBookCreator({
  isOpen,
  memories,
  onClose,
  onDraftReady,
  onContinueManually,
}) {
  const [config, setConfig] = useState(null)
  const [configError, setConfigError] = useState('')
  const [memoryId, setMemoryId] = useState(() => memories[0]?.id || '')
  const [selectedMediaIds, setSelectedMediaIds] = useState([])
  const [title, setTitle] = useState(() => memories[0]?.title || '')
  const [date, setDate] = useState(() => getMemoryDate(memories[0]?.date))
  const [location, setLocation] = useState(() => memories[0]?.location || '')
  const [notes, setNotes] = useState(
    () => memories[0]?.description?.slice(0, 3000) || '',
  )
  const [confirmedSynthetic, setConfirmedSynthetic] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return

    let active = true
    apiRequest('/api/config')
      .then((result) => {
        if (active) setConfig(result)
      })
      .catch((requestError) => {
        if (active) setConfigError(requestError.message)
      })

    return () => {
      active = false
    }
  }, [isOpen])

  const selectedMemory = useMemo(
    () => memories.find((memory) => memory.id === memoryId) || null,
    [memories, memoryId],
  )
  const availablePhotos = (selectedMemory?.media || []).filter(
    (item) => item.type === 'image',
  )
  const canGenerate =
    Boolean(config?.geminiConfigured && config?.geminiDemoEnabled) &&
    selectedMediaIds.length > 0 &&
    confirmedSynthetic &&
    !isGenerating

  const handleMemoryChange = (nextMemoryId) => {
    const memory = memories.find((item) => item.id === nextMemoryId)
    setMemoryId(nextMemoryId)
    setSelectedMediaIds([])
    setTitle(memory?.title || '')
    setDate(getMemoryDate(memory?.date))
    setLocation(memory?.location || '')
    setNotes(memory?.description?.slice(0, 3000) || '')
    setConfirmedSynthetic(false)
    setError('')
  }

  const togglePhoto = (mediaId) => {
    setError('')
    setSelectedMediaIds((current) => {
      if (current.includes(mediaId)) {
        return current.filter((id) => id !== mediaId)
      }
      if (current.length >= MAX_SELECTED_PHOTOS) return current
      return [...current, mediaId]
    })
  }

  const handleGenerate = async () => {
    if (!canGenerate || !selectedMemory) return

    setIsGenerating(true)
    setError('')
    try {
      const body = {
        memoryId: selectedMemory.id,
        mediaIds: selectedMediaIds,
        title,
        date: date || undefined,
        location,
        notes,
        syntheticDemoConfirmed: true,
      }
      const response = await apiRequest('/api/memory-books/ai-draft', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      onDraftReady(response.draft)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleClose = () => {
    if (!isGenerating) onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create an AI-assisted draft"
      subtitle="Choose a memory and photos, then review everything before saving."
      maxWidth="max-w-3xl"
    >
      <div className="space-y-5">
        <div>
          <FieldLabel htmlFor="ai-book-memory">Memory</FieldLabel>
          <Select
            id="ai-book-memory"
            value={memoryId}
            onChange={(event) => handleMemoryChange(event.target.value)}
            disabled={memories.length === 0 || isGenerating}
          >
            {memories.length === 0 ? (
              <option value="">Add a memory first</option>
            ) : (
              memories.map((memory) => (
                <option key={memory.id} value={memory.id}>
                  {memory.title}
                </option>
              ))
            )}
          </Select>
        </div>

        {selectedMemory && (
          <>
            <section>
              <div className="mb-2 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-ink">Choose photos</h3>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Select up to {MAX_SELECTED_PHOTOS} JPEG, PNG, or WebP photos (5 MB each,
                    15 MB total).
                  </p>
                </div>
                <span className="rounded-full bg-lavender-soft px-3 py-1 text-xs font-semibold text-violet-brand">
                  {selectedMediaIds.length}/{MAX_SELECTED_PHOTOS}
                </span>
              </div>

              {availablePhotos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-sand bg-white/70 px-4 py-6 text-center">
                  <ImagePlus className="mx-auto h-5 w-5 text-ink-soft" />
                  <p className="mt-2 text-sm font-semibold text-ink">No photos in this memory</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Add photos to its Gallery before generating a visual draft.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {availablePhotos.map((photo) => {
                    const selected = selectedMediaIds.includes(photo.id)
                    const limitReached =
                      selectedMediaIds.length >= MAX_SELECTED_PHOTOS && !selected
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => togglePhoto(photo.id)}
                        disabled={limitReached || isGenerating}
                        aria-pressed={selected}
                        className={`group relative overflow-hidden rounded-2xl border-2 text-left transition ${
                          selected
                            ? 'border-violet-brand ring-2 ring-violet-brand/15'
                            : 'border-transparent hover:border-violet-brand/30'
                        } disabled:cursor-not-allowed disabled:opacity-50`}
                      >
                        <img
                          src={photo.url}
                          crossOrigin={getMediaCrossOrigin(photo.url)}
                          alt={photo.name || 'Memory photo'}
                          className="aspect-[4/3] w-full bg-cream-deep object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 truncate bg-[#221a2d]/65 px-2.5 py-1.5 text-xs font-medium text-white">
                          {photo.name || 'Photo'}
                        </span>
                        {selected && (
                          <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-violet-brand text-white">
                            <Check className="h-4 w-4" />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="ai-book-title">Book title</FieldLabel>
                <Input
                  id="ai-book-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={160}
                  disabled={isGenerating}
                />
              </div>
              <div>
                <FieldLabel htmlFor="ai-book-date">Date</FieldLabel>
                <Input
                  id="ai-book-date"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  disabled={isGenerating}
                />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="ai-book-location">Location</FieldLabel>
                <Input
                  id="ai-book-location"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  maxLength={300}
                  disabled={isGenerating}
                />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="ai-book-notes">Personal notes (optional)</FieldLabel>
                <Textarea
                  id="ai-book-notes"
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={3000}
                  placeholder="Only add fictional test notes in demo mode."
                  disabled={isGenerating}
                />
              </div>
            </section>
          </>
        )}

        <div className="space-y-3 rounded-2xl border border-[#f2d6ca] bg-peach-soft/60 p-4">
          <div className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#a84e32]" />
            <p>
              <strong>Demo privacy notice:</strong> generating sends the selected photos and
              entered details to Google Gemini using its unpaid demo tier. Google may use
              unpaid-tier inputs to improve its services and may have them reviewed by
              humans. Do not use real photos, personal information, or actual memories.
              Continue only with synthetic or fictional test content.
            </p>
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs font-semibold leading-relaxed text-ink">
            <input
              type="checkbox"
              checked={confirmedSynthetic}
              onChange={(event) => {
                setConfirmedSynthetic(event.target.checked)
                setError('')
              }}
              disabled={isGenerating}
              className="mt-0.5 h-4 w-4 shrink-0 accent-violet-brand"
            />
            I confirm that every selected photo and detail is synthetic or fictional test
            content, not a real personal memory.
          </label>
        </div>

        {configError && (
          <div className="flex items-start gap-2 rounded-xl bg-[#fff0ed] px-3.5 py-3 text-sm text-[#9c3d34]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Could not check Gemini configuration: {configError}</span>
          </div>
        )}
        {config && !config.geminiDemoEnabled && (
          <div className="rounded-xl border border-sand bg-white/70 px-3.5 py-3 text-sm text-ink-muted">
            Gemini draft generation is disabled. The backend must explicitly set
            <code className="mx-1 rounded bg-cream-deep px-1.5 py-0.5 text-xs">
              GEMINI_DATA_MODE=demo
            </code>
            for synthetic test content. Manual book creation is still available.
          </div>
        )}
        {config?.geminiDemoEnabled && !config.geminiConfigured && (
          <div className="rounded-xl border border-sand bg-white/70 px-3.5 py-3 text-sm text-ink-muted">
            Gemini is not configured. Add a server-side API key to enable drafts; manual
            book creation is still available.
          </div>
        )}
        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-[#fff0ed] px-3.5 py-3 text-sm text-[#9c3d34]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-sand/70 pt-4 sm:flex-row sm:justify-between">
          <Button
            variant="ghost"
            onClick={onContinueManually}
            disabled={isGenerating}
            className="self-start"
          >
            Create manually instead
          </Button>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={handleClose} disabled={isGenerating}>
              Cancel
            </Button>
            <Button onClick={handleGenerate} disabled={!canGenerate}>
              {isGenerating ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Generating…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate draft
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
