import { useState, useRef } from 'react'
import {
  ImagePlus,
  Video,
  MapPin,
  Calendar,
  Tag,
  X,
  Plus,
  Sparkles,
  Images,
  FileText,
} from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { FieldLabel, Input, Textarea, Select } from '../ui/Input'
import { useMemories } from '../../hooks/useMemories'
import { getTodayISO } from '../../utils/formatDate'

const CATEGORIES = ['Trip', 'Event', 'Celebration', 'Milestone', 'Everyday']
const SUGGESTED_TAGS = ['friends', 'travel', 'weekend', 'family', 'music', 'sunset', 'gratitude']

export default function AddMemoryModal() {
  const { isAddModalOpen, closeAddModal, addMemory, collections } = useMemories()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(getTodayISO())
  const [location, setLocation] = useState('')
  const [category, setCategory] = useState('Everyday')
  const [collectionId, setCollectionId] = useState(collections[0]?.id || '')
  const [tags, setTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [media, setMedia] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState('write') // 'write' | 'media'

  const photoInputRef = useRef(null)
  const videoInputRef = useRef(null)

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setDate(getTodayISO())
    setLocation('')
    setCategory('Everyday')
    setCollectionId(collections[0]?.id || '')
    setTags([])
    setTagInput('')
    setMedia([])
    setError('')
    setMode('write')
  }

  const handleClose = () => {
    resetForm()
    closeAddModal()
  }

  const ingestFiles = (fileList) => {
    const incoming = Array.from(fileList || [])
    if (incoming.length === 0) return

    const mapped = incoming
      .filter((file) => file.type.startsWith('image/') || file.type.startsWith('video/'))
      .map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        type: file.type.startsWith('video/') ? 'video' : 'image',
        url: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
        file,
      }))

    if (mapped.length === 0) {
      setError('Please select valid image or video files.')
      return
    }

    setError('')
    setMedia((prev) => [...prev, ...mapped])
  }

  const removeMedia = (id) => {
    setMedia((prev) => prev.filter((item) => item.id !== id))
  }

  const addTag = (raw) => {
    const clean = raw.trim().toLowerCase().replace(/^#+/, '')
    if (!clean || tags.includes(clean)) return
    if (tags.length >= 10) return
    setTags((prev) => [...prev, clean])
  }

  const handleTagKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',' || event.code === 'Enter') {
      event.preventDefault()
      event.stopPropagation()
      if (tagInput.trim()) {
        addTag(tagInput)
        setTagInput('')
      }
    } else if (event.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!title.trim()) {
      setError('Give your memory a title so it is easy to find later.')
      return
    }

    if (tagInput.trim()) {
      addTag(tagInput)
    }

    const finalTags = tagInput.trim()
      ? Array.from(new Set([...tags, tagInput.trim().toLowerCase().replace(/^#+/, '')]))
      : tags

    const chosenCollection = collections.find((c) => c.id === collectionId)
    const firstImage = media.find((m) => m.type === 'image')

    setIsSaving(true)
    setError('')
    try {
      await addMemory({
        title: title.trim(),
        description: description.trim(),
        date: date || getTodayISO(),
        location: location.trim(),
        category,
        collectionId,
        tags: finalTags,
        media,
        coverImage: firstImage?.url || chosenCollection?.coverImage,
        savedToGallery: media.length > 0,
      })

      resetForm()
      closeAddModal()
    } catch (saveError) {
      setError(saveError.message || 'Could not save your memory. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isAddModalOpen}
      onClose={() => {
        if (!isSaving) handleClose()
      }}
      title="Add a new memory"
      subtitle="Capture a moment with your story, photos, videos, and details."
      maxWidth="max-w-2xl"
    >
      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target.id === 'memory-tags') {
            e.preventDefault()
          }
        }}
        className="space-y-5"
      >
        {/* Quick mode switch tabs */}
        <div className="inline-flex rounded-full border border-sand/80 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setMode('write')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
              mode === 'write'
                ? 'bg-lavender-soft text-violet-brand'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <FileText className="h-4 w-4" />
            Write & Details
          </button>
          <button
            type="button"
            onClick={() => setMode('media')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
              mode === 'media'
                ? 'bg-lavender-soft text-violet-brand'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <ImagePlus className="h-4 w-4" />
            Photos & Videos
            {media.length > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-brand px-1.5 text-[11px] font-bold text-white">
                {media.length}
              </span>
            )}
          </button>
        </div>

        {/* Title */}
        <div>
          <FieldLabel htmlFor="memory-title" required>
            Title
          </FieldLabel>
          <Input
            id="memory-title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            placeholder="e.g., Sunset chai by the Ganges"
            maxLength={90}
          />
        </div>

        {/* Conditional focus area */}
        {mode === 'write' ? (
          <div>
            <FieldLabel
              htmlFor="memory-description"
              hint="Write what made this moment special"
            >
              Description / Story
            </FieldLabel>
            <Textarea
              id="memory-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Who were you with? What did it feel like? Save the little details you never want to forget..."
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDragging(false)
                ingestFiles(e.dataTransfer.files)
              }}
              className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-5 py-8 text-center transition-colors ${
                isDragging
                  ? 'border-violet-brand bg-lavender-soft/50'
                  : 'border-sand bg-white/80 hover:border-violet-brand/40'
              }`}
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-soft text-violet-brand">
                <Images className="h-6 w-6" strokeWidth={1.9} />
              </div>
              <p className="text-sm font-semibold text-ink">
                Drop photos or videos here
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                Previewed locally in your browser — no external upload yet.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  variant="soft"
                  size="sm"
                  onClick={() => photoInputRef.current?.click()}
                >
                  <ImagePlus className="h-4 w-4" />
                  Add Photos
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => videoInputRef.current?.click()}
                >
                  <Video className="h-4 w-4" />
                  Add Videos
                </Button>
              </div>
            </div>

            {media.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {media.map((item) => (
                  <div
                    key={item.id}
                    className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-sand bg-cream-deep"
                  >
                    {item.type === 'video' ? (
                      <video
                        src={item.url}
                        className="h-full w-full object-cover"
                        muted
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase text-white backdrop-blur-xs">
                      {item.type}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMedia(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-ink shadow-xs transition-colors hover:bg-[#e85f5c] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                {/* Plus tile to add more photos/videos */}
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  title="Add more photos"
                  aria-label="Add more photos"
                  className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-violet-brand/45 bg-lavender-soft/50 text-violet-brand transition-all hover:border-violet-brand hover:bg-lavender-soft"
                >
                  <Plus className="h-6 w-6" strokeWidth={2.4} />
                  <span className="text-xs font-semibold">Add more</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Hidden file inputs */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            ingestFiles(e.target.files)
            e.target.value = ''
          }}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          multiple
          className="hidden"
          onChange={(e) => {
            ingestFiles(e.target.files)
            e.target.value = ''
          }}
        />

        {/* Quick attach buttons visible in Write mode too */}
        {mode === 'write' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('media')
                photoInputRef.current?.click()
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand/90 bg-white px-3.5 py-2 text-xs font-semibold text-ink-muted transition-colors hover:border-violet-brand/35 hover:text-violet-brand"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Add photos
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('media')
                videoInputRef.current?.click()
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand/90 bg-white px-3.5 py-2 text-xs font-semibold text-ink-muted transition-colors hover:border-violet-brand/35 hover:text-violet-brand"
            >
              <Video className="h-3.5 w-3.5" />
              Add videos
            </button>
            {media.length > 0 && (
              <span className="text-xs font-semibold text-violet-brand">
                {media.length} file{media.length === 1 ? '' : 's'} attached
              </span>
            )}
          </div>
        )}

        {/* Date & Location */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="memory-date">Date</FieldLabel>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <Input
                id="memory-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="memory-location">Location</FieldLabel>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <Input
                id="memory-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Rishikesh, India"
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Category & Collection */}
        <div className={`grid grid-cols-1 gap-4 ${collections.length > 0 ? 'sm:grid-cols-2' : ''}`}>
          <div>
            <FieldLabel htmlFor="memory-category">Category</FieldLabel>
            <Select
              id="memory-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>

          {collections.length > 0 && (
            <div>
              <FieldLabel htmlFor="memory-collection">Collection</FieldLabel>
              <Select
                id="memory-collection"
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
              >
                {collections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
        </div>

        {/* Tags */}
        <div>
          <FieldLabel htmlFor="memory-tags" hint="Press Enter or comma to add">
            Tags
          </FieldLabel>
          <div className="flex min-h-[46px] flex-wrap items-center gap-1.5 rounded-2xl border border-sand/90 bg-white px-3 py-2 focus-within:border-violet-brand/55">
            <Tag className="mr-1 h-4 w-4 shrink-0 text-ink-soft" />
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-lavender-soft px-2.5 py-1 text-xs font-semibold text-violet-brand"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                  aria-label={`Remove tag ${tag}`}
                  className="hover:text-ink"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <input
              id="memory-tags"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder={tags.length === 0 ? 'Add tags like travel, friends...' : ''}
              className="min-w-[120px] flex-1 border-0 bg-transparent text-sm text-ink placeholder:text-ink-soft focus:outline-none"
            />
            {tagInput.trim() && (
              <button
                type="button"
                onClick={() => {
                  addTag(tagInput)
                  setTagInput('')
                }}
                className="inline-flex h-6 items-center gap-0.5 rounded-full bg-lavender-soft px-2 text-xs font-semibold text-violet-brand"
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUGGESTED_TAGS.filter((t) => !tags.includes(t)).slice(0, 5).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => addTag(tag)}
                className="rounded-full border border-sand/70 bg-cream/80 px-2.5 py-0.5 text-[11.5px] font-medium text-ink-muted transition-colors hover:border-violet-brand/30 hover:text-violet-brand"
              >
                + {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Separation clarity banner */}
        <div className="flex items-start gap-2.5 rounded-2xl bg-mint-soft/75 px-4 py-3 text-xs leading-relaxed text-[#2d5a38]">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#3c834d]" />
          <p>
            Original photos and videos are preserved in{' '}
            <strong className="font-semibold">My Gallery</strong>. You can
            later weave any memory into editable stories inside{' '}
            <strong className="font-semibold">Memory Books</strong>.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-2xl bg-[#fdeae8] px-4 py-2.5 text-sm font-medium text-[#a3332d]"
          >
            {error}
          </p>
        )}

        {/* Footer actions */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-sand/65 pt-4 sm:flex-row sm:items-center sm:justify-end">
          <Button variant="ghost" onClick={handleClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" size="md" disabled={isSaving}>
            <Plus className="h-4.5 w-4.5" strokeWidth={2.4} />
            {isSaving ? 'Saving Memory...' : 'Save Memory'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
