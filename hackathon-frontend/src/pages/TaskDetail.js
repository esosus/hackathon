import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { tasksAPI, submissionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const TaskDetail = () => {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [task, setTask] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submissionCode, setSubmissionCode] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('PYTHON');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  useEffect(() => {
    fetchTaskDetails();
  }, [id]);

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const taskResponse = await tasksAPI.getById(id);
      setTask(taskResponse.data);
      setError('');
      
      // Загружаем решения
      if (isAdmin()) {
        // Админы видят все решения
        try {
          const submissionsResponse = await submissionsAPI.getByTaskId(id);
          setSubmissions(submissionsResponse.data);
        } catch (err) {
          console.log('No submissions yet');
          setSubmissions([]);
        }
      } else {
        // Участники видят только решения своей команды
        try {
          const submissionsResponse = await submissionsAPI.getMyTeamSubmissions(id);
          setSubmissions(submissionsResponse.data);
        } catch (err) {
          console.log('No submissions yet or not in a team');
          setSubmissions([]);
        }
      }
    } catch (err) {
      // Для администраторов игнорируем ошибки доступа
      if (isAdmin() && err.response?.status === 403) {
        console.log('Admin access - ignoring team membership check');
        setError('');
      } else {
        const errorMessage = err.response?.data?.message || err.response?.data || 'Ошибка при загрузке задания';
        setError(errorMessage);
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };
  
  const handleApproveSubmission = async (submissionId, score) => {
    if (!score || score < 0) {
      alert('Введите корректный балл');
      return;
    }
    
    if (task.maxScore && score > task.maxScore) {
      alert(`Балл не может превышать максимальный (${task.maxScore})`);
      return;
    }
    
    try {
      await submissionsAPI.approve(submissionId, score);
      setSubmitSuccess('Решение успешно подтверждено!');
      setTimeout(() => {
        setSubmitSuccess('');
        fetchTaskDetails();
      }, 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data || 'Ошибка при подтверждении решения';
      alert(errorMessage);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!submissionCode.trim()) {
      setSubmitError('Введите решение');
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError('');
      await submissionsAPI.create({
        taskId: parseInt(id),
        code: submissionCode,
        codeLanguage: codeLanguage
      });
      setSubmitSuccess('Решение успешно отправлено!');
      setSubmissionCode('');
      setTimeout(() => {
        setSubmitSuccess('');
        fetchTaskDetails();
      }, 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data || 'Ошибка при отправке решения';
      setSubmitError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (error || !task) {
    return (
      <div className="container">
        <div className="alert alert-error">
          {typeof error === 'string' ? error : error?.message || 'Задание не найдено'}
        </div>
        <Link to="/" className="btn btn-secondary">Вернуться к списку хакатонов</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <Link to={`/hackathons/${task.hackathon?.id}`} className="btn btn-secondary mb-2">
        ← Назад к хакатону
      </Link>
      
      {submitSuccess && (
        <div className="alert alert-success mb-2">
          {submitSuccess}
        </div>
      )}
      
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <div>
            <h1>{task.title}</h1>
            <p className="text-muted">{task.description}</p>
          </div>
          {task.maxScore && (
            <span style={{
              padding: '8px 16px',
              borderRadius: '16px',
              fontSize: '16px',
              fontWeight: 'bold',
              backgroundColor: '#e3f2fd',
              color: '#1976d2',
              whiteSpace: 'nowrap'
            }}>
              Макс: {task.maxScore} баллов
            </span>
          )}
        </div>
      </div>

      {/* Форма отправки решения для участников */}
      {!isAdmin() && task.hackathon?.status === 'IN_PROGRESS' && (
        <div className="card mt-3">
          <h2>Отправить решение</h2>
          <p className="text-muted text-small mb-2">
            Отправьте ваше решение задания. Решение будет доступно всей команде.
          </p>
          
          {submitError && (
            <div className="alert alert-error mb-2">
              {submitError}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="language">Язык программирования:</label>
              <select
                id="language"
                value={codeLanguage}
                onChange={(e) => setCodeLanguage(e.target.value)}
                className="form-control"
                disabled={submitting}
              >
                <option value="PYTHON">Python</option>
                <option value="JAVA">Java</option>
                <option value="JAVASCRIPT">JavaScript</option>
                <option value="CSHARP">C#</option>
                <option value="CPP">C++</option>
                <option value="GO">Go</option>
                <option value="RUST">Rust</option>
                <option value="OTHER">Другой</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="solution">Код решения:</label>
              <textarea
                id="solution"
                value={submissionCode}
                onChange={(e) => setSubmissionCode(e.target.value)}
                className="form-control"
                placeholder="Вставьте ваш код или ссылку на репозиторий"
                rows="10"
                disabled={submitting}
                style={{ fontFamily: 'monospace', fontSize: '14px' }}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !submissionCode.trim()}
            >
              {submitting ? 'Отправка...' : 'Отправить решение'}
            </button>
          </form>
        </div>
      )}
      
      {!isAdmin() && task.hackathon?.status !== 'IN_PROGRESS' && (
        <div className="card mt-3">
          <div className="alert alert-info">
            Отправка решений доступна только во время проведения хакатона (статус IN_PROGRESS)
          </div>
        </div>
      )}

      {/* История решений */}
      {submissions.length > 0 && (
        <div className="card mt-3">
          <h2>{isAdmin() ? 'Все решения' : 'История решений команды'}</h2>
          <p className="text-muted text-small mb-2">
            Всего отправлено решений: {submissions.length}
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Дата отправки</th>
                  {isAdmin() && <th style={{ padding: '10px', textAlign: 'left' }}>Команда</th>}
                  <th style={{ padding: '10px', textAlign: 'left' }}>Язык</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Статус</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Балл</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Код</th>
                  {isAdmin() && <th style={{ padding: '10px', textAlign: 'left' }}>Действия</th>}
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '10px' }}>
                      {new Date(submission.submittedAt).toLocaleString('ru-RU')}
                    </td>
                    {isAdmin() && (
                      <td style={{ padding: '10px' }}>
                        <Link to={`/teams/${submission.teamId}`}>
                          Команда #{submission.teamId}
                        </Link>
                      </td>
                    )}
                    <td style={{ padding: '10px' }}>{submission.codeLanguage || 'N/A'}</td>
                    <td style={{ padding: '10px' }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        backgroundColor:
                          submission.status === 'CHECKED' ? '#d4edda' :
                          submission.status === 'CHECKING' ? '#fff3cd' : '#cce5ff',
                        color:
                          submission.status === 'CHECKED' ? '#155724' :
                          submission.status === 'CHECKING' ? '#856404' : '#004085'
                      }}>
                        {submission.status === 'SUBMITTED' ? 'Отправлено' :
                         submission.status === 'CHECKING' ? 'Проверяется' : 'Проверено'}
                      </span>
                    </td>
                    <td style={{ padding: '10px' }}>
                      {submission.score !== null && submission.score !== undefined ? (
                        <strong>{submission.score}</strong>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td style={{ padding: '10px', maxWidth: '300px' }}>
                      <pre style={{
                        margin: 0,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        fontSize: '12px',
                        fontFamily: 'monospace',
                        maxHeight: '100px',
                        overflow: 'auto',
                        backgroundColor: '#f5f5f5',
                        padding: '8px',
                        borderRadius: '4px'
                      }}>
                        {submission.code}
                      </pre>
                    </td>
                    {isAdmin() && (
                      <td style={{ padding: '10px' }}>
                        {submission.status !== 'CHECKED' &&
                         (task.hackathon?.status === 'IN_PROGRESS' || task.hackathon?.status === 'FINISHED') && (
                          <button
                            onClick={() => {
                              const score = prompt(
                                `Введите балл за решение (макс: ${task.maxScore || '∞'}):`,
                                task.maxScore || '100'
                              );
                              if (score !== null) {
                                handleApproveSubmission(submission.id, parseInt(score));
                              }
                            }}
                            className="btn btn-success"
                            style={{ fontSize: '12px', padding: '4px 8px' }}
                          >
                            Подтвердить
                          </button>
                        )}
                        {submission.status !== 'CHECKED' &&
                         task.hackathon?.status !== 'IN_PROGRESS' &&
                         task.hackathon?.status !== 'FINISHED' && (
                          <span className="text-muted text-small">
                            Проверка доступна только во время или после хакатона
                          </span>
                        )}
                        {submission.status === 'CHECKED' && (
                          <span className="text-muted text-small">Проверено</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskDetail;