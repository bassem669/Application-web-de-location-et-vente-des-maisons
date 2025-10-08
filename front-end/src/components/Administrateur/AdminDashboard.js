import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Home, 
  Shield, 
  Trash2, 
  Eye,
  Search,
  RefreshCw, 
  Save,
} from 'lucide-react';
import Navbar from '../NavBar';
import axios from 'axios';
import AnnonceDetailModal from './AnnonceDetailModal';
import UserDetailModal from './UserDetailModal ';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('annonces');
  const [annonces, setAnnonces] = useState([]);
  const [users, setUsers] = useState([]);
  const [roleSelections, setRoleSelections] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAnnonce, setSelectedAnnonce] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAnnonces: 0,
    activeAnnonces: 0,
    pendingAnnonces: 0
  });
  // États pour les filtres
  const [annonceFilter, setAnnonceFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserDetailModal, setShowUserDetailModal] = useState(false);

  useEffect(() => {
    if (users.length > 0) {
      const initialSelections = {};
      users.forEach(user => {
        initialSelections[user.id] = (user.roles || []).filter(role => 
          role === 'admin' || role === 'client'
        );
      });
      setRoleSelections(initialSelections);
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [annoncesResponse, usersResponse] = await Promise.all([
        axios.get('http://localhost:8000/adminManage/annonces/'),
        axios.get('http://localhost:8000/adminManage/utilisateurs/')
      ]);

      setAnnonces(annoncesResponse.data);
      setUsers(usersResponse.data);

      // Calcul des statistiques
      const totalAnnonces = annoncesResponse.data.length;
      const activeAnnonces = annoncesResponse.data.filter(a => a.statut === 'active').length;
      const pendingAnnonces = annoncesResponse.data.filter(a => a.statut === 'en_attente').length;

      setStats({
        totalUsers: usersResponse.data.length,
        totalAnnonces,
        activeAnnonces,
        pendingAnnonces
      });

    } catch (err) {
      setError("Erreur lors du chargement des données");
      console.error("Erreur détaillée:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleCheckboxChange = (userId, role, isChecked) => {
    setRoleSelections(prev => {
      const currentRoles = prev[userId] || [];
      
      if (isChecked) {
        // Ajouter le rôle s'il est coché et n'existe pas déjà
        return {
          ...prev,
          [userId]: [...currentRoles, role]
        };
      } else {
        // Retirer le rôle s'il est décoché
        return {
          ...prev,
          [userId]: currentRoles.filter(r => r !== role)
        };
      }
    });
  };

  const showUserDetails = (user) => {
    setSelectedUser(user);
    setShowUserDetailModal(true);
  };

  const showAnnonceDetails = (annonce) => {
    setSelectedAnnonce(annonce);
    setShowDetailModal(true);
  };

  const updateAnnonceStatus = async (annonceId, newStatus) => {
    try {
      await axios.put('http://localhost:8000/adminManage/annonce/organiser/', {
        id: annonceId,
        statut: newStatus
      });

      // Mettre à jour l'état local
      setAnnonces(prev => prev.map(annonce =>
        annonce.id === annonceId ? { ...annonce, statut: newStatus } : annonce
      ));

      // Mettre à jour les statistiques
      setStats(prev => {
        const activeCount = newStatus === 'active' ? 1 : 0;
        const pendingCount = newStatus === 'en_attente' ? 1 : 0;
        
        return {
          ...prev,
          activeAnnonces: prev.activeAnnonces + activeCount,
          pendingAnnonces: prev.pendingAnnonces + pendingCount
        };
      });

    } catch (err) {
      console.error("Erreur lors de la mise à jour:", err);
      alert("Erreur lors de la mise à jour du statut");
    }
  };

  const arraysEqual = (a, b) => {
    if (a === b) return true;
    if (a == null || b == null) return false;
    if (a.length !== b.length) return false;

    const sortedA = [...a].sort();
    const sortedB = [...b].sort();

    for (let i = 0; i < sortedA.length; i++) {
      if (sortedA[i] !== sortedB[i]) return false;
    }

    return true;
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      return;
    }

    try {
      await axios.delete('http://localhost:8000/adminManage/utilisateur/supprimer/', {
        data: { id: userId }
      });

      // Mettre à jour l'état local
      setUsers(prev => prev.filter(user => user.id !== userId));
      setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));

    } catch (err) {
      console.error("Erreur lors de la suppression:", err);
      alert("Erreur lors de la suppression de l'utilisateur");
    }
  };

  const updateUserRole = async (userId, newRoles) => {
    const user = users.find(user => user.id === userId);

    if (user && user.roles.includes('entrepreneur') && !newRoles.includes('entrepreneur')) {
        newRoles.push('entrepreneur');
    }

    try {
      await axios.put('http://localhost:8000/adminManage/utilisateur/modifier-role/', {
        id: userId,
        nvRole: newRoles
      });

      // Mettre à jour l'état local
      setUsers(prev => prev.map(user =>
        user.id === userId ? { ...user, roles: newRoles } : user
      ));

    } catch (err) {
      console.error("Erreur lors de la mise à jour:", err);
      alert("Erreur lors de la mise à jour du rôle");
    }
  };

  // Filtrage des données
  const filteredAnnonces = annonces.filter(annonce => {
    const matchesFilter = annonceFilter === 'all' || annonce.statut === annonceFilter;
    const matchesSearch = annonce.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         annonce.bien?.adresse?.ville.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredUsers = users.filter(user => {
    const matchesFilter = userFilter === 'all' || 
                         (userFilter === 'admin' && user.roles.includes('admin')) ||
                         (userFilter === 'client' && user.roles.includes('client')) ||
                         (userFilter === 'entrepreneur' && user.roles.includes('entrepreneur'));
    const matchesSearch = user.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });


  if (loading) {
    return (
      <div className="min-vh-100 bg-light">
        <Navbar />
        <div className="container-fluid">
          <div className="d-flex justify-content-center align-items-center" style={{height: '80vh'}}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container-fluid py-4">
        <div className="row">
          {/* Sidebar */}
          <div className="col-lg-2 bg-white border-end">
            <div className="sticky-top" style={{top: '76px'}}>
              <h5 className="px-3 py-4 border-bottom">Administration</h5>
              <nav className="nav flex-column">
                <button
                  className={`nav-link text-start d-flex align-items-center ${activeTab === 'annonces' ? 'active' : ''}`}
                  onClick={() => setActiveTab('annonces')}
                >
                  <Home size={18} className="me-2" />
                  Annonces
                </button>
                <button
                  className={`nav-link text-start d-flex align-items-center ${activeTab === 'users' ? 'active' : ''}`}
                  onClick={() => setActiveTab('users')}
                >
                  <Users size={18} className="me-2" />
                  Utilisateurs
                </button>
                <button
                  className={`nav-link text-start d-flex align-items-center ${activeTab === 'roles' ? 'active' : ''}`}
                  onClick={() => setActiveTab('roles')}
                >
                  <Shield size={18} className="me-2" />
                  Gestion des rôles
                </button>
              </nav>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="col-lg-10">
            {/* En-tête */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="mb-0">
                {activeTab === 'annonces' && 'Gestion des annonces'}
                {activeTab === 'users' && 'Gestion des utilisateurs'}
                {activeTab === 'roles' && 'Gestion des rôles'}
              </h2>
              <div className="d-flex gap-2">
                <button className="btn btn-outline-primary" onClick={fetchData}>
                  <RefreshCw size={18} />
                </button>
              </div>
            </div>

            {/* Gestion des annonces */}
            {activeTab === 'annonces' && (
              <div className="card border-0 shadow-sm" style={{ maxWidth: '1200px' }}>
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Liste des annonces</h5>
                  <div className="d-flex gap-2">
                    <div className="input-group" style={{width: '300px'}}>
                      <span className="input-group-text">
                        <Search size={16} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Rechercher..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <select
                      className="form-select"
                      value={annonceFilter}
                      onChange={(e) => setAnnonceFilter(e.target.value)}
                      style={{width: 'auto'}}
                    >
                      <option value="all">Tous les statuts</option>
                      <option value="active">Actif</option>
                      <option value="En attente">En attente</option>
                      <option value="rejeté">Rejeté</option>
                    </select>
                  </div>
                </div>
                <div className="card-body">
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>Titre</th>
                          <th>Type</th>
                          <th>Prix</th>
                          <th>Ville</th>
                          <th>Statut</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAnnonces.map(annonce => (
                          <tr key={annonce.id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <div>
                                  <strong>{annonce.titre}</strong>
                                  <br />
                                  <small className="text-muted">
                                    {annonce.description.substring(0, 50)}...
                                  </small>
                                </div>
                              </div>
                            </td>
                            <td>{annonce.type_transaction}</td>
                            <td>{annonce.bien?.prix} €</td>
                            <td>{annonce.bien?.adresse?.ville}</td>
                            <td>
                              <span className={`badge ${
                                annonce.statut === 'active' ? 'bg-success' :
                                annonce.statut === 'En attente' ? 'bg-warning' : 'bg-danger'
                              }`}>
                                {annonce.statut}
                              </span>
                            </td>
                            <td>
                              <div className="btn-group">
                                <button 
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => showAnnonceDetails(annonce)}
                                >
                                  <Eye size={14} />
                                </button>
                                <select
                                  className="form-select form-select-sm"
                                  value={annonce.statut}
                                  onChange={(e) => updateAnnonceStatus(annonce.id, e.target.value)}
                                  style={{width: '120px'}}
                                >
                                  <option value="En attente">En attente</option>
                                  <option value="active">Actif</option>
                                  <option value="rejeté">Rejeté</option>
                                </select>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Gestion des utilisateurs */}
            {activeTab === 'users' && (
              <div className="card border-0 shadow-sm" style={{ maxWidth: '1200px' }}>
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Liste des utilisateurs</h5>
                  <div className="d-flex gap-2">
                    <div className="input-group" style={{width: '300px'}}>
                      <span className="input-group-text">
                        <Search size={16} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Rechercher..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <select
                      className="form-select"
                      value={userFilter}
                      onChange={(e) => setUserFilter(e.target.value)}
                      style={{width: 'auto'}}
                    >
                      <option value="all">Tous les rôles</option>
                      <option value="admin">Administrateurs</option>
                      <option value="client">Clients</option>
                      <option value="entrepreneur">Entrepreneurs</option>
                    </select>
                  </div>
                </div>
                <div className="card-body">
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>Utilisateur</th>
                          <th>Email</th>
                          <th>Téléphone</th>
                          <th>Rôles</th>
                          <th>Inscrit le</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map(user => (
                          <tr key={user.id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3"
                                     style={{width: '40px', height: '40px'}}>
                                  <Users size={20} className="text-white" />
                                </div>
                                <div>
                                  <strong>{user.prenom} {user.nom}</strong>
                                  <br />
                                  <small className="text-muted">
                                    {user.adresse}
                                  </small>
                                </div>
                              </div>
                            </td>
                            <td>{user.email}</td>
                            <td>{user.telephone}</td>
                            <td>
                              {user.roles && user.roles.map(role => (
                                <span key={role} className="badge bg-secondary me-1">
                                  {role}
                                </span>
                              ))}
                            </td>
                            <td>{new Date(user.cree_le).toLocaleDateString('fr-FR')}</td>
                            <td>
                              <div className="btn-group">
                                <button 
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => showUserDetails(user)}
                                >
                                  <Eye size={14} />
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => deleteUser(user.id)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Gestion des rôles */}
           {/* Gestion des rôles */}
          {/* Gestion des rôles */}
          {activeTab === 'roles' && (
            <div className="card border-0 shadow-sm" style={{ maxWidth: '1200px' }}>
              <div className="card-header bg-white">
                <h5 className="mb-0">Gestion des rôles utilisateur</h5>
                <small className="text-muted">Seuls les rôles Client et Administrateur peuvent être attribués</small>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Utilisateur</th>
                        <th>Rôles actuels</th>
                        <th>Nouveaux rôles</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user.id}>
                          <td>
                            <strong>{user.prenom} {user.nom}</strong>
                            <br />
                            <small className="text-muted">{user.email}</small>
                          </td>
                          <td>
                            {user.roles && user.roles.map(role => (
                              <span key={role} className={`badge ${
                                role === 'admin' ? 'bg-danger' : 
                                role === 'client' ? 'bg-primary' : 
                                'bg-secondary'
                              } me-1`}>
                                {role}
                              </span>
                            ))}
                          </td>
                          <td>
                            <div className="d-flex flex-column gap-2">
                              {['client', 'admin'].map(role => (
                                <div key={role} className="form-check">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`${user.id}-${role}`}
                                    checked={roleSelections[user.id]?.includes(role) || false}
                                    onChange={(e) => handleRoleCheckboxChange(user.id, role, e.target.checked)}
                                  />
                                  <label className="form-check-label" htmlFor={`${user.id}-${role}`}>
                                    {role === 'admin' ? 'Administrateur' : 'Client'}
                                  </label>
                                </div>
                              ))}
                              {/* Afficher le rôle entrepreneur en lecture seule si présent */}
                              {user.roles?.includes('entrepreneur') && (
                                <div className="form-check">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`${user.id}-entrepreneur`}
                                    checked={true}
                                    disabled
                                  />
                                  <label className="form-check-label text-muted" htmlFor={`${user.id}-entrepreneur`}>
                                    Entrepreneur (lecture seule)
                                  </label>
                                </div>
                              )}
                            </div>
                          </td>
                          <td>
                            <button 
                              className="btn btn-sm btn-primary"
                              onClick={() => updateUserRole(user.id, roleSelections[user.id] || [])}
                              disabled={!roleSelections[user.id] || arraysEqual(roleSelections[user.id], user.roles || [])}
                            >
                              <Save size={14} className="me-1" />
                              Appliquer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Modal de détails d'annonce */}
      {showDetailModal && (
        <AnnonceDetailModal 
          annonce={selectedAnnonce} 
          onClose={() => setShowDetailModal(false)} 
        />
      )}

      {showUserDetailModal && (
        <UserDetailModal 
          user={selectedUser} 
          onClose={() => setShowUserDetailModal(false)}
        />
      )}
    </>
  );
};

export default AdminDashboard;