import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { hackathonsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const HackathonsList = () => {
  const { isAdmin } = useAuth();
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    registrationDeadline: ''
  });

  useEffect(() => {
    fetchHackathons();
  }, [page]);

  const fetchHackathons = async () => {
    try {
      setLoading(true);
      const response = await hackathonsAPI.getAll(page, 25);
      setHackathons(response.data.content);
      setTotalPages(response.data.totalPages);
      setError('');
    } catch (err) {
      setError('Ошибка при загрузке хакатонов');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHackathon = async (e) => {
    e.preventDefault();
    
    // Валидация дат
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const deadline = new Date(formData.registrationDeadline);
    
    if (deadline >= start) {
      setError('Дедлайн регистрации должен быть раньше даты начала');
      return;
    }
    
    if (start >= end) {
      setError('Дата начала должна быть раньше даты окончания');
      return;
    }
    
    try {
      setCreating(true);
      setError('');
      await hackathonsAPI.create(formData);
      setSuccess('Хакатон успешно создан!');
      setShowCreateForm(false);
      setFormData({
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        registrationDeadline: ''
      });
      await fetchHackathons();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage = err.response?.data || 'Ошибка при создании хакатона';
      setError(errorMessage);
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (hackathonId, newStatus) => {
    try {
      setUpdatingStatus(hackathonId);
      setError('');
      await hackathonsAPI.updateStatus(hackathonId, newStatus);
      setSuccess(`Статус успешно изменен на ${newStatus}`);
      await fetchHackathons();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage = err.response?.data || 'Ошибка при изменении статуса';
      setError(errorMessage);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      DRAFT: { text: 'Черновик', class: 'status-upcoming' },
      PUBLISHED: { text: 'Опубликован', class: 'status-active' },
      IN_PROGRESS: { text: 'В процессе', class: 'status-active' },
      FINISHED: { text: 'Завершен', class: 'status-completed' },
      CANCELLED: { text: 'Отменен', class: 'status-completed' },
    };
    const statusInfo = statusMap[status] || { text: status, class: '' };
    return <span className={`status-badge ${statusInfo.class}`}>{statusInfo.text}</span>;
  };

  const renderStatusButtons = (hackathon) => {
    if (!isAdmin()) return null;

    const { id, status } = hackathon;
    const isUpdating = updatingStatus === id;

    // Если статус DRAFT - показываем кнопки "Опубликовать" и "Отменить"
    if (status === 'DRAFT') {
      return (
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button
            onClick={() => handleStatusChange(id, 'PUBLISHED')}
            disabled={isUpdating}
            className="btn btn-success"
            style={{ flex: 1 }}
          >
            {isUpdating ? 'Обновление...' : 'Опубликовать'}
          </button>
          <button
            onClick={() => handleStatusChange(id, 'CANCELLED')}
            disabled={isUpdating}
            className="btn btn-danger"
            style={{ flex: 1 }}
          >
            {isUpdating ? 'Обновление...' : 'Отменить'}
          </button>
        </div>
      );
    }

    // Для других статусов (кроме FINISHED и CANCELLED) - только кнопка "Отменить"
    if (status !== 'FINISHED' && status !== 'CANCELLED') {
      return (
        <div style={{ marginTop: '10px' }}>
          <button
            onClick={() => handleStatusChange(id, 'CANCELLED')}
            disabled={isUpdating}
            className="btn btn-danger"
            style={{ width: '100%' }}
          >
            {isUpdating ? 'Обновление...' : 'Отменить хакатон'}
          </button>
        </div>
      );
    }

    return null;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <div className="loading">Загрузка хакатонов...</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Хакатоны</h1>
        {isAdmin() && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="btn btn-primary"
          >
            {showCreateForm ? 'Отменить' : '+ Создать хакатон'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error mb-2">{error}</div>}
      {success && <div className="alert alert-success mb-2">{success}</div>}

      {/* Форма создания хакатона */}
      {showCreateForm && isAdmin() && (
        <div className="card mb-3">
          <h2>Создать новый хакатон</h2>
          <form onSubmit={handleCreateHackathon}>
            <div className="form-group">
              <label htmlFor="title">Название хакатона *</label>
              <input
                type="text"
                id="title"
                className="form-control"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                disabled={creating}
                placeholder="Введите название хакатона"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Описание *</label>
              <textarea
                id="description"
                className="form-control"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                disabled={creating}
                rows="4"
                placeholder="Опишите цели и задачи хакатона"
              />
            </div>

            <div className="form-group">
              <label htmlFor="registrationDeadline">Дедлайн регистрации *</label>
              <input
                type="datetime-local"
                id="registrationDeadline"
                className="form-control"
                value={formData.registrationDeadline}
                onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
                required
                disabled={creating}
              />
              <small className="text-muted">Дата, до которой команды могут зарегистрироваться</small>
            </div>

            <div className="form-group">
              <label htmlFor="startDate">Дата начала *</label>
              <input
                type="datetime-local"
                id="startDate"
                className="form-control"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
                disabled={creating}
              />
            </div>

            <div className="form-group">
              <label htmlFor="endDate">Дата окончания *</label>
              <input
                type="datetime-local"
                id="endDate"
                className="form-control"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
                disabled={creating}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={creating}
                style={{ flex: 1 }}
              >
                {creating ? 'Создание...' : 'Создать хакатон'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setFormData({
                    title: '',
                    description: '',
                    startDate: '',
                    endDate: '',
                    registrationDeadline: ''
                  });
                }}
                className="btn btn-secondary"
                disabled={creating}
                style={{ flex: 1 }}
              >
                Отменить
              </button>
            </div>
          </form>
        </div>
      )}

      {hackathons.length === 0 ? (
        <div className="card text-center">
          <p className="text-muted">Хакатоны не найдены</p>
        </div>
      ) : (
        <>
          <div className="grid grid-2">
            {hackathons.map((hackathon) => (
              <div key={hackathon.id} className="card">
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0 }}>{hackathon.title}</h3>
                    {getStatusBadge(hackathon.status)}
                  </div>
                  <p className="text-muted text-small">{hackathon.description}</p>
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <div className="text-small" style={{ marginBottom: '5px' }}>
                    <strong>Начало:</strong> {formatDate(hackathon.startDate)}
                  </div>
                  <div className="text-small" style={{ marginBottom: '5px' }}>
                    <strong>Окончание:</strong> {formatDate(hackathon.endDate)}
                  </div>
                  <div className="text-small">
                    <strong>Регистрация до:</strong> {formatDate(hackathon.registrationDeadline)}
                  </div>
                </div>

                <Link
                  to={`/hackathons/${hackathon.id}`}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  Подробнее
                </Link>
                
                {renderStatusButtons(hackathon)}
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '30px' }}>
              <button
                className="btn btn-secondary"
                onClick={() => setPage(page - 1)}
                disabled={page === 0}
              >
                Предыдущая
              </button>
              <span style={{ padding: '10px 20px', alignSelf: 'center' }}>
                Страница {page + 1} из {totalPages}
              </span>
              <button
                className="btn btn-secondary"
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages - 1}
              >
                Следующая
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HackathonsList;