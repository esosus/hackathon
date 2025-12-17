import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { teamsAPI } from '../services/api';

const CreateTeam = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await teamsAPI.create(formData.name, formData.description);
      navigate(`/teams/${response.data.id}`);
    } catch (err) {
      setError(err.response?.data || 'Ошибка при создании команды');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <Link to="/teams" className="btn btn-secondary mb-2">← Назад к командам</Link>
      
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="card">
          <h2 className="mb-3">Создать команду</h2>
          
          {error && (
            <div className="error">
              {typeof error === 'string' ? error : 'Ошибка при создании команды'}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Название команды *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading}
                placeholder="Введите название команды"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Описание *</label>
              <textarea
                name="description"
                className="form-control"
                value={formData.description}
                onChange={handleChange}
                required
                disabled={loading}
                placeholder="Опишите вашу команду и её цели"
                rows="5"
              />
            </div>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
                style={{ flex: 1 }}
              >
                {loading ? 'Создание...' : 'Создать команду'}
              </button>
              <Link 
                to="/teams" 
                className="btn btn-secondary"
                style={{ flex: 1, textAlign: 'center' }}
              >
                Отмена
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTeam;