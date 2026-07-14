export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  try {
    const { query, variables } = req.body
    if (!query || !variables?.username) {
      return res.status(400).json({ error: 'query and variables.username required' })
    }

    const lcRes = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Referer': 'https://leetcode.com/',
        'Origin': 'https://leetcode.com',
      },
      body: JSON.stringify({ query, variables }),
    })

    if (!lcRes.ok) {
      return res.status(lcRes.status).json({ error: `LeetCode HTTP ${lcRes.status}` })
    }

    const data = await lcRes.json()
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
