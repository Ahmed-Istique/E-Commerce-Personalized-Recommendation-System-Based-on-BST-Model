import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface Props {
  data?: {
    epochs: number[]
    train_loss: number[]
    val_loss: number[]
  } | null
}

export default function TrainingCurve({ data }: Props) {
  if (!data || !data.epochs) {
    return (
      <div className="card">
        <h3 className="font-semibold text-gray-800 mb-1">Training Curve</h3>
        <p className="text-sm text-gray-500">Training history not available.</p>
      </div>
    )
  }

  const chartData = data.epochs.map((epoch, idx) => ({
    epoch,
    train_loss: data.train_loss[idx],
    val_loss: data.val_loss[idx],
  }))

  return (
    <div className="card">
      <h3 className="font-semibold text-gray-800 mb-1">Training Curve — Loss over Epochs</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <XAxis dataKey="epoch" label={{ value: 'Epoch', position: 'insideBottom', offset: -5 }} />
          <YAxis domain={[0, 0.3]} label={{ value: 'Loss', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="train_loss" stroke="#3b82f6" name="Train Loss" strokeWidth={2} />
          <Line type="monotone" dataKey="val_loss" stroke="#ef4444" name="Validation Loss" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
