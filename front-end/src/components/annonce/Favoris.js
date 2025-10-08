import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Plus, 
  Trash2, 
  Edit, 
  MapPin, 
  Euro, 
  Bed, 
  Square, 
  List
} from 'lucide-react';
import Navbar from './../NavBar';
import axios from 'axios';

const Favoris = () => {
  const [listesFavoris, setListesFavoris] = useState([]);
  const [favoris, setFavoris] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [currentList, setCurrentList] = useState(null);
  const [selectedList, setSelectedList] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      fetchListesFavoris(userData.id);
    }
  }, []);

  const fetchListesFavoris = async (clientId) => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8000/liste-favoris/', {
        params : { client: clientId }
      });
      setListesFavoris(response.data);
      if (response.data.length > 0) {
        setSelectedList(response.data[0]);
        fetchFavoris(response.data[0].id);
      }
    } catch (err) {
      setError("Erreur lors du chargement des listes de favoris");
      console.error("Erreur détaillée:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavoris = async (listeId) => {
    try {
      const response = await axios.get('http://localhost:8000/favoris/', {
        params: { liste: listeId }
      });
      setFavoris(response.data);
    } catch (err) {
      setError("Erreur lors du chargement des favoris");
      console.error("Erreur détaillée:", err);
    }
  };

  const createListeFavoris = async () => {
    if (!newListName.trim() || newListName.length <= 3) {
      setError("Le nom doit contenir plus de 3 caractères");
      return;
    }

    try {
      const response = await axios.post('http://localhost:8000/liste-favoris/', {
        nom: newListName,
        client: user.id
      });
      
      if (response.status === 200) {
        setShowCreateModal(false);
        setNewListName('');
        fetchListesFavoris(user.id);
      }
      window.location.reload();
    } catch (err) {
      setError("Erreur lors de la création de la liste");
      console.error("Erreur détaillée:", err);
    }
  };

  const updateListeFavoris = async () => {
    if (!newListName.trim() || newListName.length <= 3) {
      setError("Le nom doit contenir plus de 3 caractères");
      return;
    }

    try {
      const response = await axios.put('http://localhost:8000/liste-favoris/', {
        id: currentList.id,
        nom: newListName
      });
      
      if (response.status === 200) {
        setShowEditModal(false);
        setNewListName('');
        setCurrentList(null);
        fetchListesFavoris(user.id);
      }
    } catch (err) {
      setError("Erreur lors de la modification de la liste");
      console.error("Erreur détaillée:", err);
    }
  };

  const deleteListeFavoris = async (listeId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette liste ?")) {
      return;
    }

    try {
      const response = await axios.delete('http://localhost:8000/liste-favoris/', {
        data: { id: listeId }
      });
      
      if (response.status === 200) {
        fetchListesFavoris(user.id);
        if (selectedList && selectedList.id === listeId) {
          setSelectedList(null);
          setFavoris([]);
        }
      }
    } catch (err) {
      setError("Erreur lors de la suppression de la liste");
      console.error("Erreur détaillée:", err);
    }
  };

  const deleteFavori = async (favoriId) => {
    try {
      console.log(favoriId);
      const response = await axios.delete('http://localhost:8000/favoris/', {
        params: { id: favoriId }
      });
      
      if (response.status === 200) {
        fetchFavoris(selectedList.id);
      }
    } catch (err) {
      setError("Erreur lors de la suppression du favori");
      console.error("Erreur détaillée:", err);
    }
  };

  const openEditModal = (liste) => {
    setCurrentList(liste);
    setNewListName(liste.nom);
    setShowEditModal(true);
  };

  if (!user) {
    return (
      <div className="min-vh-100 bg-light">
        <Navbar />
        <div className="container py-5">
          <div className="alert alert-warning text-center">
            Veuillez vous connecter pour accéder à vos favoris.
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row">
            {/* Sidebar des listes */}
            <div className="col-lg-3 mb-4">
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white border-0">
                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Mes listes</h5>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setShowCreateModal(true)}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
                <div className="card-body p-0">
                  {listesFavoris.length === 0 ? (
                    <div className="text-center py-4 text-muted">
                      <List size={48} className="mb-2" />
                      <p>Aucune liste de favoris</p>
                    </div>
                  ) : (
                    <div className="list-group list-group-flush">
                    {listesFavoris.map((liste) => (
                      <div
                        key={liste.id}
                        className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${
                          selectedList && selectedList.id === liste.id ? 'active' : ''
                        }`}
                        onClick={() => {
                          setSelectedList(liste);
                          fetchFavoris(liste.id);
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <span className="fw-semibold">{liste.nom}</span>
                        <div className="btn-group">
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(liste);
                            }}
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteListeFavoris(liste.id);
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}

                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Contenu principal */}
            <div className="col-lg-9">
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white border-0">
                  <h4 className="mb-0">
                    {selectedList ? selectedList.nom : 'Mes favoris'}
                  </h4>
                </div>
                <div className="card-body">
                  {loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Chargement...</span>
                      </div>
                    </div>
                  ) : error ? (
                    <div className="alert alert-danger">{error}</div>
                  ) : !selectedList ? (
                    <div className="text-center py-5 text-muted">
                      <Heart size={64} className="mb-3" />
                      <h5>Aucune liste sélectionnée</h5>
                      <p>Créez une nouvelle liste ou sélectionnez une liste existante</p>
                    </div>
                  ) : favoris.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                      <Heart size={64} className="mb-3" />
                      <h5>Aucun favori dans cette liste</h5>
                      <p>Ajoutez des annonces à vos favoris pour les retrouver ici</p>
                    </div>
                  ) : (
                    <div className="row">
                      {favoris.map((favori) => (
                        <div key={favori.id} className="col-md-6 mb-4">
                          <div className="card h-100 border-0 shadow-sm">
                            <div className="position-relative">
                             <img
                              src={`http://localhost:8000${favori.annonce_details?.bien?.photos?.[0]?.url }`
                                ||
                                'https://via.placeholder.com/300x200?text=Aucune+photo'
                              }
                              className="card-img-top"
                              alt={favori.annonce_details?.titre || 'Annonce'}
                              style={{ height: '200px', objectFit: 'cover' }}
                            />

                              <button
                                className="btn btn-danger btn-sm position-absolute top-0 end-0 m-2"
                                onClick={() => deleteFavori(favori.id)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                            <div className="card-body">
                              <h6 className="card-title">{favori.annonce_details.titre}</h6>
                              <p className="card-text text-muted small">
                                {favori.annonce_details.description?.substring(0, 100)}...
                              </p>
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="fw-bold text-primary">
                                  <Euro size={16} className="d-inline" />
                                  {favori.annonce_details.bien?.prix}
                                </span>
                                <span className="text-muted small">
                                  {favori.annonce_details.type_transaction}
                                </span>
                              </div>
                              <div className="d-flex justify-content-between text-muted small mb-3">
                                <span>
                                  <Bed size={14} className="d-inline me-1" />
                                  {favori.annonce_details.bien?.nb_pieces} pièces
                                </span>
                                <span>
                                  <Square size={14} className="d-inline me-1" />
                                  {favori.annonce_details.bien?.surface}m²
                                </span>
                              </div>
                              <div className="d-flex align-items-center text-muted small mb-3">
                                <MapPin size={14} className="me-1" />
                                {favori.annonce_details.bien?.adresse.ville}
                              </div>
                              <Link
                                to={`/annonce/${favori.annonce_details.id}`}
                                className="btn btn-outline-primary w-100"
                              >
                                Voir les détails
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de création de liste */}
      {showCreateModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Créer une nouvelle liste</h5>
                <button type="button" className="btn-close" onClick={() => setShowCreateModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label htmlFor="listName" className="form-label">Nom de la liste</label>
                  <input
                    type="text"
                    className="form-control"
                    id="listName"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="Ex: Maisons de rêve"
                  />
                  <div className="form-text">Le nom doit contenir au moins 4 caractères</div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Annuler
                </button>
                <button type="button" className="btn btn-primary" onClick={createListeFavoris}>
                  Créer la liste
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de modification de liste */}
      {showEditModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Modifier la liste</h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label htmlFor="editListName" className="form-label">Nom de la liste</label>
                  <input
                    type="text"
                    className="form-control"
                    id="editListName"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="Ex: Maisons de rêve"
                  />
                  <div className="form-text">Le nom doit contenir au moins 4 caractères</div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                  Annuler
                </button>
                <button type="button" className="btn btn-primary" onClick={updateListeFavoris}>
                  Modifier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Favoris;