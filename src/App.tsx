import React, { useState, useEffect } from 'react';
import type { User, UserWithoutId } from './types/users';
import { userService } from './services/userService';
import UserForm from './services/userForm';
import UserTable from './components/UserTable';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [idToDelete, setIdToDelete] = useState<number | null>(null);

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getAll();
      setUsers(data);
    } catch (error) { showMessage('danger', 'Error al cargar usuarios'); }
    finally { setLoading(false); }
  };

  const showMessage = (type: string, text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (userData: UserWithoutId) => {
    setLoading(true);
    try {
      if (selectedUser) {
        const updated = await userService.update(selectedUser.id, userData);
        if (updated) setUsers(prev => prev.map(u => u.id === selectedUser.id ? updated : u));
        showMessage('success', 'Usuario actualizado');
      } else {
        const newUser = await userService.create(userData);
        setUsers(prev => [...prev, newUser]);
        showMessage('success', 'Usuario creado');
      }
      setShowFormModal(false);
      setSelectedUser(null);
    } catch (error) { showMessage('danger', 'Error en la operación'); }
    finally { setLoading(false); }
  };

  const confirmDelete = async () => {
    if (idToDelete === null) return;
    setLoading(true);
    try {
      await userService.delete(idToDelete);
      setUsers(prev => prev.filter(u => u.id !== idToDelete));
      showMessage('success', 'Usuario eliminado');
    } catch (error) { showMessage('danger', 'Error al eliminar'); }
    finally { 
      setLoading(false); 
      setShowDeleteModal(false);
      setIdToDelete(null);
    }
  };

  return (
    /* CAMBIO CLAVE: container-fluid para ocupar el 100% del ancho */
    <div className="container-fluid mt-4 px-4" style={{ minHeight: '100vh' }}>
      <h1 className="text-center mb-4">Gestión de Usuarios</h1>

      {message && (
        <div className={`alert alert-${message.type} position-fixed top-0 start-50 translate-middle-x mt-3`} style={{ zIndex: 1050 }}>
          {message.text}
        </div>
      )}

      {/* BARRA DE BÚSQUEDA Y BOTÓN */}
      <div className="row mb-4 align-items-center bg-light p-3 rounded shadow-sm mx-0">
        <div className="col">
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0">
              🔍
            </span>
            <input 
              type="text" 
              className="form-control border-start-0" 
              placeholder="Buscar por nombre o email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="col-auto">
          <button className="btn btn-success px-4 fw-bold" onClick={() => { setSelectedUser(null); setShowFormModal(true); }}>
            + Nuevo Usuario
          </button>
        </div>
      </div>

      {loading && <div className="text-center mb-3"><div className="spinner-border text-primary"></div></div>}

      {/* LA TABLA AHORA SE ADAPTARÁ AL ANCHO DEL CONTAINER-FLUID */}
      <div className="card shadow-sm border-0">
        <UserTable 
          users={filteredUsers} 
          onEdit={(user) => { setSelectedUser(user); setShowFormModal(true); }} 
          onDelete={(id) => { setIdToDelete(id); setShowDeleteModal(true); }} 
        />
      </div>

      {/* MODAL DE FORMULARIO */}
      {showFormModal && (
        <div className="modal d-block" style={{backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)'}}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg border-0">
              <UserForm user={selectedUser} onSubmit={handleSubmit} onCancel={() => setShowFormModal(false)} />
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE ELIMINAR */}
      {showDeleteModal && (
        <div className="modal d-block" style={{backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)'}}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content border-0 shadow-lg p-4">
              <div className="text-center">
                <div className="text-danger mb-3" style={{ fontSize: '2rem' }}>⚠️</div>
                <h5>¿Eliminar usuario?</h5>
                <p className="text-muted small">Esta acción eliminará permanentemente el registro.</p>
                <div className="d-flex justify-content-center gap-2 mt-3">
                  <button className="btn btn-light" onClick={() => setShowDeleteModal(false)}>Cancelar</button>
                  <button className="btn btn-danger px-4" onClick={confirmDelete}>Eliminar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;