import React, { useState, useEffect } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';

const Records = () => {
  const [records, setRecords] = useState([]);
  const [exerciseTypes, setExerciseTypes] = useState([]);
  const [intensityLevels, setIntensityLevels] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState({
    exercise_type: '',
    start_time: '',
    end_time: '',
    duration_minutes: '',
    calories: '',
    intensity: '',
    notes: ''
  });
  const [filters, setFilters] = useState({
    exercise_type: '',
    start_date: '',
    end_date: '',
    keyword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchExerciseTypes();
    fetchIntensityLevels();
    fetchRecords();
  }, [filters]);

  const fetchExerciseTypes = async () => {
    try {
      const response = await axios.get('/api/records/exercise-types');
      setExerciseTypes(response.data.types);
    } catch (err) {
      console.error('获取运动类型失败', err);
    }
  };

  const fetchIntensityLevels = async () => {
    try {
      const response = await axios.get('/api/records/intensity-levels');
      setIntensityLevels(response.data.levels);
    } catch (err) {
      console.error('获取运动强度失败', err);
    }
  };

  const fetchRecords = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = {};
      if (filters.exercise_type) params.exercise_type = filters.exercise_type;
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      if (filters.keyword) params.keyword = filters.keyword;

      const response = await axios.get('/api/records/', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setRecords(response.data.records || []);
    } catch (err) {
      console.error('获取记录失败', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const calculateDuration = () => {
    if (form.start_time && form.end_time) {
      const start = dayjs(form.start_time);
      const end = dayjs(form.end_time);
      const duration = end.diff(start, 'minute');
      if (duration > 0) {
        setForm({ ...form, duration_minutes: duration.toString() });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const requestData = {
        ...form,
        start_time: new Date(form.start_time).toISOString(),
        end_time: new Date(form.end_time).toISOString(),
        duration_minutes: parseInt(form.duration_minutes),
        calories: parseFloat(form.calories)
      };

      if (editingRecord) {
        // 编辑模式
        await axios.put(`/api/records/${editingRecord.id}`, requestData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessage('更新成功！');
      } else {
        // 添加模式
        await axios.post('/api/records/', requestData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessage('打卡成功！');
      }

      // 更新数据时间戳并触发数据更新事件
      localStorage.setItem('dataUpdatedAt', Date.now().toString());
      window.dispatchEvent(new CustomEvent('dataUpdated'));

      setForm({
        exercise_type: '',
        start_time: '',
        end_time: '',
        duration_minutes: '',
        calories: '',
        intensity: '',
        notes: ''
      });
      setEditingRecord(null);
      fetchRecords();

      // 延迟隐藏表单，让用户看到成功提示
      setTimeout(() => {
        setShowForm(false);
      }, 2000);
    } catch (err) {
      setMessage(editingRecord ? '更新失败，请重试' : '打卡失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    // 格式化时间，去掉秒和毫秒
    const formatDateTime = (dateStr) => {
      if (!dateStr) return '';
      return dateStr.substring(0, 16);
    };
    setForm({
      exercise_type: record.exercise_type,
      start_time: formatDateTime(record.start_time),
      end_time: formatDateTime(record.end_time),
      duration_minutes: record.duration_minutes.toString(),
      calories: record.calories.toString(),
      intensity: record.intensity || '',
      notes: record.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`/api/records/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchRecords();
        // 更新数据时间戳并触发数据更新事件
        localStorage.setItem('dataUpdatedAt', Date.now().toString());
        window.dispatchEvent(new CustomEvent('dataUpdated'));
      } catch (err) {
        console.error('删除记录失败', err);
      }
    }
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
            健身记录
          </h1>
          <button
            onClick={() => {
              setEditingRecord(null);
              setForm({
                exercise_type: '',
                start_time: '',
                end_time: '',
                duration_minutes: '',
                calories: '',
                intensity: '',
                notes: ''
              });
              setMessage('');
              setShowForm(!showForm);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              fontWeight: '600',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            <span style={{ fontSize: '16px' }}>+</span>
            添加记录
          </button>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '24px 28px',
          borderRadius: '16px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          marginBottom: '24px'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '24px'
          }}>
            <div style={{ boxSizing: 'border-box' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151'
              }}>运动类型</label>
              <select
                name="exercise_type"
                value={filters.exercise_type}
                onChange={handleFilterChange}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  boxSizing: 'border-box'
                }}
              >
                <option value="">全部</option>
                {exerciseTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div style={{ boxSizing: 'border-box' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151'
              }}>关键词</label>
              <input
                type="text"
                name="keyword"
                value={filters.keyword}
                onChange={handleFilterChange}
                placeholder="搜索备注..."
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div style={{ boxSizing: 'border-box' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151'
              }}>开始日期</label>
              <input
                type="date"
                name="start_date"
                value={filters.start_date}
                onChange={handleFilterChange}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div style={{ boxSizing: 'border-box' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151'
              }}>结束日期</label>
              <input
                type="date"
                name="end_date"
                value={filters.end_date}
                onChange={handleFilterChange}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
        </div>

        {showForm && (
          <div style={{
            backgroundColor: 'white',
            padding: '28px',
            borderRadius: '16px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            marginBottom: '24px'
          }}>
            {message && (
              <div style={{
                padding: '12px 16px',
                marginBottom: '20px',
                borderRadius: '8px',
                backgroundColor: message.includes('成功') ? '#d1fae5' : '#fee2e2',
                color: message.includes('成功') ? '#065f46' : '#991b1b',
                fontWeight: '500'
              }}>
                {message}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '24px',
                marginBottom: '20px'
              }}>
                <div style={{ boxSizing: 'border-box' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151'
                  }}>运动类型 *</label>
                  <select
                    name="exercise_type"
                    value={form.exercise_type}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: 'white',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="">请选择运动类型</option>
                    {exerciseTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div style={{ boxSizing: 'border-box' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151'
                  }}>运动强度 *</label>
                  <select
                    name="intensity"
                    value={form.intensity}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: 'white',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="">请选择运动强度</option>
                    {intensityLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
                <div style={{ boxSizing: 'border-box' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151'
                  }}>开始时间 *</label>
                  <input
                    type="datetime-local"
                    name="start_time"
                    value={form.start_time}
                    onChange={handleInputChange}
                    onBlur={calculateDuration}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div style={{ boxSizing: 'border-box' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151'
                  }}>结束时间 *</label>
                  <input
                    type="datetime-local"
                    name="end_time"
                    value={form.end_time}
                    onChange={handleInputChange}
                    onBlur={calculateDuration}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div style={{ boxSizing: 'border-box' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151'
                  }}>持续时长（分钟）*</label>
                  <input
                    type="number"
                    name="duration_minutes"
                    value={form.duration_minutes}
                    onChange={handleInputChange}
                    required
                    min="1"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div style={{ boxSizing: 'border-box' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151'
                  }}>消耗卡路里 *</label>
                  <input
                    type="number"
                    name="calories"
                    value={form.calories}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.1"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151'
                }}>备注（可选）</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="记录今天的运动感受..."
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {loading ? '提交中...' : '提交打卡'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm({
                      exercise_type: '',
                      start_time: '',
                      end_time: '',
                      duration_minutes: '',
                      calories: '',
                      intensity: '',
                      notes: ''
                    });
                    setEditingRecord(null);
                    setMessage('');
                  }}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        )}

        {records.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            padding: '60px 40px',
            borderRadius: '16px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '56px', marginBottom: '16px' }}>🏃</div>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#374151',
              margin: '0 0 8px 0'
            }}>
              暂无记录
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#9ca3af',
              margin: 0
            }}>
              点击"添加记录"开始您的第一次运动吧！
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {records.map((record) => (
              <div key={record.id} style={{
                backgroundColor: 'white',
                padding: '20px 24px',
                borderRadius: '16px',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
                    <div style={{
                      fontSize: '48px',
                      lineHeight: 1
                    }}>
                      {getExerciseIcon(record.exercise_type)}
                    </div>
                    <div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '12px'
                      }}>
                        <h3 style={{
                          fontSize: '18px',
                          fontWeight: '700',
                          color: '#1a1a2e',
                          margin: 0
                        }}>
                          {record.exercise_type}
                        </h3>
                        {record.intensity && (
                          <span style={{
                            backgroundColor: '#e0e7ff',
                            color: '#4f46e5',
                            padding: '4px 12px',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: '600'
                          }}>
                            {record.intensity}
                          </span>
                        )}
                      </div>
                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '20px',
                        color: '#6b7280',
                        fontSize: '14px'
                      }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>📅</span>
                          {record.start_time ? record.start_time.substring(0, 16) : ''}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>⏱️</span>
                          {record.duration_minutes}分钟
                        </span>
                        {record.calories && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>🔥</span>
                            {record.calories}卡路里
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={() => handleEdit(record)}
                      style={{
                        backgroundColor: '#dbeafe',
                        color: '#1d4ed8',
                        border: 'none',
                        padding: '8px 18px',
                        borderRadius: '8px',
                        fontWeight: '600',
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(record.id)}
                      style={{
                        backgroundColor: '#fee2e2',
                        color: '#dc2626',
                        border: 'none',
                        padding: '8px 18px',
                        borderRadius: '8px',
                        fontWeight: '600',
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Records;
