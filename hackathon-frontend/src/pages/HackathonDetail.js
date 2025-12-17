import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { hackathonsAPI, tasksAPI, teamsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const HackathonDetail = () => {
  const { id } = useParams();
  const { isAuthenticated, user, isAdmin } = useAuth();
  const [hackathon, setHackathon] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [myTeams, setMyTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');
  const [registering, setRegistering] = useState(false);
  
  // Состояние для формы создания задания
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskMaxScore, setTaskMaxScore] = useState('');
  const [taskError, setTaskError] = useState('');
  const [taskSuccess, setTaskSuccess] = useState('');
  const [creatingTask, setCreatingTask] = useState(false);

  useEffect(() => {
    fetchHackathonDetails();
  }, [id]);

  const fetchHackathonDetails = async () => {
    try {
      setLoading(true);
      const promises = [
        hackathonsAPI.getById(id),
        tasksAPI.getByHackathonId(id),
        teamsAPI.getByHackathonId(id),
        hackathonsAPI.getLeaderboard(id),
      ];
      
      // Если пользователь авторизован, загружаем его команды
      if (isAuthenticated) {
        promises.push(teamsAPI.getAll());
      }
      
      const results = await Promise.all(promises);
      
      setHackathon(results[0].data);
      setTasks(results[1].data);
      setTeams(results[2].data);
      setLeaderboard(results[3].data);
      
      if (isAuthenticated && results[4]) {
        // Фильтруем команды, где пользователь является капитаном
        const allTeams = results[4].data.content || [];
        const captainTeams = allTeams.filter(team =>
          team.captain.id === user?.id
        );
        setMyTeams(captainTeams);
      }
      
      setError('');
    } catch (err) {
      setError('Ошибка при загрузке данных хакатона');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterTeam = async () => {
    if (!selectedTeamId) {
      setRegisterError('Выберите команду для регистрации');
      return;
    }

    try {
      setRegistering(true);
      setRegisterError('');
      await teamsAPI.registerForHackathon(selectedTeamId, id);
      setRegisterSuccess('Команда успешно зарегистрирована!');
      setShowRegisterModal(false);
      setSelectedTeamId('');
      // Обновляем список команд
      setTimeout(() => {
        fetchHackathonDetails();
        setRegisterSuccess('');
      }, 2000);
    } catch (err) {
      const errorMessage = err.response?.data || 'Ошибка при регистрации команды';
      setRegisterError(errorMessage);
    } finally {
      setRegistering(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    
    if (!taskTitle.trim() || !taskDescription.trim()) {
      setTaskError('Заполните все обязательные поля');
      return;
    }
    
    if (taskMaxScore && (parseInt(taskMaxScore) < 1)) {
      setTaskError('Максимальный балл должен быть больше 0');
      return;
    }

    try {
      setCreatingTask(true);
      setTaskError('');
      await tasksAPI.create({
        title: taskTitle,
        description: taskDescription,
        maxScore: taskMaxScore ? parseInt(taskMaxScore) : null,
        hackathonId: parseInt(id)
      });
      setTaskSuccess('Задание успешно создано!');
      setShowCreateTaskModal(false);
      setTaskTitle('');
      setTaskDescription('');
      setTaskMaxScore('');
      // Обновляем список заданий
      setTimeout(() => {
        fetchHackathonDetails();
        setTaskSuccess('');
      }, 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data || 'Ошибка при создании задания';
      setTaskError(errorMessage);
    } finally {
      setCreatingTask(false);
    }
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

  const getStatusBadge = (status) => {
    const statusMap = {
      ACTIVE: { text: 'Активный', class: 'status-active' },
      UPCOMING: { text: 'Предстоящий', class: 'status-upcoming' },
      COMPLETED: { text: 'Завершен', class: 'status-completed' },
    };
    const statusInfo = statusMap[status] || { text: status, class: '' };
    return <span className={`status-badge ${statusInfo.class}`}>{statusInfo.text}</span>;
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (error || !hackathon) {
    return (
      <div className="container">
        <div className="error">{error || 'Хакатон не найден'}</div>
        <Link to="/" className="btn btn-secondary">Вернуться к списку</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <Link to="/" className="btn btn-secondary mb-2">← Назад к списку</Link>
      
      {registerSuccess && (
        <div className="alert alert-success mb-2">
          {registerSuccess}
        </div>
      )}
      
      {taskSuccess && (
        <div className="alert alert-success mb-2">
          {taskSuccess}
        </div>
      )}
      
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
          <h1 style={{ margin: 0 }}>{hackathon.title}</h1>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {getStatusBadge(hackathon.status)}
            {isAuthenticated && myTeams.length > 0 && (
              <button
                onClick={() => setShowRegisterModal(true)}
                className="btn btn-primary"
              >
                Зарегистрировать команду
              </button>
            )}
          </div>
        </div>
        
        <p className="text-muted mb-3">{hackathon.description}</p>
        
        <div className="grid grid-3 mb-3">
          <div>
            <strong>Начало:</strong>
            <div className="text-muted">{formatDate(hackathon.startDate)}</div>
          </div>
          <div>
            <strong>Окончание:</strong>
            <div className="text-muted">{formatDate(hackathon.endDate)}</div>
          </div>
          <div>
            <strong>Регистрация до:</strong>
            <div className="text-muted">{formatDate(hackathon.registrationDeadline)}</div>
          </div>
        </div>
      </div>

      {/* Модальное окно регистрации команды */}
      {showRegisterModal && (
        <div className="modal-overlay" onClick={() => setShowRegisterModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Зарегистрировать команду</h2>
            
            {registerError && (
              <div className="alert alert-error mb-2">
                {registerError}
              </div>
            )}
            
            <div className="form-group">
              <label htmlFor="team-select">Выберите команду:</label>
              <select
                id="team-select"
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className="form-control"
              >
                <option value="">-- Выберите команду --</option>
                {myTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name} ({team.members?.length || 0} участников)
                  </option>
                ))}
              </select>
            </div>
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                onClick={handleRegisterTeam}
                disabled={registering || !selectedTeamId}
                className="btn btn-primary"
              >
                {registering ? 'Регистрация...' : 'Зарегистрировать'}
              </button>
              <button
                onClick={() => {
                  setShowRegisterModal(false);
                  setRegisterError('');
                  setSelectedTeamId('');
                }}
                className="btn btn-secondary"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно создания задания */}
      {showCreateTaskModal && (
        <div className="modal-overlay" onClick={() => setShowCreateTaskModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Создать задание</h2>
            
            {taskError && (
              <div className="alert alert-error mb-2">
                {taskError}
              </div>
            )}
            
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label htmlFor="task-title">Название задания:</label>
                <input
                  id="task-title"
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="form-control"
                  placeholder="Введите название задания"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="task-description">Описание задания:</label>
                <textarea
                  id="task-description"
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  className="form-control"
                  placeholder="Введите описание задания"
                  rows="5"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="task-maxScore">Максимальный балл (необязательно):</label>
                <input
                  id="task-maxScore"
                  type="number"
                  min="1"
                  value={taskMaxScore}
                  onChange={(e) => setTaskMaxScore(e.target.value)}
                  className="form-control"
                  placeholder="Введите максимальный балл"
                />
              </div>
              
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button
                  type="submit"
                  disabled={creatingTask}
                  className="btn btn-primary"
                >
                  {creatingTask ? 'Создание...' : 'Создать'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateTaskModal(false);
                    setTaskError('');
                    setTaskTitle('');
                    setTaskDescription('');
                    setTaskMaxScore('');
                  }}
                  className="btn btn-secondary"
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '30px' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2>Задания ({tasks.length})</h2>
            {isAdmin() && hackathon.status === 'DRAFT' && (
              <button
                onClick={() => setShowCreateTaskModal(true)}
                className="btn btn-success"
              >
                + Добавить задание
              </button>
            )}
          </div>
          {isAdmin() && hackathon.status !== 'DRAFT' && (
            <div className="alert alert-error mb-2">
              Задания можно добавлять только для хакатонов в статусе "Черновик"
            </div>
          )}
          {tasks.length === 0 ? (
            <div className="card text-center">
              <p className="text-muted">Задания пока не добавлены</p>
              {isAdmin() && hackathon.status === 'DRAFT' && (
                <button
                  onClick={() => setShowCreateTaskModal(true)}
                  className="btn btn-primary mt-2"
                >
                  Создать первое задание
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {tasks.map((task) => (
                <div key={task.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0 }}>{task.title}</h3>
                    {task.maxScore && (
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        backgroundColor: '#e3f2fd',
                        color: '#1976d2'
                      }}>
                        {task.maxScore} баллов
                      </span>
                    )}
                  </div>
                  <p className="text-muted text-small">{task.description}</p>
                  {isAuthenticated && (
                    <Link 
                      to={`/tasks/${task.id}`} 
                      className="btn btn-primary mt-2"
                      style={{ width: '100%' }}
                    >
                      Перейти к заданию
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2>Лидерборд ({leaderboard.length})</h2>
          {leaderboard.length === 0 ? (
            <div className="card text-center">
              <p className="text-muted">Пока нет проверенных решений</p>
            </div>
          ) : (
            <div className="card">
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #ddd' }}>
                      <th style={{ padding: '10px', textAlign: 'left', width: '50px' }}>Место</th>
                      <th style={{ padding: '10px', textAlign: 'left' }}>Команда</th>
                      <th style={{ padding: '10px', textAlign: 'center' }}>Решено задач</th>
                      <th style={{ padding: '10px', textAlign: 'center' }}>Баллы</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((entry, index) => (
                      <tr
                        key={entry.teamId}
                        style={{
                          borderBottom: '1px solid #eee',
                          backgroundColor: index < 3 ? (
                            index === 0 ? '#fff9c4' :
                            index === 1 ? '#f5f5f5' :
                            '#ffe0b2'
                          ) : 'transparent'
                        }}
                      >
                        <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold' }}>
                          {index === 0 && '🥇'}
                          {index === 1 && '🥈'}
                          {index === 2 && '🥉'}
                          {index > 2 && (index + 1)}
                        </td>
                        <td style={{ padding: '10px' }}>
                          <Link
                            to={`/teams/${entry.teamId}`}
                            style={{
                              fontWeight: index < 3 ? 'bold' : 'normal',
                              textDecoration: 'none',
                              color: '#007bff'
                            }}
                          >
                            {entry.teamName}
                          </Link>
                        </td>
                        <td style={{ padding: '10px', textAlign: 'center' }}>
                          {entry.solvedTasks}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', fontSize: '16px' }}>
                          {entry.totalScore}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          
          {teams.length > 0 && (
            <>
              <h2 style={{ marginTop: '30px' }}>Все команды ({teams.length})</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {teams.map((team) => (
                  <div key={team.id} className="card">
                    <h3 style={{ marginBottom: '10px' }}>{team.name}</h3>
                    <p className="text-muted text-small">{team.description}</p>
                    <div className="text-small mt-1">
                      <strong>Капитан:</strong> {team.captain.firstName} {team.captain.lastName}
                    </div>
                    <div className="text-small">
                      <strong>Участников:</strong> {team.members?.length || 0}
                    </div>
                    {isAuthenticated && (
                      <Link
                        to={`/teams/${team.id}`}
                        className="btn btn-secondary mt-2"
                        style={{ width: '100%' }}
                      >
                        Подробнее
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
          
          {isAuthenticated && (
            <Link to="/teams/create" className="btn btn-primary" style={{ marginTop: '15px', display: 'block' }}>
              Создать свою команду
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default HackathonDetail;