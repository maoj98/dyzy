import { FunnelChart as RechartsFunnelChart, Funnel, LabelList, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import type { FunnelData } from '../optimizer/types';

interface FunnelChartProps {
  data: FunnelData[];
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
    <div className="h-[300px] w-full pr-12">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsFunnelChart>
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#f1f5f9',
              fontSize: '12px',
            }}
            formatter={(value: number, name: string, props: { payload?: FunnelData }) => {
              const count = props?.payload?.count ?? 0;
              return [
                `¥${value.toLocaleString()} (${count} 项)`,
                name
              ];
            }}
          />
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
              fill="#e2e8f0"
              fontSize="11"
              dataKey="stage"
              offset={8}
            />
            <LabelList
              position="center"
              fill="#ffffff"
              fontSize="12"
              fontWeight="bold"
              dataKey="count"
            />
          </Funnel>
        </RechartsFunnelChart>
      </ResponsiveContainer>
    </div>
  );
}
