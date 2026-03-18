import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';

const Statistics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const location = useLocation();

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/records/statistics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(response.data);
    } catch (err) {
      console.error('获取统计数据失败', err);
    } finally {
      setLoading(false);
    }
  };

  // 当路由变化时重新获取数据
  useEffect(() => {
    fetchData();
  }, [location.pathname]);

  // 监听数据更新事件
  useEffect(() => {
    const handleDataUpdated = () => {
      fetchData();
    };
    window.addEventListener('dataUpdated', handleDataUpdated);
    
    return () => {
      window.removeEventListener('dataUpdated', handleDataUpdated);
    };
  }, []);

  const formatDuration = (minutes) => {
    if (!minutes) return '0小时0分钟';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}小时${mins}分钟`;
    }
    return `${mins}分钟`;
  };

  if (loading) {
    return (
      <div style={{
        backgroundColor: '#f5f7fa',
        minHeight: '100vh',
        padding: '40px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{
          fontSize: '18px',
          color: '#667eea',
          fontWeight: '600'
        }}>
          加载中...
        </div>
      </div>
    );
  }

  const typePieOption = {
    title: { 
      text: '运动类型分布', 
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: '#1a1a2e'
      }
    },
    tooltip: { trigger: 'item' },
    legend: { 
      orient: 'vertical', 
      left: 'left', 
      top: 'middle',
      textStyle: {
        fontSize: 13,
        color: '#374151'
      }
    },
    series: [
      {
        name: '运动类型',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
        data: data?.exercise_type_distribution ? 
          Object.entries(data.exercise_type_distribution).map(([name, value]) => ({ name, value })) : [],
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          }
        }
      }
    ]
  };

  const calorieTrendOption = {
    title: { 
      text: '卡路里消耗趋势', 
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: '#1a1a2e'
      }
    },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: data?.calorie_trend?.map(d => d.date) || [],
      axisLabel: {
        color: '#6b7280',
        fontSize: 12
      },
      axisLine: {
        lineStyle: {
          color: '#e5e7eb'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '千卡',
      axisLabel: {
        color: '#6b7280',
        fontSize: 12
      },
      nameTextStyle: {
        color: '#374151',
        fontSize: 12
      },
      axisLine: {
        lineStyle: {
          color: '#e5e7eb'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f3f4f6'
        }
      }
    },
    series: [
      {
        name: '卡路里',
        type: 'line',
        data: data?.calorie_trend?.map(d => d.calories) || [],
        smooth: true,
        itemStyle: { color: '#667eea' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(102, 126, 234, 0.4)' },
              { offset: 1, color: 'rgba(102, 126, 234, 0.05)' }
            ]
          }
        },
        lineStyle: {
          width: 3
        }
      }
    ]
  };

  const durationTrendOption = {
    title: { 
      text: '运动时长趋势', 
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: '#1a1a2e'
      }
    },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: data?.duration_trend?.map(d => d.date) || [],
      axisLabel: {
        color: '#6b7280',
        fontSize: 12
      },
      axisLine: {
        lineStyle: {
          color: '#e5e7eb'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '分钟',
      axisLabel: {
        color: '#6b7280',
        fontSize: 12
      },
      nameTextStyle: {
        color: '#374151',
        fontSize: 12
      },
      axisLine: {
        lineStyle: {
          color: '#e5e7eb'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f3f4f6'
        }
      }
    },
    series: [
      {
        name: '运动时长',
        type: 'line',
        data: data?.duration_trend?.map(d => d.duration) || [],
        smooth: true,
        itemStyle: { color: '#764ba2' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(118, 75, 162, 0.4)' },
              { offset: 1, color: 'rgba(118, 75, 162, 0.05)' }
            ]
          }
        },
        lineStyle: {
          width: 3
        }
      }
    ]
  };

  const monthlyStatsOption = {
    title: { 
      text: '月度运动统计', 
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: '#1a1a2e'
      }
    },
    tooltip: { 
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: { 
      data: ['运动次数', '运动时长(小时)'],
      textStyle: {
        color: '#374151',
        fontSize: 12
      },
      top: 30
    },
    grid: {
      top: 70,
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data?.monthly_stats?.map(d => d.month) || [],
      axisLabel: {
        color: '#6b7280',
        fontSize: 12
      },
      axisLine: {
        lineStyle: {
          color: '#e5e7eb'
        }
      }
    },
    yAxis: [
      { 
        type: 'value', 
        name: '次数',
        position: 'left',
        axisLabel: {
          color: '#6b7280',
          fontSize: 12,
          // 确保Y轴刻度显示为整数
          formatter: function(value) {
            return Math.round(value);
          }
        },
        nameTextStyle: {
          color: '#374151',
          fontSize: 12
        },
        axisLine: {
          lineStyle: {
            color: '#e5e7eb'
          }
        },
        splitLine: {
          lineStyle: {
            color: '#f3f4f6'
          }
        },
        // 确保刻度间隔为1，避免重复数字
        minInterval: 1
      },
      { 
        type: 'value', 
        name: '小时', 
        position: 'right',
        axisLabel: {
          color: '#6b7280',
          fontSize: 12
        },
        nameTextStyle: {
          color: '#374151',
          fontSize: 12
        },
        axisLine: {
          lineStyle: {
            color: '#e5e7eb'
          }
        },
        splitLine: {
          show: false
        },
        // 自动调整刻度范围
        scale: true
      }
    ],
    series: [
      {
        name: '运动次数',
        type: 'bar',
        data: data?.monthly_stats?.map(d => Math.round(d.count)) || [],
        barWidth: '30%',
        barGap: '20%',
        barCategoryGap: '30%',
        itemStyle: { 
          color: '#667eea',
          borderRadius: [6, 6, 0, 0]
        }
      },
      {
        name: '运动时长(小时)',
        type: 'bar',
        yAxisIndex: 1,
        data: data?.monthly_stats?.map(d => (d.duration / 60).toFixed(1)) || [],
        barWidth: '30%',
        barGap: '20%',
        barCategoryGap: '30%',
        itemStyle: { 
          color: '#9333ea',
          borderRadius: [6, 6, 0, 0]
        }
      }
    ],
    // 响应式配置
    responsive: true,
    // 窗口大小改变时重新计算
    animationDurationUpdate: 300
  };

  const statCards = [
    {
      label: '总运动次数',
      value: data?.total_records || 0,
      icon: '🏃',
      color: '#1a1a2e'
    },
    {
      label: '运动总时长',
      value: formatDuration(data?.total_duration),
      icon: '⏱️',
      color: '#1a1a2e'
    },
    {
      label: '总消耗卡路里',
      value: data?.total_calories || 0,
      icon: '🔥',
      color: '#1a1a2e'
    },
    {
      label: '最常运动',
      value: data?.most_frequent_exercise || '-',
      icon: '⭐',
      color: '#1a1a2e'
    }
  ];

  return (
    <div style={{
      backgroundColor: '#f5f7fa',
      minHeight: '100vh',
      padding: '40px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px'
        }}>
          <h1 style={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#1a1a2e',
            margin: 0
          }}>
            数据统计
          </h1>
          <div style={{
            display: 'flex',
            gap: '10px'
          }}>
            <button
              style={{
                padding: '8px 16px',
                backgroundColor: 'white',
                color: '#374151',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontWeight: '500',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              近1个月
            </button>
          </div>
        </div>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginBottom: '24px'
        }}>
          {statCards.map((stat, index) => (
            <div
              key={index}
              style={{
                backgroundColor: 'white',
                padding: '20px',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px'
              }}>
                <div style={{
                  fontSize: '32px',
                  lineHeight: 1
                }}>
                  {stat.icon}
                </div>
              </div>
              <p style={{
                fontSize: '13px',
                fontWeight: '500',
                color: '#6b7280',
                margin: '0 0 8px 0'
              }}>
                {stat.label}
              </p>
              <p style={{
                fontSize: '28px',
                fontWeight: '700',
                color: stat.color,
                margin: 0
              }}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
          }}>
            <ReactECharts option={typePieOption} style={{ height: '320px' }} />
          </div>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
          }}>
            <ReactECharts option={calorieTrendOption} style={{ height: '320px' }} />
          </div>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
          }}>
            <ReactECharts option={durationTrendOption} style={{ height: '320px' }} />
          </div>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
          }}>
            <ReactECharts option={monthlyStatsOption} style={{ height: '320px' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
