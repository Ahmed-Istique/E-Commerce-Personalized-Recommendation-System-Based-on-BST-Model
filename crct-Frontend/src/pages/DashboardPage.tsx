import { useEffect, useState } from 'react';
import { getMetrics } from '../api/crctApi';
import api from '../api/crctApi';
import type { MetricsResponse, ModelMetric, RegionalMetric } from '../types';
import ModelCompareChart from '../components/dashboard/ModelCompareChart';
import RegionalChart from '../components/dashboard/RegionalChart';
import AblationChart from '../components/dashboard/AblationChart';
import TrainingCurve from '../components/dashboard/TrainingCurve';
import useStore from '../store/useStore'; // for user role check (optional)

export default function DashboardPage() {
  const { user } = useStore();
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [trainingHistory, setTrainingHistory] = useState<{ epochs: number[]; train_loss: number[]; val_loss: number[] } | null>(null);
  
  // Admin controls state
  const [uploading, setUploading] = useState(false);
  const [training, setTraining] = useState(false);
  const [trainingMessage, setTrainingMessage] = useState('');

  // Extra guard – though route already protects, keep for safety
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-950 flex items-center justify-center">
        <div className="text-center text-red-400 py-20">Access denied. Admin only.</div>
      </div>
    );
  }

  useEffect(() => {
    getMetrics()
      .then(setMetrics)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    api.get('/training-history')
      .then(res => setTrainingHistory(res.data))
      .catch(err => console.error('Failed to load training history:', err));
  }, []);

  // Handle dataset upload
  const handleDatasetUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append('dataset', file);
    
    try {
      // Adjust endpoint as needed: '/upload-dataset' or '/upload'
      await api.post('/upload-dataset', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert(`Dataset "${file.name}" uploaded successfully!`);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Check backend logs.');
    } finally {
      setUploading(false);
    }
  };

  // Handle model training
  const handleTrainModel = async () => {
    setTraining(true);
    setTrainingMessage('Training started...');
    try {
      // Adjust endpoint as needed: '/train' or '/train-crct'
      const response = await api.post('/train');
      setTrainingMessage(response.data.message || 'Training completed!');
      // Optionally refresh metrics after training
      const newMetrics = await getMetrics();
      setMetrics(newMetrics);
      // Refresh training history as well
      const historyRes = await api.get('/training-history');
      setTrainingHistory(historyRes.data);
    } catch (error) {
      console.error('Training failed:', error);
      setTrainingMessage('Training failed. Check backend.');
    } finally {
      setTraining(false);
      // Clear message after 3 seconds
      setTimeout(() => setTrainingMessage(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-950">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="bg-white/10 backdrop-blur-sm rounded-2xl h-72 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-950 flex items-center justify-center">
        <div className="text-center text-gray-300 py-20">
          Failed to load metrics. Make sure backend is running.
        </div>
      </div>
    );
  }

  const modelComparison: ModelMetric[] = [
    { model_name: 'DeepFM', auc: metrics.DeepFM.roc_auc, logloss: metrics.DeepFM.logloss },
    { model_name: 'DIN', auc: metrics.DIN.roc_auc, logloss: metrics.DIN.logloss },
    { model_name: 'CRCT', auc: metrics.CRCT.roc_auc, logloss: metrics.CRCT.logloss }
  ];

  const regionalComparison: RegionalMetric[] = [
    { model_name: 'DeepFM', china_auc: metrics.DeepFM.per_region.China.roc_auc, usa_auc: metrics.DeepFM.per_region.USA.roc_auc },
    { model_name: 'DIN', china_auc: metrics.DIN.per_region.China.roc_auc, usa_auc: metrics.DIN.per_region.USA.roc_auc },
    { model_name: 'CRCT', china_auc: metrics.CRCT.per_region.China.roc_auc, usa_auc: metrics.CRCT.per_region.USA.roc_auc }
  ];

  const crctFullAuc = metrics.CRCT?.roc_auc;
  const crctNoRegionAuc = metrics.CRCT_NoRegion?.roc_auc;
  const gateContribution = crctFullAuc && crctNoRegionAuc
    ? Number(((crctFullAuc - crctNoRegionAuc) / crctNoRegionAuc * 100).toFixed(1))
    : undefined;

  const crctAuc = metrics.CRCT.roc_auc;
  const bestBaselineAuc = Math.max(metrics.DeepFM.roc_auc, metrics.DIN.roc_auc);
  const improvement = ((crctAuc - bestBaselineAuc) / bestBaselineAuc) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-950">
      <div className="relative z-10 page-container px-4 md:px-6 py-6 md:py-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          {/* Header with admin controls row */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-violet-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                  Research Dashboard
                </h1>
                <p className="text-base text-gray-300 mt-2">
                  CRCT model performance vs baselines — real results from Kaggle training
                </p>
              </div>
              <div className="flex gap-3">
                {/* Upload Dataset Button */}
                <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-md">
                  {uploading ? 'Uploading...' : 'Upload Dataset'}
                  <input
                    type="file"
                    accept=".csv,.json,.parquet"
                    onChange={handleDatasetUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                {/* Train Model Button */}
                <button
                  onClick={handleTrainModel}
                  disabled={training}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition shadow-md ${
                    training ? 'bg-gray-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {training ? 'Training...' : 'Train CRCT Model'}
                </button>
              </div>
            </div>
            {trainingMessage && (
              <div className="mt-3 text-sm text-green-300 bg-green-900/30 p-2 rounded-lg">
                {trainingMessage}
              </div>
            )}
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center border border-white/20 shadow-lg">
              <p className="text-xs text-gray-300 mb-1">CRCT AUC</p>
              <p className="text-2xl font-bold text-green-400">{crctAuc.toFixed(4)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center border border-white/20 shadow-lg">
              <p className="text-xs text-gray-300 mb-1">Best Baseline (DIN)</p>
              <p className="text-2xl font-bold text-gray-200">{bestBaselineAuc.toFixed(4)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center border border-white/20 shadow-lg">
              <p className="text-xs text-gray-300 mb-1">Relative Improvement</p>
              <p className={`text-2xl font-bold ${improvement >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
                {improvement >= 0 ? '+' : ''}{improvement.toFixed(2)}%
              </p>
            </div>
          </div>

          {/* First row: two charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ModelCompareChart data={modelComparison} />
            <RegionalChart data={regionalComparison} />
          </div>

          {/* Second row: Ablation and Training Curve */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AblationChart crctFullAuc={crctFullAuc} crctNoRegionAuc={crctNoRegionAuc} gateContribution={gateContribution} />
            <TrainingCurve data={trainingHistory} />
          </div>

          {/* Claim message */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 shadow-lg">
            <h3 className="font-semibold text-gray-200 mb-2">Thesis Claim Analysis</h3>
            <p className="text-sm text-gray-300 whitespace-pre-line">
              {metrics.claim_analysis.message}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}