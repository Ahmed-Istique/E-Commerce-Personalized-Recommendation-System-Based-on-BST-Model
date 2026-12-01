import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface Props {
  crctFullAuc?: number
  crctNoRegionAuc?: number
  gateContribution?: number
}

export default function AblationChart({ crctFullAuc, crctNoRegionAuc, gateContribution }: Props) {
  if (crctFullAuc === undefined || crctNoRegionAuc === undefined) {
    return (
      <div className="card">
        <h3 className="font-semibold text-gray-800 mb-1">Ablation Study — Regional Bias Gate</h3>
        <p className="text-sm text-gray-500">Ablation data not available from backend.</p>
      </div>
    )
  }

  const data = [
    { name: 'CRCT (w/o Gate)', auc: crctNoRegionAuc },
    { name: 'CRCT (Full)', auc: crctFullAuc },
  ]

  const contribution = gateContribution !== undefined
    ? gateContribution
    : Number(((crctFullAuc - crctNoRegionAuc) / crctNoRegionAuc * 100).toFixed(1))

  // Tooltip: return a string, ignore type issues with a simple function
  const formatTooltip = (value: any) => {
    if (typeof value === 'number') return value.toFixed(4)
    return value
  }

  return (
    <div className="card">
      <h3 className="font-semibold text-gray-800 mb-1">Ablation Study — Regional Bias Gate</h3>
      <p className="text-sm text-gray-500 mb-4">
        Gate contribution: <span className="font-semibold text-green-600">+{contribution}% AUC</span>
      </p>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} layout="vertical" margin={{ left: 80, right: 20, top: 20, bottom: 20 }}>
          <XAxis type="number" domain={[0.7, 0.78]} tickFormatter={(v) => (v as number).toFixed(3)} />
          <YAxis type="category" dataKey="name" width={100} />
          <Tooltip formatter={formatTooltip} />
          <Bar dataKey="auc" radius={[0, 4, 4, 0]}>
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={index === 1 ? '#3b82f6' : '#9ca3af'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-gray-400 text-center mt-2">
        Removing the regional bias gate reduces AUC by {(crctFullAuc - crctNoRegionAuc).toFixed(4)} points.
      </p>
    </div>
  )
}