import { useState, useEffect } from 'react';
import Login from './components/Login';

const API_URL = 'http://localhost:3001/api';

function App() {
  const [user, setUser] = useState(null);
  const [requisitos, setRequisitos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevaDescripcion, setNuevaDescripcion] = useState('');

  // Cargar usuario guardado al iniciar
  useEffect(() => {
    const token = localStorage.getItem('token');
    const email = localStorage.getItem('email');
    if (token && email) {
      setUser({ email, token });
    }
  }, []);

  // Cargar requisitos cuando hay usuario
  useEffect(() => {
    if (user) {
      cargarRequisitos();
    }
  }, [user]);

  const cargarRequisitos = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/requisitos`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (response.status === 401) {
        // Token expirado, cerrar sesión
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        setUser(null);
        return;
      }
      const data = await response.json();
      setRequisitos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error cargando requisitos:', error);
    } finally {
      setLoading(false);
    }
  };

  const crearRequisito = async (e) => {
    e.preventDefault();
    if (!nuevoTitulo.trim() || !user) return;

    try {
      const response = await fetch(`${API_URL}/requisitos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          titulo: nuevoTitulo,
          descripcion: nuevaDescripcion,
          prioridad: 'media',
          estado: 'pendiente'
        })
      });
      
      if (response.ok) {
        const nuevoRequisito = await response.json();
        setRequisitos([nuevoRequisito, ...requisitos]);
        setNuevoTitulo('');
        setNuevaDescripcion('');
      }
    } catch (error) {
      console.error('Error creando requisito:', error);
    }
  };

  const handleLogin = (userData) => {
    console.log('Login exitoso, guardando:', userData);
    localStorage.setItem('token', userData.token);
    localStorage.setItem('email', userData.email);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', padding: '20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: 'white' }}>Orquestador de IAs</h1>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <span style={{ color: '#94a3b8' }}>{user.email}</span>
            <button 
              onClick={handleLogout} 
              style={{ padding: '8px 16px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
            >
              Cerrar sesión
            </button>
          </div>
        </div>

        {/* Formulario */}
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', marginBottom: '30px' }}>
          <h3 style={{ color: 'white', marginBottom: '15px' }}>Nuevo Requisito</h3>
          <form onSubmit={crearRequisito}>
            <input
              type="text"
              placeholder="Título"
              value={nuevoTitulo}
              onChange={(e) => setNuevoTitulo(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: 'none', backgroundColor: '#334155', color: 'white' }}
              required
            />
            <textarea
              placeholder="Descripción"
              value={nuevaDescripcion}
              onChange={(e) => setNuevaDescripcion(e.target.value)}
              rows="3"
              style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: 'none', backgroundColor: '#334155', color: 'white' }}
            />
            <button 
              type="submit" 
              style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
            >
              Crear Requisito
            </button>
          </form>
        </div>

        {/* Lista de requisitos */}
        <h3 style={{ color: 'white', marginBottom: '15px' }}>Mis Requisitos</h3>
        {loading && <p style={{ color: '#94a3b8' }}>Cargando...</p>}
        {!loading && requisitos.length === 0 && (
          <p style={{ color: '#94a3b8' }}>No hay requisitos aún. ¡Crea tu primero!</p>
        )}
        <div style={{ display: 'grid', gap: '15px' }}>
          {Array.isArray(requisitos) && requisitos.map(req => (
            <div key={req.id} style={{ backgroundColor: '#1e293b', padding: '15px', borderRadius: '12px' }}>
              <h4 style={{ color: 'white', marginBottom: '10px' }}>{req.titulo}</h4>
              <p style={{ color: '#94a3b8', marginBottom: '10px' }}>{req.descripcion || 'Sin descripción'}</p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <span style={{ backgroundColor: '#334155', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: '#cbd5e1' }}>
                  Estado: {req.estado}
                </span>
                <span style={{ backgroundColor: '#334155', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: '#cbd5e1' }}>
                  Prioridad: {req.prioridad}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;