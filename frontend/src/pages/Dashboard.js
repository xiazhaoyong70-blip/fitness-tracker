import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useLocation } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [statsRes, recordsRes] = await Promise.all([
        axios.get('/api/records/statistics', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/records/', {
          headers: { Authorization: `Bearer ${token}` },
          params: { page_size: 5 }
        })
      ]);
      setStats(statsRes.data);
      setRecentRecords(recordsRes.data.records || []);
    } catch (err) {
      console.error('获取数据失败', err);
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

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '60vh'
      }}>
        <div style={{ fontSize: '20px', color: '#666' }}>加载中...</div>
      </div>
    );
  }

  const formatDuration = (minutes) => {
    if (!minutes) return '0小时';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}小时${mins > 0 ? `${mins}分钟` : ''}` : `${mins}分钟`;
  };

  const getExerciseIcon = (type) => {
    const icons = {
      '跑步': '🏃',
      '椭圆机': '🏋️',
      '健身房器械': '🏋️',
      '游泳': '🏊',
      '羽毛球': '🏸',
      '篮球': '🏀',
      '足球': '⚽',
      '瑜伽': '🧘',
      '骑行': '🚴',
      '登山': '🧗',
      '跳绳': '🪢',
      '健身操': '💃'
    };
    return icons[type] || '🏃';
  };

  const StatCard = ({ icon, label, value, color }) => (
    <div style={{
      backgroundColor: 'white',
      padding: '24px',
      borderRadius: '16px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.12)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
    }}
    >
      <div style={{
        fontSize: '40px',
        lineHeight: 1
      }}>
        {icon}
      </div>
      <div>
        <div style={{
          fontSize: '32px',
          fontWeight: '700',
          color: color || '#1a1a2e'
        }}>
          {value}
        </div>
        <div style={{
          fontSize: '14px',
          color: '#6b7280',
          fontWeight: '500',
          marginTop: '2px'
        }}>
          {label}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      backgroundColor: '#f5f7fa',
      minHeight: '100vh',
      padding: '40px'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{
            fontSize: '36px',
            fontWeight: '700',
            color: '#1a1a2e',
            margin: '0 0 10px 0'
          }}>
            欢迎回来！
          </h1>
          <p style={{
            fontSize: '18px',
            color: '#6b7280',
            margin: 0
          }}>
            今天也要坚持运动哦 💪
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
          marginBottom: '32px'
        }}>
          <StatCard 
            icon="🏃" 
            label="总运动次数" 
            value={stats?.total_records || 0}
            color="#1a1a2e"
          />
          <StatCard 
            icon="⏱️" 
            label="总运动时长" 
            value={formatDuration(stats?.total_duration)}
            color="#1a1a2e"
          />
          <StatCard 
            icon="🔥" 
            label="总消耗卡路里" 
            value={stats?.total_calories || 0}
            color="#1a1a2e"
          />
          <StatCard 
            icon="⭐" 
            label="最常运动" 
            value={stats?.most_frequent_exercise || '-'}
            color="#1a1a2e"
          />
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '32px',
          borderRadius: '20px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          marginBottom: '32px'
        }}>
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{
              fontSize: '22px',
              fontWeight: '700',
              color: '#1a1a2e',
              margin: '0 0 8px 0'
            }}>
              快速打卡
            </h2>
            <p style={{
              fontSize: '16px',
              color: '#6b7280',
              margin: 0
            }}>
              记录您今天的运动，保持健康习惯！
            </p>
          </div>
          <Link 
            to="/records" 
            style={{
              display: 'inline-block',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '12px 32px',
              borderRadius: '10px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '16px',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 25px rgba(102, 126, 234, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
            }}
          >
            开始打卡
          </Link>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '32px',
          borderRadius: '20px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <h2 style={{
              fontSize: '22px',
              fontWeight: '700',
              color: '#1a1a2e',
              margin: 0
            }}>
              最近记录
            </h2>
            <Link 
              to="/records" 
              style={{
                color: '#667eea',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '15px',
                transition: 'opacity 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              查看全部
            </Link>
          </div>

          {recentRecords.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: '#9ca3af'
            }}>
              <p style={{ fontSize: '16px', margin: 0 }}>暂无记录，开始您的第一次运动吧！</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recentRecords.map((record) => (
                <div key={record.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px 0',
                  borderBottom: record !== recentRecords[recentRecords.length - 1] ? '1px solid #f3f4f6' : 'none'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '32px' }}>
                      {getExerciseIcon(record.exercise_type)}
                    </span>
                    <div>
                      <div style={{
                        fontSize: '16px',
                        fontWeight: '600',
                        color: '#1a1a2e',
                        marginBottom: '4px'
                      }}>
                        {record.exercise_type}
                      </div>
                      <div style={{
                        fontSize: '14px',
                        color: '#9ca3af',
                        display: 'flex',
                        gap: '16px'
                      }}>
                        <span>📅 {record.start_time ? record.start_time.substring(0, 16) : ''}</span>
                        <span>⏱️ {record.duration_minutes}分钟</span>
                        {record.calories && <span>🔥 {record.calories}千卡</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '32px',
          borderRadius: '20px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          marginTop: '32px'
        }}>
          <h2 style={{
            fontSize: '22px',
            fontWeight: '700',
            color: '#1a1a2e',
            margin: '0 0 8px 0'
          }}>
            数据统计
          </h2>
          <p style={{
            fontSize: '16px',
            color: '#6b7280',
            margin: '0 0 24px 0'
          }}>
            查看您的运动趋势和详细数据分析
          </p>
          <Link 
            to="/statistics" 
            style={{
              display: 'inline-block',
              backgroundColor: '#f3f4f6',
              color: '#374151',
              padding: '12px 28px',
              borderRadius: '10px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '15px',
              transition: 'background-color 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e5e7eb';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f3f4f6';
            }}
          >
            查看统计
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
