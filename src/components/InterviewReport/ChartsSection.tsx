import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { TrendingUp, BarChart3 } from "lucide-react";

interface SkillData {
  name: string;
  score: number;
  category: string;
}

interface ChartsSectionProps {
  skillsData: SkillData[];
  totalScore: number;
  maxPossibleScore: number;
}

// Professional orangish-yellow gradient color palette for 17+ skills
const COLORS = [
  '#D97706', '#F59E0B', '#FBBF24', '#FCD34D', '#FEF3C7', '#FDE68A', '#F3E8FF',
  '#EAB308', '#CA8A04', '#A16207', '#92400E', '#B45309', '#D97706', '#F59E0B',
  '#FBBF24', '#FCD34D', '#FEF3C7', '#FDE68A', '#F3E8FF', '#EAB308', '#CA8A04'
];

export const ChartsSection = ({ skillsData, totalScore, maxPossibleScore }: ChartsSectionProps) => {
  // Prepare pie chart data with all individual skills
  const pieData = skillsData.map((skill, index) => ({
    name: skill.name.length > 12 ? skill.name.substring(0, 12) + '...' : skill.name,
    value: skill.score,
    fullName: skill.name,
    category: skill.category,
    color: COLORS[index % COLORS.length]
  }));

  // Custom label function for pie chart
  const renderLabel = ({ value }: { value: number }) => {
    return `${value}`;
  };

  // Prepare bar chart data with all skills
  const barData = [...skillsData]
    .sort((a, b) => b.score - a.score)
    .map(skill => ({
      name: skill.name.length > 15 ? skill.name.substring(0, 15) + '...' : skill.name,
      score: skill.score,
      fullName: skill.name,
      category: skill.category
    }));

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-orange-900 mb-2" style={{textShadow: '0 2px 4px rgba(245, 158, 11, 0.3)'}}>Performance Analysis</h2>
        <p className="text-orange-700 font-medium">Comprehensive breakdown of your interview assessment for your behavioral & verbal features</p>
      </div>
      
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Pie Chart - All Individual Skills */}
        <Card className="p-8 bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 border-2 border-orange-200 shadow-xl">
          <div className="flex items-center mb-6">
            <div className="bg-gradient-to-br from-orange-200 to-yellow-200 p-3 rounded-xl mr-4 shadow-md">
              <TrendingUp className="h-6 w-6 text-orange-700" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-orange-900">Distribution View</h3>
              <p className="text-orange-600 text-sm font-medium">Score distribution across all 16 features</p>
            </div>
          </div>
          
          <div className="relative">
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderLabel}
                  outerRadius={140}
                  innerRadius={0}
                  fill="#8884d8"
                  dataKey="value"
                  stroke="#ffffff"
                  strokeWidth={1}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name, props) => [
                    `Score: ${value}/10`,
                    props.payload.fullName
                  ]}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.category || ''}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Total score display below chart */}
            <div className="flex items-center justify-center mt-6">
              <div className="text-center bg-gradient-to-r from-orange-200 to-yellow-200 rounded-full px-8 py-4 shadow-lg border-2 border-orange-300">
                <div className="text-4xl font-bold text-orange-900">{totalScore.toFixed(1)}</div>
                <div className="text-sm text-orange-700 font-medium">/ {maxPossibleScore}</div>
                <div className="text-xs text-orange-600 font-medium">Total Score</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Bar Chart - Individual Feature Breakdown */}
        <Card className="p-8 bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 border-2 border-orange-200 shadow-xl">
          <div className="flex items-center mb-6">
            <div className="bg-gradient-to-br from-orange-200 to-yellow-200 p-3 rounded-xl mr-4 shadow-md">
              <BarChart3 className="h-6 w-6 text-orange-700" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-orange-900">Comparison view</h3>
              <p className="text-orange-600 text-sm font-medium">Score out of 10 for each assessment criteria</p>
            </div>
          </div>
          
          <ResponsiveContainer width="100%" height={400}>
            <BarChart 
              data={barData} 
              margin={{ top: 20, right: 30, left: 20, bottom: 100 }}
              barCategoryGap="15%"
            >
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D97706" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#B45309" stopOpacity={1} />
                </linearGradient>
              </defs>
              <CartesianGrid 
                strokeDasharray="2 2" 
                stroke="hsl(var(--border))" 
                opacity={0.4}
                horizontal={true}
                vertical={false}
              />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={120}
                fontSize={10}
                stroke="hsl(var(--muted-foreground))"
                interval={0}
                axisLine={false}
                tickLine={false}
                tick={{ fontWeight: 500 }}
              />
              <YAxis 
                domain={[0, 10]}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                axisLine={false}
                tickLine={false}
                tick={{ fontWeight: 500 }}
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip 
                formatter={(value, name, props) => [
                  `${value}/10`,
                  props.payload.fullName
                ]}
                labelFormatter={(label, payload) => `${payload?.[0]?.payload?.fullName || label}`}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '12px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px'
                }}
                cursor={{ fill: 'hsl(var(--muted))', opacity: 0.2 }}
              />
              <Bar 
                dataKey="score" 
                fill="url(#barGradient)"
                radius={[8, 8, 0, 0]}
                stroke="none"
                strokeWidth={0}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Overall Statistics */}
      <Card className="p-8 bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 border-2 border-orange-200 shadow-xl">
        <h3 className="text-xl font-bold text-orange-900 mb-6 text-center" style={{textShadow: '0 2px 4px rgba(245, 158, 11, 0.3)'}}>Performance Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-3 p-4 rounded-lg bg-gradient-to-br from-orange-200 to-yellow-200 shadow-md border border-orange-300">
            <p className="text-3xl font-bold text-orange-900">{totalScore.toFixed(1)}</p>
            <p className="text-sm text-orange-700 font-medium">Total Score</p>
            <p className="text-xs text-orange-600 font-medium">Out of {maxPossibleScore}</p>
          </div>
          <div className="space-y-3 p-4 rounded-lg bg-gradient-to-br from-orange-200 to-yellow-200 shadow-md border border-orange-300">
            <p className="text-3xl font-bold text-orange-900">{(totalScore / skillsData.length).toFixed(1)}</p>
            <p className="text-sm text-orange-700 font-medium">Average Score</p>
            <p className="text-xs text-orange-600 font-medium">Per skill</p>
          </div>
          <div className="space-y-3 p-4 rounded-lg bg-gradient-to-br from-orange-200 to-yellow-200 shadow-md border border-orange-300">
            <p className="text-3xl font-bold text-orange-900">{skillsData.length}</p>
            <p className="text-sm text-orange-700 font-medium">No. of</p>
            <p className="text-xs text-orange-600 font-medium">Features evaluated</p>
          </div>
          <div className="space-y-3 p-4 rounded-lg bg-gradient-to-br from-orange-200 to-yellow-200 shadow-md border border-orange-300">
            <p className="text-3xl font-bold text-orange-900">{((totalScore / maxPossibleScore) * 100).toFixed(0)}%</p>
            <p className="text-sm text-orange-700 font-medium">Overall Percentage</p>
            <p className="text-xs text-orange-600 font-medium">Total performance</p>
          </div>
        </div>
      </Card>
    </div>
  );
};
