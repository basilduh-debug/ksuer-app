import { useEffect, useState } from 'react'
import { getColleges } from './api.js'

// The college and major lists from the server. They never change while the
// app is open, so they're fetched once and kept here for every screen.
let cache = null

export default function useColleges() {
  const [colleges, setColleges] = useState(cache)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (cache) return
    getColleges()
      .then((data) => {
        cache = data.colleges
        setColleges(cache)
      })
      .catch(setError)
  }, [])

  return { colleges, error }
}

// Turns stored ids ('ccis', 'software-engineering') into names to display.
export function collegeName(colleges, id) {
  return colleges?.find((c) => c.id === id)?.en ?? null
}

export function majorName(colleges, collegeId, majorId) {
  const college = colleges?.find((c) => c.id === collegeId)
  return college?.majors.find((m) => m.id === majorId)?.en ?? null
}
