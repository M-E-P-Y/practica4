import React, { useState, useEffect } from 'react';
import type { User, UserWithoutId } from '../types/users';

interface UserFormProps {
  user?: User | null;
  onSubmit: (userData: UserWithoutId) => void;
  onCancel: () => void;
}

const initialFormState: UserWithoutId = { name: '', email: '', phone: '', role: 'User' };

const UserForm: React.FC<UserFormProps> = ({ user, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<UserWithoutId>(initialFormState);
  const [errors, setErrors] = useState<Partial<UserWithoutId>>({});

  useEffect(() => {
    if (user) setFormData({ name: user.name, email: user.email, phone: user.phone, role: user.role });
    else setFormData(initialFormState);
  }, [user]);

  const validate = () => {
    const newErrors: Partial<UserWithoutId> = {};
    if (!formData.name.trim()) newErrors.name = 'Requerido';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email inválido';
    if (!formData.phone.trim()) newErrors.phone = 'Requerido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSubmit(formData);
  };

  return (
    <>
      <div className="modal-header bg-light">
        <h5 className="modal-title">{user ? '📝 Editar Usuario' : '➕ Nuevo Usuario'}</h5>
        <button type="button" className="btn-close" onClick={onCancel}></button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          <div className="mb-3">
            <label className="form-label">Nombre</label>
            <input type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`} 
              value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} 
              value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          </div>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Teléfono</label>
              <input type="tel" className={`form-control ${errors.phone ? 'is-invalid' : ''}`} 
                value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Rol</label>
              <select className="form-select" value={formData.role} 
                onChange={(e) => setFormData({...formData, role: e.target.value})}>
                <option value="User">Usuario</option>
                <option value="Admin">Administrador</option>
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
          <button type="submit" className="btn btn-primary">{user ? 'Actualizar' : 'Guardar'}</button>
        </div>
      </form>
    </>
  );
};

export default UserForm;