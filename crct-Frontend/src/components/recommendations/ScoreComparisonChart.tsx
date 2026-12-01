import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface Props {
  chinaRecs: { item: string; score: number }[]
  usaRecs: { item: string; score: number }[]
}

// Helper to wrap long text (max 20 chars per line, max 2 lines)
function wrapText(text: string, maxLineLength = 20, maxLines = 2) {
  const words = text.split(' ')
  let lines: string[] = []
  let currentLine = ''
  
  for (const word of words) {
    if ((currentLine + word).length > maxLineLength) {
      if (lines.length < maxLines - 1) {
        lines.push(currentLine.trim())
        currentLine = word + ' '
      } else {
        // Last line: just add remaining
        const remaining = currentLine + word
        lines.push(remaining.length > maxLineLength ? remaining.slice(0, maxLineLength - 3) + '...' : remaining)
        currentLine = ''
        break
      }
    } else {
      currentLine += word + ' '
    }
  }
  if (currentLine.trim() && lines.length < maxLines) {
    lines.push(currentLine.trim())
  }
  return lines.join('\n')
}

export default function ScoreComparisonChart({ chinaRecs, usaRecs }: Props) {
  // Merge items from both lists
  const allItems = new Set([
    ...chinaRecs.map(r => r.item),
    ...usaRecs.map(r => r.item)
  ])

  const data = Array.from(allItems).map(item => {
    const china = chinaRecs.find(r => r.item === item)
    const usa = usaRecs.find(r => r.item === item)
    // Wrap long names
    const wrappedName = wrapText(item, 22, 2)
    return {
      name: wrappedName,
      fullName: item,
      China: china?.score || 0,
      USA: usa?.score || 0,
    }
  })

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const fullName = data.find(d => d.name === label)?.fullName || label
      return (
        <div className="bg-white p-2 border border-gray-200 rounded shadow-md text-sm max-w-xs">
          <p className="font-semibold mb-1 break-words">{fullName}</p>
          {payload.map((p: any) => (
            <p key={p.dataKey} style={{ color: p.color }}>
              {p.dataKey}: {(p.value * 100).toFixed(1)}%
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  // Custom YAxis tick to render wrapped text with proper height
  const renderYAxisTick = (props: any) => {
    const { x, y, payload } = props
    const lines = payload.value.split('\n')
    const lineHeight = 16
    const startY = y - (lines.length - 1) * lineHeight / 2
    return (
      <g transform={`translate(${x - 10}, ${startY})`}>
        {lines.map((line: string, idx: number) => (
          <text
            key={idx}
            x={0}
            y={idx * lineHeight}
            textAnchor="end"
            fontSize={11}
            fill="#374151"
            className="whitespace-pre-wrap"
          >
            {line}
          </text>
        ))}
      </g>
    )
  }

  return (
    <div className="mt-8 p-4 bg-white rounded-lg shadow border border-gray-100 overflow-x-auto">
      <h3 className="font-semibold text-gray-800 mb-4 text-center">
        📊 Score Comparison: China (red) vs USA (blue)
      </h3>
      <ResponsiveContainer width="100%" height={450}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 20, right: 30, left: 140, bottom: 20 }}
        >
          <XAxis
            type="number"
            domain={[0, 1]}
            tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
            tick={{ fontSize: 11 }}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={130}
            tick={renderYAxisTick}
            interval={0}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: 10 }} />
          <Bar dataKey="China" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} />
          <Bar dataKey="USA" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-gray-400 text-center mt-2">
        Hover over bars to see full product names.
      </p>
    </div>
  )
}