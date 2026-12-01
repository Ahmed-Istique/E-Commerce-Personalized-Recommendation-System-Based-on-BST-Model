import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import type { ModelMetric } from '../../types'

interface Props {
  data: ModelMetric[]
}

export default function ModelCompareChart({ data }: Props) {
  return (
    <div className="card">
      <h3 className="font-semibold text-gray-800 mb-4">
        Model Comparison — AUC & LogLoss
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="model_name"
            tick={{ fontSize: 11 }}
            tickFormatter={v => v.replace(' (w/o Region)', '\n(no gate)')}
          />
          <YAxis tick={{ fontSize: 11 }} domain={[0, 1]} />
          <Tooltip />
          <Legend />
          <Bar dataKey="auc"     name="AUC"     fill="#38A169" radius={[4,4,0,0]} />
          <Bar dataKey="logloss" name="LogLoss" fill="#E53E3E" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}