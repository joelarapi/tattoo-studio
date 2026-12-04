'use client'

import { useEffect, useState } from 'react'

type Piece = { id: number; title: string; photos: string[] }
type Board = { id: string; name: string }

export function Publisher({ pieces }: { pieces: Piece[] }) {
  const [boards, setBoards] = useState<Board[]>([])
  const [boardError, setBoardError] = useState('')
  const [pieceId, setPieceId] = useState(pieces[0]?.id ?? 0)
  const piece = pieces.find((item) => item.id === pieceId)

  useEffect(() => {
    fetch('/api/pinterest/boards', { credentials: 'same-origin' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load boards. Reconnect Pinterest.')
        return response.json() as Promise<{ items?: Board[]; bookmark?: string }>
      })
      .then((result) => {
        setBoards(result.items ?? [])
        if (result.bookmark) setBoardError('Only the first 100 boards are listed.')
      })
      .catch(() => setBoardError('Could not load boards. Reconnect Pinterest.'))
  }, [])

  if (!pieces.length) return <p>No consented portfolio photos are available yet.</p>

  return (
    <form action="/api/pinterest/publish" method="post" className="mt-8 grid max-w-xl gap-5">
      <label className="grid gap-2">
        <span>Portfolio piece</span>
        <select
          name="pieceId"
          value={pieceId}
          onChange={(event) => setPieceId(Number(event.target.value))}
          className="rounded border border-white/30 bg-black p-3 text-white"
        >
          {pieces.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2">
        <span>Photo</span>
        <select
          key={pieceId}
          name="imageIndex"
          className="rounded border border-white/30 bg-black p-3 text-white"
        >
          {piece?.photos.map((photo, index) => (
            <option key={index} value={index}>
              {photo}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2">
        <span>Pinterest board</span>
        <select
          name="boardId"
          required
          className="rounded border border-white/30 bg-black p-3 text-white"
        >
          <option value="">Choose a board</option>
          {boards.map((board) => (
            <option key={board.id} value={board.id}>
              {board.name}
            </option>
          ))}
        </select>
      </label>
      {boardError && <p role="status">{boardError}</p>}
      <p>
        The Pin uses the piece title and summary, the photo alt text, and a link to its portfolio
        page.
      </p>
      <button type="submit" disabled={!boards.length} className="btn w-fit btn-accent">
        Publish selected photo
      </button>
    </form>
  )
}
