import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { teamsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const TeamDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addMemberUsername, setAddMemberUsername] = useState('');
  const [addMemberLoading, setAddMemberLoading] = useState(false);
  const [addMemberError, setAddMemberError] = useState('');
  const [addMemberSuccess, setAddMemberSuccess] = useState('');
  const [removingMemberId, setRemovingMemberId] = useState(null);

  useEffect(() => {
    fetchTeamDetails();
  }, [id]);

  const fetchTeamDetails = async () => {
    try {
      setLoading(true);
      const response = await teamsAPI.getById(id);
      setTeam(response.data);
      setError('');
    } catch (err) {
      setError('Ошибка при загрузке данных команды');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setAddMemberError('');
    setAddMemberSuccess('');
    setAddMemberLoading(true);

    try {
      await teamsAPI.addMember(id, addMemberUsername);
      setAddMemberSuccess(`Пользователь ${addMemberUsername} успешно добавлен в команду!`);
      setAddMemberUsername('');
      // Обновляем данные команды
      await fetchTeamDetails();
    } catch (err) {
      const errorMessage = err.response?.data || 'Ошибка при добавлении участника';
      setAddMemberError(errorMessage);
      console.error(err);
    } finally {
      setAddMemberLoading(false);
    }
  };

  const handleRemoveMember = async (memberId, memberName) => {
    if (!window.confirm(`Вы уверены, что хотите удалить ${memberName} из команды?`)) {
      return;
    }

    try {
      setRemovingMemberId(memberId);
      setAddMemberError('');
      await teamsAPI.removeMember(id, memberId);
      setAddMemberSuccess(`Участник ${memberName} удален из команды`);
      // Обновляем данные команды
      await fetchTeamDetails();
      setTimeout(() => setAddMemberSuccess(''), 3000);
    } catch (err) {
      const errorMessage = err.response?.data || 'Ошибка при удалении участника';
      setAddMemberError(errorMessage);
    } finally {
      setRemovingMemberId(null);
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

  const isCaptain = team && user && team.captain.id === user.id;
  const isMember = team && user && team.members?.some(member => member.id === user.id);

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (error || !team) {
    return (
      <div className="container">
        <div className="error">{error || 'Команда не найдена'}</div>
        <Link to="/teams" className="btn btn-secondary">Вернуться к списку</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <Link to="/teams" className="btn btn-secondary mb-2">← Назад к командам</Link>
      
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
          <h1 style={{ margin: 0 }}>{team.name}</h1>
          {isCaptain && (
            <span className="status-badge status-active">Вы капитан</span>
          )}
          {isMember && !isCaptain && (
            <span className="status-badge status-upcoming">Вы участник</span>
          )}
        </div>
        
        <p className="text-muted mb-3">{team.description}</p>
        
        <div className="mb-3">
          <div className="text-small" style={{ marginBottom: '5px' }}>
            <strong>Капитан:</strong> {team.captain.firstName} {team.captain.lastName}
          </div>
          <div className="text-small text-muted">
            Создана: {formatDate(team.createdAt)}
          </div>
        </div>
      </div>

      <div className="card mt-3">
        <h2 style={{ marginBottom: '20px' }}>
          Участники команды ({team.members?.length || 0})
        </h2>
        
        {!team.members || team.members.length === 0 ? (
          <div className="text-center">
            <p className="text-muted">В команде пока нет участников</p>
          </div>
        ) : (
          <div className="grid grid-3">
            {team.members.map((member) => (
              <div key={member.id} className="card" style={{ padding: '15px' }}>
                <div style={{ marginBottom: '5px' }}>
                  <strong>{member.firstName} {member.lastName}</strong>
                </div>
                <div className="text-small text-muted">{member.email}</div>
                <div style={{ display: 'flex', gap: '5px', marginTop: '10px', alignItems: 'center' }}>
                  {member.id === team.captain.id && (
                    <span className="status-badge status-active" style={{ fontSize: '10px' }}>
                      Капитан
                    </span>
                  )}
                  {isCaptain && member.id !== team.captain.id && (
                    <button
                      onClick={() => handleRemoveMember(member.id, `${member.firstName} ${member.lastName}`)}
                      disabled={removingMemberId === member.id}
                      className="btn btn-danger"
                      style={{ fontSize: '11px', padding: '4px 8px' }}
                    >
                      {removingMemberId === member.id ? 'Удаление...' : 'Удалить'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isCaptain && (
        <div className="card mt-3">
          <h3 style={{ marginBottom: '15px' }}>Управление командой</h3>
          <p className="text-muted text-small mb-2">
            Как капитан команды, вы можете добавлять новых участников по их имени пользователя.
          </p>
          
          {addMemberSuccess && (
            <div className="success mb-2">
              {addMemberSuccess}
            </div>
          )}
          
          {addMemberError && (
            <div className="error mb-2">
              {addMemberError}
            </div>
          )}
          
          <form onSubmit={handleAddMember} style={{ marginBottom: '15px' }}>
            <div className="form-group">
              <label className="form-label">Имя пользователя</label>
              <input
                type="text"
                className="form-control"
                value={addMemberUsername}
                onChange={(e) => setAddMemberUsername(e.target.value)}
                placeholder="Введите username участника"
                required
                disabled={addMemberLoading}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={addMemberLoading || !addMemberUsername.trim()}
            >
              {addMemberLoading ? 'Добавление...' : 'Добавить участника'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default TeamDetail;