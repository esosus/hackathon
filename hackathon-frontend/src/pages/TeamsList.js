import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { teamsAPI } from '../services/api';

const TeamsList = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    fetchTeams();
  }, [page]);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const response = await teamsAPI.getAll(page, 25);
      setTeams(response.data.content);
      setTotalPages(response.data.totalPages);
      setError('');
    } catch (err) {
      setError('Ошибка при загрузке команд');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return <div className="loading">Загрузка команд...</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Команды</h1>
        <Link to="/teams/create" className="btn btn-primary">
          Создать команду
        </Link>
      </div>

      {error && <div className="error">{error}</div>}

      {teams.length === 0 ? (
        <div className="card text-center">
          <p className="text-muted">Команды не найдены</p>
          <Link to="/teams/create" className="btn btn-primary mt-2">
            Создать первую команду
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-2">
            {teams.map((team) => (
              <div key={team.id} className="card">
                <h3 style={{ marginBottom: '10px' }}>{team.name}</h3>
                <p className="text-muted text-small" style={{ marginBottom: '15px' }}>
                  {team.description}
                </p>

                <div style={{ marginBottom: '15px' }}>
                  <div className="text-small" style={{ marginBottom: '5px' }}>
                    <strong>Капитан:</strong> {team.captain.firstName} {team.captain.lastName}
                  </div>
                  <div className="text-small" style={{ marginBottom: '5px' }}>
                    <strong>Участников:</strong> {team.members?.length || 0}
                  </div>
                  <div className="text-small text-muted">
                    Создана: {formatDate(team.createdAt)}
                  </div>
                </div>

                <Link 
                  to={`/teams/${team.id}`} 
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  Подробнее
                </Link>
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

export default TeamsList;