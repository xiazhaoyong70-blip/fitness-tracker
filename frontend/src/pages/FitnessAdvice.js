import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FitnessAdvice = () => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState(null);
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    height: '',
    weight: '',
    fitness_goal: '',
    experience_level: '',
    weekly_days: '',
    session_duration: ''
  });

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/advice/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
      setFormData(response.data);
    } catch (err) {
      if (err.response?.status !== 404) {
        console.error('获取用户资料失败', err);
      }
    }
  };

  const fetchAdvice = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/advice/generate', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAdvice(response.data);
    } catch (err) {
      console.error('获取健身建议失败', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const data = {
        ...formData,
        age: formData.age ? parseInt(formData.age) : null,
        height: formData.height ? parseFloat(formData.height) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        weekly_days: formData.weekly_days ? parseInt(formData.weekly_days) : null,
        session_duration: formData.session_duration ? parseInt(formData.session_duration) : null
      };
      const response = await axios.post('/api/advice/profile', data, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
      await fetchAdvice();
      setStep(2);
    } catch (err) {
      console.error('保存用户资料失败', err);
      alert('保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('确定要删除您的健身资料吗？')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete('/api/advice/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile(null);
        setAdvice(null);
        setStep(1);
        setFormData({
          age: '',
          gender: '',
          height: '',
          weight: '',
          fitness_goal: '',
          experience_level: '',
          weekly_days: '',
          session_duration: ''
        });
      } catch (err) {
        console.error('删除用户资料失败', err);
      }
    }
  };

  const handleShare = () => {
    const shareText = '我的健身计划：\n' +
      (advice?.gym_plan?.exercises ? '\n🏋️ 健身房训练：\n' + 
        advice.gym_plan.exercises.map(e => `- ${e.name}: ${e.sets}组 × ${e.reps}`).join('\n') : '') +
      (advice?.home_plan?.exercises ? '\n\n🏠 居家训练：\n' + 
        advice.home_plan.exercises.map(e => `- ${e.name}: ${e.sets}组 × ${e.reps}`).join('\n') : '') +
      (advice?.safety_tips ? '\n\n⚠️ 注意事项：\n' + advice.safety_tips.slice(0, 3).map(t => `- ${t}`).join('\n') : '');
    
    if (navigator.share) {
      navigator.share({
        title: '我的健身计划',
        text: shareText
      });
    } else {
      navigator.clipboard.writeText(shareText);
      alert('健身计划已复制到剪贴板！');
    }
  };

  useEffect(() => {
    fetchProfile();
    if (profile) {
      fetchAdvice();
      setStep(2);
    }
  }, []);

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#374151'
  };

  const cardStyle = {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    marginBottom: '16px'
  };

  return (
    <div style={{
      backgroundColor: '#f5f7fa',
      minHeight: '100vh',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: '700',
          color: '#1a1a2e',
          margin: '0 0 24px 0'
        }}>
          个性化健身建议
        </h1>

        {step === 1 && (
          <div>
            <form onSubmit={handleSubmit} style={cardStyle}>
              <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#1a1a2e', marginBottom: '24px' }}>
                填写您的健身资料
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                <div>
                  <label style={labelStyle}>年龄 *</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    style={inputStyle}
                    placeholder="请输入年龄"
                    required
                  />
                </div>

                <div>
                  <label style={labelStyle}>性别 *</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    style={inputStyle}
                    required
                  >
                    <option value="">请选择</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                    <option value="其他">其他</option>
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>身高 (厘米) *</label>
                  <input
                    type="number"
                    min="50"
                    max="300"
                    step="0.1"
                    value={formData.height}
                    onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                    style={inputStyle}
                    placeholder="请输入身高"
                    required
                  />
                </div>

                <div>
                  <label style={labelStyle}>体重 (千克) *</label>
                  <input
                    type="number"
                    min="20"
                    max="500"
                    step="0.1"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    style={inputStyle}
                    placeholder="请输入体重"
                    required
                  />
                </div>

                <div>
                  <label style={labelStyle}>健身目标</label>
                  <select
                    value={formData.fitness_goal}
                    onChange={(e) => setFormData({ ...formData, fitness_goal: e.target.value })}
                    style={inputStyle}
                  >
                    <option value="">请选择</option>
                    <option value="增肌">增肌</option>
                    <option value="减脂">减脂</option>
                    <option value="塑形">塑形</option>
                    <option value="维持健康">维持健康</option>
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>运动经验</label>
                  <select
                    value={formData.experience_level}
                    onChange={(e) => setFormData({ ...formData, experience_level: e.target.value })}
                    style={inputStyle}
                  >
                    <option value="">请选择</option>
                    <option value="新手">新手</option>
                    <option value="中级">中级</option>
                    <option value="高级">高级</option>
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>每周可运动天数</label>
                  <select
                    value={formData.weekly_days}
                    onChange={(e) => setFormData({ ...formData, weekly_days: e.target.value })}
                    style={inputStyle}
                  >
                    <option value="">请选择</option>
                    {[1, 2, 3, 4, 5, 6, 7].map(d => (
                      <option key={d} value={d}>{d}天</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>每次运动时长 (分钟)</label>
                  <select
                    value={formData.session_duration}
                    onChange={(e) => setFormData({ ...formData, session_duration: e.target.value })}
                    style={inputStyle}
                  >
                    <option value="">请选择</option>
                    {[30, 45, 60, 75, 90, 120].map(d => (
                      <option key={d} value={d}>{d}分钟</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  marginTop: '24px',
                  padding: '14px 24px',
                  backgroundColor: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? '生成中...' : '生成健身建议'}
              </button>
            </form>
          </div>
        )}

        {step === 2 && advice && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <button
                onClick={() => setStep(1)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: 'white',
                  color: '#667eea',
                  border: '1px solid #667eea',
                  borderRadius: '8px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                ← 编辑资料
              </button>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={handleShare}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: 'white',
                    color: '#667eea',
                    border: '1px solid #667eea',
                    borderRadius: '8px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  分享计划
                </button>
                <button
                  onClick={handleDelete}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  删除资料
                </button>
              </div>
            </div>

            {profile && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', marginBottom: '16px' }}>
                  📊 您的信息
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                  <div>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>年龄</p>
                    <p style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', margin: '4px 0 0 0' }}>{profile.age}岁</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>身高/体重</p>
                    <p style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', margin: '4px 0 0 0' }}>{profile.height}cm/{profile.weight}kg</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>目标</p>
                    <p style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', margin: '4px 0 0 0' }}>{profile.fitness_goal || '-'}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>经验</p>
                    <p style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', margin: '4px 0 0 0' }}>{profile.experience_level || '-'}</p>
                  </div>
                </div>
              </div>
            )}

            {advice.gym_plan && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', marginBottom: '16px' }}>
                  🏋️ 健身房训练计划
                </h3>
                <p style={{ color: '#6b7280', marginBottom: '16px' }}>
                  <strong>训练方式：</strong>{advice.gym_plan.split} | <strong>频率：</strong>{advice.gym_plan.frequency}
                </p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f9fafb' }}>
                        <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontSize: '14px' }}>动作</th>
                        <th style={{ textAlign: 'center', padding: '12px', borderBottom: '1px solid #e5e7eb', fontSize: '14px' }}>组数</th>
                        <th style={{ textAlign: 'center', padding: '12px', borderBottom: '1px solid #e5e7eb', fontSize: '14px' }}>次数</th>
                        <th style={{ textAlign: 'center', padding: '12px', borderBottom: '1px solid #e5e7eb', fontSize: '14px' }}>组间休息</th>
                      </tr>
                    </thead>
                    <tbody>
                      {advice.gym_plan.exercises?.map((exercise, index) => (
                        <tr key={index} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '12px', fontSize: '14px' }}>{exercise.name}</td>
                          <td style={{ textAlign: 'center', padding: '12px', fontSize: '14px' }}>{exercise.sets}</td>
                          <td style={{ textAlign: 'center', padding: '12px', fontSize: '14px' }}>{exercise.reps}</td>
                          <td style={{ textAlign: 'center', padding: '12px', fontSize: '14px' }}>{exercise.rest}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {advice.home_plan && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', marginBottom: '16px' }}>
                  🏠 居家锻炼方案
                </h3>
                <p style={{ color: '#6b7280', marginBottom: '16px' }}>{advice.home_plan.description} · {advice.home_plan.frequency}</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                  {advice.home_plan.exercises?.map((exercise, index) => (
                    <div key={index} style={{
                      padding: '16px',
                      backgroundColor: '#f9fafb',
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb'
                    }}>
                      <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1a1a2e', margin: '0 0 8px 0' }}>
                        {exercise.name}
                      </h4>
                      <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 12px 0' }}>
                        {exercise.description}
                      </p>
                      <div style={{ display: 'flex', gap: '16px', fontSize: '14px', color: '#374151' }}>
                        <span>📦 {exercise.sets}组</span>
                        <span>🔢 {exercise.reps}</span>
                        <span>⏸️ {exercise.rest}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {advice.cardio_plan && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', marginBottom: '16px' }}>
                  🏃 有氧运动方案
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '16px' }}>
                  <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>类型</p>
                    <p style={{ fontSize: '16px', fontWeight: '600', color: '#1a1a2e', margin: '4px 0 0 0' }}>{advice.cardio_plan.type}</p>
                  </div>
                  <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>频率</p>
                    <p style={{ fontSize: '16px', fontWeight: '600', color: '#1a1a2e', margin: '4px 0 0 0' }}>{advice.cardio_plan.frequency}</p>
                  </div>
                  <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>时长</p>
                    <p style={{ fontSize: '16px', fontWeight: '600', color: '#1a1a2e', margin: '4px 0 0 0' }}>{advice.cardio_plan.duration}</p>
                  </div>
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <strong>推荐运动：</strong>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {advice.cardio_plan.options?.map((option, index) => (
                    <span key={index} style={{
                      padding: '6px 14px',
                      backgroundColor: '#667eea',
                      color: 'white',
                      borderRadius: '20px',
                      fontSize: '14px'
                    }}>
                      {option}
                    </span>
                  ))}
                </div>
                <p style={{ marginTop: '16px', fontSize: '14px', color: '#6b7280' }}>
                  <strong>强度建议：</strong>{advice.cardio_plan.intensity}
                </p>
              </div>
            )}

            {advice.flexibility_plan && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', marginBottom: '16px' }}>
                  🧘 柔韧性训练
                </h3>
                <p style={{ color: '#6b7280', marginBottom: '16px' }}>
                  {advice.flexibility_plan.description} · {advice.flexibility_plan.frequency} · {advice.flexibility_plan.duration}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
                  {advice.flexibility_plan.exercises?.map((exercise, index) => (
                    <div key={index} style={{
                      padding: '12px',
                      backgroundColor: '#f9fafb',
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb'
                    }}>
                      <strong>{exercise.name}</strong>
                      <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0' }}>{exercise.description}</p>
                      <span style={{ fontSize: '12px', color: '#667eea' }}>保持 {exercise.hold}</span>
                    </div>
                  ))}
                </div>
                {advice.flexibility_plan.yoga_recommendation && (
                  <div style={{ marginTop: '16px' }}>
                    <strong>推荐瑜伽体式：</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                      {advice.flexibility_plan.yoga_recommendation.map((yoga, index) => (
                        <span key={index} style={{
                          padding: '4px 12px',
                          backgroundColor: '#764ba2',
                          color: 'white',
                          borderRadius: '16px',
                          fontSize: '13px'
                        }}>
                          {yoga}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {advice.safety_tips && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1a1a2e', marginBottom: '16px' }}>
                  ⚠️ 运动注意事项
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px' }}>
                  {advice.safety_tips.map((tip, index) => (
                    <li key={index} style={{
                      padding: '8px 0',
                      fontSize: '14px',
                      color: '#374151',
                      borderBottom: index < advice.safety_tips.length - 1 ? '1px solid #f3f4f6' : 'none'
                    }}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FitnessAdvice;
