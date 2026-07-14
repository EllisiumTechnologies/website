import { useState, useEffect } from 'react'

const LEETCODE_USERNAME = 'Manish_Kumar925657'
const CACHE_KEY = `lc_stats_v5_${LEETCODE_USERNAME}`
const CACHE_DURATION = 30 * 60 * 1000

const GQL_QUERY = `query userProblemsSolved($username: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $username) {
    submitStatsGlobal {
      acSubmissionNum { difficulty count submissions }
    }
  }
  userContestRanking(username: $username) {
    attendedContestsCount
    rating
    globalRanking
    totalParticipants
    topPercentage
  }
}`

const GQL_BODY = JSON.stringify({ query: GQL_QUERY, variables: { username: LEETCODE_USERNAME } })

export default function useLeetCodeStats() {
  const [data, setData] = useState(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY)
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Date.now() - parsed.timestamp < CACHE_DURATION) {
          return { ...parsed.data, loading: false, error: null }
        }
      }
    } catch {}
    return {
      totalSolved: 0, easySolved: 0, mediumSolved: 0, hardSolved: 0,
      totalQuestions: 0, easyTotal: 0, mediumTotal: 0, hardTotal: 0,
      contestRating: 0, contestRanking: 0, topPercentage: 0, contestsAttended: 0,
      loading: true, error: null,
    }
  })

  useEffect(() => {
    let cancelled = false

    const fetchStats = async () => {
      try {
        let json
        try {
          const directRes = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Referer': 'https://leetcode.com/' },
            body: GQL_BODY,
          })
          if (directRes.ok) json = await directRes.json()
        } catch {}

        if (!json) {
          const proxyRes = await fetch('/api/leetcode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: GQL_BODY,
          })
          if (!proxyRes.ok) throw new Error(`Proxy HTTP ${proxyRes.status}`)
          json = await proxyRes.json()
        }

        if (cancelled) return
        if (json.errors) throw new Error(json.errors[0]?.message || 'GraphQL error')

        const allCounts = json.data?.allQuestionsCount || []
        const acNums = json.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum || []
        const contest = json.data?.userContestRanking || {}

        const getCount = (diff) => acNums.find(a => a.difficulty === diff)?.count || 0
        const getTotal = (diff) => allCounts.find(a => a.difficulty === diff)?.count || 0

        const statsData = {
          totalSolved: getCount('All'),
          easySolved: getCount('Easy'),
          mediumSolved: getCount('Medium'),
          hardSolved: getCount('Hard'),
          totalQuestions: getTotal('All'),
          easyTotal: getTotal('Easy'),
          mediumTotal: getTotal('Medium'),
          hardTotal: getTotal('Hard'),
          contestRating: Math.round(contest.rating || 0),
          contestRanking: contest.globalRanking || 0,
          topPercentage: contest.topPercentage || 0,
          contestsAttended: contest.attendedContestsCount || 0,
        }

        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ data: statsData, timestamp: Date.now() }))
        } catch {}

        setData({ ...statsData, loading: false, error: null })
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

    fetchStats()
    return () => { cancelled = true }
  }, [])

  const totalPercent = data.totalQuestions > 0
    ? Math.round((data.totalSolved / data.totalQuestions) * 100) : 0

  return { ...data, totalPercent, username: LEETCODE_USERNAME }
}
