import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import HackathonsList from './pages/HackathonsList';
import HackathonDetail from './pages/HackathonDetail';
import TeamsList from './pages/TeamsList';
import TeamDetail from './pages/TeamDetail';
import CreateTeam from './pages/CreateTeam';
import TaskDetail from './pages/TaskDetail';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            {/* Публичные маршруты */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/" element={<HackathonsList />} />
            <Route path="/hackathons/:id" element={<HackathonDetail />} />
            
            {/* Защищенные маршруты */}
            <Route 
              path="/teams" 
              element={
                <ProtectedRoute>
                  <TeamsList />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/teams/create" 
              element={
                <ProtectedRoute>
                  <CreateTeam />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/teams/:id" 
              element={
                <ProtectedRoute>
                  <TeamDetail />
                </ProtectedRoute>
              } 
            />
            <Route
              path="/tasks/:id"
              element={
                <ProtectedRoute>
                  <TaskDetail />
                </ProtectedRoute>
              }
            />
            
            {/* Перенаправление на главную для несуществующих маршрутов */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;