import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Filler,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Radar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Filler,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const ChartWrapper = ({ type = 'bar', data, title }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { family: 'Plus Jakarta Sans', weight: '500' }
        }
      },
      title: {
        display: !!title,
        text: title,
        font: { family: 'Plus Jakarta Sans', size: 15, weight: '700' },
        padding: { bottom: 15 }
      }
    }
  };

  return (
    <div className="relative h-72 w-full rounded-2xl border border-borderLight bg-white p-6 shadow-sm">
      {type === 'bar' && <Bar data={data} options={options} />}
      {type === 'line' && <Line data={data} options={options} />}
      {type === 'radar' && <Radar data={data} options={options} />}
      {type === 'doughnut' && <Doughnut data={data} options={options} />}
    </div>
  );
};

export default ChartWrapper;
