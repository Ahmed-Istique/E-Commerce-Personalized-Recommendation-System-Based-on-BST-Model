import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import type { RegionalMetric } from '../../types'

interface Props {
  data: RegionalMetric[]
}

export default function RegionalChart({ data }: Props) {
  return (
    <div className="card">
      <h3 className="font-semibold text-gray-800 mb-4">
        Cross-Regional AUC — China vs USA
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="model_name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} domain={[0, 1]} />
          <Tooltip />
          <Legend />
          <Bar dataKey="china_auc" name="China AUC" fill="#E53E3E" radius={[4,4,0,0]} />
          <Bar dataKey="usa_auc"   name="USA AUC"   fill="#3182CE" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}