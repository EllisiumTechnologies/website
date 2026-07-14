import { useState, useEffect } from 'react'

const GITHUB_USERNAME = 'Manish546-gif'
const TOKEN = import.meta.env.VITE_GITHUB_TOKEN
const CACHE_KEY = `gh_contributions_v2_${GITHUB_USERNAME}`
const CACHE_DURATION = 30 * 60 * 1000

function buildGraphQLQuery() {
  const weeks = []
  const today = new Date()
  const startDate = new Date(today)
  startDate.setDate(startDate.getDate() - 364)

  for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
    // group into weeks
  }

  return `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
      }
    }
  `
}

export default function useGitHubContributions() {
  const [data, setData] = useState(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY)
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Date.now() - parsed.timestamp < CACHE_DURATION) {
          return { contributions: parsed.contributions, total: parsed.total, loading: false, error: null }
        }
      }
    } catch {}
    return { contributions: [], total: 0, loading: true, error: null }
  })

  useEffect(() => {
    let cancelled = false

    const fetchContributions = async () => {
      try {
        const now = new Date()
        const from = new Date(now)
        from.setDate(from.getDate() - 365)

        const query = buildGraphQLQuery()

        if (TOKEN) {
          // Authenticated: includes private contributions
          const res = await fetch('https://api.github.com/graphql', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `bearer ${TOKEN}`,
            },
            body: JSON.stringify({
              query,
              variables: {
                login: GITHUB_USERNAME,
                from: from.toISOString(),
                to: now.toISOString(),
              },
            }),
          })

          if (!res.ok) throw new Error(`GitHub GraphQL HTTP ${res.status}`)
          const json = await res.json()

          if (cancelled) return

          if (json.errors) throw new Error(json.errors[0]?.message || 'GraphQL error')

          const calendar = json.data?.user?.contributionsCollection?.contributionCalendar
          if (!calendar) throw new Error('No contribution data')

          const contributions = []
          calendar.weeks.forEach(week => {
            week.contributionDays.forEach(day => {
              contributions.push({
                date: day.date,
                count: day.contributionCount,
              })
            })
          })

          const total = calendar.totalContributions

          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ contributions, total, timestamp: Date.now() }))
          } catch {}

          setData({ contributions, total, loading: false, error: null })
        } else {
          // Unauthenticated: public contributions only
          const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}`)
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          const json = await res.json()

          if (cancelled) return

          const contributions = json.contributions || []
          const total = contributions.reduce((sum, c) => sum + c.count, 0)

          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ contributions, total, timestamp: Date.now() }))
          } catch {}

          setData({ contributions, total, loading: false, error: null })
        }
      } catch (err) {
        if (!cancelled) {
          setData(prev => ({ ...prev, loading: false, error: err.message }))
        }
      }
    }

    try {
      const cached = localStorage.getItem(CACHE_KEY)
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Date.now() - parsed.timestamp < CACHE_DURATION) return
      }
    } catch {}

    fetchContributions()
    return () => { cancelled = true }
  }, [])

  const getWeeksData = () => {
    if (!data.contributions.length) return []

    const countMap = {}
    data.contributions.forEach(c => { countMap[c.date] = c.count })

    const today = new Date()
    const oneYearAgo = new Date(today)
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)

    const startDate = new Date(oneYearAgo)
    startDate.setDate(startDate.getDate() - startDate.getDay())

    const weeks = []
    let currentWeek = []
    const current = new Date(startDate)

    while (current <= today || currentWeek.length > 0) {
      const dateStr = current.toISOString().split('T')[0]
      const count = countMap[dateStr] || 0
      currentWeek.push({
        date: dateStr,
        count,
        level: count === 0 ? 0 : count <= 3 ? 1 : count <= 6 ? 2 : count <= 9 ? 3 : 4,
      })
      if (currentWeek.length === 7) {
        weeks.push(currentWeek)
        currentWeek = []
      }
      current.setDate(current.getDate() + 1)
      if (current > today && currentWeek.length === 0) break
    }
    if (currentWeek.length > 0) weeks.push(currentWeek)
    return weeks
  }

  const getStreak = () => {
    if (!data.contributions.length) return { current: 0, longest: 0 }
    const sorted = [...data.contributions].sort((a, b) => new Date(b.date) - new Date(a.date))
    let currentStreak = 0, longestStreak = 0, tempStreak = 0
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const todayStr = today.toISOString().split('T')[0]
    const todayData = sorted.find(c => c.date === todayStr)
    if (todayData && todayData.count > 0) { currentStreak = 1; tempStreak = 1 }
    const checkDate = new Date(today); checkDate.setDate(checkDate.getDate() - 1)
    for (let i = 0; i < 365; i++) {
      const dateStr = checkDate.toISOString().split('T')[0]
      const dayData = sorted.find(c => c.date === dateStr)
      if (dayData && dayData.count > 0) {
        if (i === 0 || tempStreak > 0) {
          tempStreak++
          if (i < 365 - (todayData && todayData.count > 0 ? 1 : 0)) currentStreak = tempStreak
        }
      } else { longestStreak = Math.max(longestStreak, tempStreak); tempStreak = 0 }
      checkDate.setDate(checkDate.getDate() - 1)
    }
    longestStreak = Math.max(longestStreak, tempStreak, currentStreak)
    return { current: currentStreak, longest: longestStreak }
  }

  return {
    ...data,
    weeks: getWeeksData(),
    streak: getStreak(),
    username: GITHUB_USERNAME,
  }
}
