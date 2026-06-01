import { FunnelChart as RechartsFunnelChart, Funnel, LabelList, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import type { FunnelData } from '../optimizer/types';

interface FunnelChartProps {
  data: FunnelData[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: FunnelData }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div
      style={{
        backgroundColor: '#0f172a',
        border: '1px solid #475569',
        borderRadius: '8px',
        padding: '12px 16px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
      }}
    >
      <p style={{ color: '#ffffff', fontSize: '15px', fontWeight: 700, margin: '0 0 6px 0' }}>
        {item.stage}
      </p>
      <p style={{ color: '#38bdf8', fontSize: '14px', fontWeight: 600, margin: '0 0 4px 0' }}>
        成本：¥{item.value.toLocaleString()}
      </p>
      <p style={{ color: '#a5f3fc', fontSize: '13px', fontWeight: 500, margin: 0 }}>
        资源数：{item.count} 项
      </p>
    </div>
  );
}

export default function FunnelChart({ data }: FunnelChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center text-slate-500 text-sm">
        暂无漏斗数据
      </div>
    );
  }

  const chartData = data.map((item) => ({
    ...item,
    fill: item.color,
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsFunnelChart margin={{ top: 10, right: 140, bottom: 10, left: 10 }}>
          <Tooltip content={<CustomTooltip />} />
          <Funnel
            dataKey="value"
            nameKey="stage"
            data={chartData}
            isAnimationActive={false}
            stroke="#0f172a"
            strokeWidth={1}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
            <LabelList
              position="right"
              fill="#ffffff"
              stroke="none"
              fontSize={14}
              fontWeight={600}
              dataKey="stage"
              offset={16}
            />
            <LabelList
              position="center"
              fill="#ffffff"
              stroke="none"
              fontSize={18}
              fontWeight={700}
              dataKey="count"
            />
          </Funnel>
        </RechartsFunnelChart>
      </ResponsiveContainer>
    </div>
  );
}
