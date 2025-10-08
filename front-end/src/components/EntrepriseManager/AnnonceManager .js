
import React, { useState, useEffect } from 'react';
import { 
  Home, Plus, Edit, Trash2, Search, Eye, MapPin, 
  Upload, Image, X, Euro, Ruler, Calendar, Hash,
  ChevronLeft, ChevronRight, Bed, Layers, Clock, User
} from 'lucide-react';
import axios from 'axios';

const AnnonceManager = () => {
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAnnonce, setSelectedAnnonce] = useState(null);
  const [editingAnnonce, setEditingAnnonce] = useState(null);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [photosToDelete, setPhotosToDelete] = useState([]);
  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    type_transaction: 'vente',
    bien: {
      description: '',
      adresse: {
        adresse_immobilier: '',
        code_postal: '',
        ville: '',
        pays: 'France'
      },
      reference: '',
      surface: '',
      nb_pieces: '',
      type_bien: 'Maison',
      prix: '',
      classe_energetique: 'C',
      date_construction: '',
      photos: []
    }
  });
  
  // États pour les erreurs de validation
  const [errors, setErrors] = useState({
    titre: '',
    description: '',
    type_transaction: '',
    bien: {
      description: '',
      adresse: {
        adresse_immobilier: '',
        code_postal: '',
        ville: '',
        pays: ''
      },
      reference: '',
      surface: '',
      nb_pieces: '',
      type_bien: '',
      prix: '',
      classe_energetique: '',
      date_construction: ''
    }
  });
  
  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [annoncesPerPage] = useState(5);

  const entreprise_id = sessionStorage.getItem("entreprise_id");

  useEffect(() => {
    fetchAnnonces(entreprise_id);
  }, [entreprise_id]);

  const fetchAnnonces = async (id) => {
    try {
      const response = await axios.get('http://localhost:8000/EntrepriseManage/annonce/', { 
        params: { "entreprise": id } 
      });
      setAnnonces(response.data);
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fonctions de validation
  const validateField = (name, value, section = null, subsection = null) => {
    let error = '';
    
    switch (name) {
      case 'titre':
        if (!value.trim()) error = 'Le titre est requis';
        else if (value.length < 5) error = 'Le titre doit contenir au moins 5 caractères';
        else if (value.length > 100) error = 'Le titre ne doit pas dépasser 100 caractères';
        break;
        
      case 'description':
        if (!value.trim()) error = 'La description est requise';
        else if (value.length < 20) error = 'La description doit contenir au moins 20 caractères';
        break;
        
      case 'adresse_immobilier':
        if (!value.trim()) error = 'L\'adresse est requise';
        break;
        
      case 'code_postal':
        if (!value.trim()) error = 'Le code postal est requis';
        else if (!/^\d{5}$/.test(value)) error = 'Le code postal doit contenir 5 chiffres';
        break;
        
      case 'ville':
        if (!value.trim()) error = 'La ville est requise';
        else if (!/^[a-zA-ZÀ-ÿ\s\-']+$/.test(value)) error = 'La ville ne doit contenir que des lettres';
        break;
        
      case 'surface':
        if (!value) error = 'La surface est requise';
        else if (isNaN(value) || parseFloat(value) <= 0) error = 'La surface doit être un nombre positif';
        else if (parseFloat(value) > 10000) error = 'La surface ne peut pas dépasser 10 000 m²';
        break;
        
      case 'nb_pieces':
        if (!value) error = 'Le nombre de pièces est requis';
        else if (isNaN(value) || parseInt(value) <= 0) error = 'Le nombre de pièces doit être un entier positif';
        else if (parseInt(value) > 50) error = 'Le nombre de pièces ne peut pas dépasser 50';
        break;
        
      case 'prix':
        if (!value) error = 'Le prix est requis';
        else if (isNaN(value) || parseFloat(value) <= 0) error = 'Le prix doit être un nombre positif';
        else if (parseFloat(value) > 100000000) error = 'Le prix ne peut pas dépasser 100 000 000 €';
        break;
        
      case 'date_construction':
        if (value) {
          const inputDate = new Date(value);
          const currentDate = new Date();
          if (inputDate > currentDate) error = 'La date de construction ne peut pas être dans le futur';
          else if (inputDate.getFullYear() < 1800) error = 'La date de construction doit être après 1800';
        }
        break;
        
      default:
        break;
    }
    
    // Mise à jour des erreurs
    setErrors(prev => {
      if (section && subsection) {
        return {
          ...prev,
          [section]: {
            ...prev[section],
            [subsection]: {
              ...prev[section][subsection],
              [name]: error
            }
          }
        };
      } else if (section) {
        return {
          ...prev,
          [section]: {
            ...prev[section],
            [name]: error
          }
        };
      } else {
        return {
          ...prev,
          [name]: error
        };
      }
    });
    
    return error === '';
  };

  const validateForm = () => {
    let isValid = true;
    
    isValid = validateField('titre', formData.titre) && isValid;
    isValid = validateField('description', formData.description) && isValid;
    
    isValid = validateField('description', formData.bien.description, 'bien') && isValid;
    isValid = validateField('adresse_immobilier', formData.bien.adresse.adresse_immobilier, 'bien', 'adresse') && isValid;
    isValid = validateField('code_postal', formData.bien.adresse.code_postal, 'bien', 'adresse') && isValid;
    isValid = validateField('ville', formData.bien.adresse.ville, 'bien', 'adresse') && isValid;
    isValid = validateField('surface', formData.bien.surface, 'bien') && isValid;
    isValid = validateField('nb_pieces', formData.bien.nb_pieces, 'bien') && isValid;
    isValid = validateField('prix', formData.bien.prix, 'bien') && isValid;
    
    if (formData.bien.date_construction) {
      isValid = validateField('date_construction', formData.bien.date_construction, 'bien') && isValid;
    }
    
    return isValid;
  };

  const indexOfLastAnnonce = currentPage * annoncesPerPage;
  const indexOfFirstAnnonce = indexOfLastAnnonce - annoncesPerPage;
  const currentAnnonces = annonces.slice(indexOfFirstAnnonce, indexOfLastAnnonce);
  const totalPages = Math.ceil(annonces.length / annoncesPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      if (photosToDelete.length > 0) {
        await deletePhotos(photosToDelete);
      }

      const submitData = {
        titre: formData.titre,
        description: formData.description,
        type_transaction: formData.type_transaction,
        entreprise: entreprise_id,
        bien: {
          description: formData.bien.description,
          adresse: {
            adresse_immobilier: formData.bien.adresse.adresse_immobilier,
            code_postal: formData.bien.adresse.code_postal,
            ville: formData.bien.adresse.ville,
            pays: formData.bien.adresse.pays
          },
          reference: formData.bien.reference,
          surface: formData.bien.surface,
          nb_pieces: formData.bien.nb_pieces,
          type_bien: formData.bien.type_bien,
          prix: formData.bien.prix,
          classe_energetique: formData.bien.classe_energetique,
          date_construction: formData.bien.date_construction,
        }
      };

      let response;
      if (editingAnnonce) {
        submitData.id = editingAnnonce.id;
        response = await axios.put('http://localhost:8000/EntrepriseManage/annonce/', submitData);
      } else {
        console.log(submitData);
        response = await axios.post('http://localhost:8000/EntrepriseManage/annonce/', submitData);
      }
      
      if (photoFiles.length > 0) {
        await handlePhotoUploadSeparately(response.data.bien.id);
      }
      
      setShowModal(false);
      setEditingAnnonce(null);
      setPhotosToDelete([]);
      resetForm();
      fetchAnnonces(entreprise_id);
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  const deletePhotos = async (photoIds) => {
    try {
      for (const photoId of photoIds) {
        await axios.delete(`http://localhost:8000/EntrepriseManage/annonce/photos/delete/`, {
          params : { id : photoId }
        });
      }
    } catch (err) {
      console.error("Erreur lors de la suppression des photos:", err);
    }
  };

  const handlePhotoUploadSeparately = async (bienID) => {
    try {
      for (let i = 0; i < photoFiles.length; i++) {
        const formData = new FormData();
        formData.append('url', photoFiles[i]);
        formData.append('legende', photoPreviews[i].legende || '');
        formData.append('ordre', i + 1);
        formData.append('bien', bienID);

        await axios.post('http://localhost:8000/EntrepriseManage/annonce/photos/', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }
    } catch (err) {
      console.error("Erreur lors de l'upload des photos:", err);
    }
  };

  const resetForm = () => {
    setFormData({
      titre: '',
      description: '',
      type_transaction: 'vente',
      bien: {
        description: '',
        adresse: {
          adresse_immobilier: '',
          code_postal: '',
          ville: '',
          pays: 'France'
        },
        reference: '',
        surface: '',
        nb_pieces: '',
        type_bien: 'Maison',
        prix: '',
        classe_energetique: 'C',
        date_construction: '',
        photos: []
      }
    });
    setPhotoPreviews([]);
    setPhotoFiles([]);
    setPhotosToDelete([]);
    setErrors({
      titre: '',
      description: '',
      type_transaction: '',
      bien: {
        description: '',
        adresse: {
          adresse_immobilier: '',
          code_postal: '',
          ville: '',
          pays: ''
        },
        reference: '',
        surface: '',
        nb_pieces: '',
        type_bien: '',
        prix: '',
        classe_energetique: '',
        date_construction: ''
      }
    });
  };

  const handleViewDetails = (annonce) => {
    setSelectedAnnonce(annonce);
    setShowDetailModal(true);
  };

  const handleEdit = (annonce) => {
    setEditingAnnonce(annonce);
    setFormData({
      titre: annonce.titre,
      description: annonce.description,
      type_transaction: annonce.type_transaction,
      bien: {
        description: annonce.bien.description || '',
        adresse: {
          adresse_immobilier: annonce.bien.adresse.adresse_immobilier,
          code_postal: annonce.bien.adresse.code_postal,
          ville: annonce.bien.adresse.ville,
          pays: annonce.bien.adresse.pays
        },
        reference: annonce.bien.reference,
        surface: annonce.bien.surface,
        nb_pieces: annonce.bien.nb_pieces,
        type_bien: annonce.bien.type_bien,
        prix: annonce.bien.prix,
        classe_energetique: annonce.bien.classe_energetique,
        date_construction: annonce.bien.date_construction,
        photos: annonce.bien.photos || []
      }
    });
    
    setErrors({
      titre: '',
      description: '',
      type_transaction: '',
      bien: {
        description: '',
        adresse: {
          adresse_immobilier: '',
          code_postal: '',
          ville: '',
          pays: ''
        },
        reference: '',
        surface: '',
        nb_pieces: '',
        type_bien: '',
        prix: '',
        classe_energetique: '',
        date_construction: ''
      }
    });
    
    if (annonce.bien.photos && annonce.bien.photos.length > 0) {
      setPhotoPreviews(annonce.bien.photos.map(photo => ({
        id: photo.id,
        url: photo.url || `http://localhost:8000${photo.fichier}`,
        legende: photo.legende,
        ordre: photo.ordre,
        isExisting: true
      })));
    }
    
    setShowModal(true);
  };

  const deleteAnnonce = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette annonce ?")) return;
    
    try {
      await axios.delete('http://localhost:8000/EntrepriseManage/annonce/', {
        data: { id },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      fetchAnnonces(entreprise_id);
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  const handleInputChange = (e, section = null, subsection = null) => {
    const { name, value } = e.target;
    
    if (section && subsection) {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [subsection]: {
            ...prev[section][subsection],
            [name]: value
          }
        }
      }));
      
      validateField(name, value, section, subsection);
    } else if (section) {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [name]: value
        }
      }));
      
      validateField(name, value, section);
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
      
      validateField(name, value);
    }
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    const newPreviews = [];
    const newFiles = [];
    
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        if (file.size > 5 * 1024 * 1024) {
          alert(`Le fichier ${file.name} dépasse la taille maximale autorisée de 5MB`);
          return;
        }
        
        const previewUrl = URL.createObjectURL(file);
        newPreviews.push({
          id: Date.now() + Math.random(),
          url: previewUrl,
          legende: '',
          ordre: photoPreviews.length + newPreviews.length + 1,
          isExisting: false
        });
        newFiles.push(file);
      }
    });
    
    setPhotoPreviews(prev => [...prev, ...newPreviews]);
    setPhotoFiles(prev => [...prev, ...newFiles]);
    e.target.value = '';
  };

  const removePhoto = (index, isExisting = false) => {
    const photoToRemove = photoPreviews[index];
    
    if (isExisting && photoToRemove.isExisting) {
      setPhotosToDelete(prev => [...prev, photoToRemove.id]);
    }
    
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
    
    if (!isExisting) {
      setPhotoFiles(prev => prev.filter((_, i) => i !== index));
    }
    
    setPhotoPreviews(prev => 
      prev.map((photo, idx) => ({
        ...photo,
        ordre: idx + 1
      }))
    );
  };

  const updatePhotoLegende = (index, legende) => {
    setPhotoPreviews(prev => {
      const updated = [...prev];
      updated[index].legende = legende;
      return updated;
    });
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Chargement...</span>
      </div>
    </div>
  );

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Gestion des Annonces</h2>
          <p className="text-muted mb-0">Créez et gérez les annonces immobilières de votre entreprise</p>
        </div>
        <button 
          className="btn btn-primary d-flex align-items-center"
          onClick={() => {
            setEditingAnnonce(null);
            resetForm();
            setShowModal(true);
          }}
        >
          <Plus size={18} className="me-2" />
          Nouvelle annonce
        </button>
      </div>

      <div className="card shadow-sm" style={{ maxWidth: '1200px' }}>
        <div className="card-header d-flex justify-content-between align-items-center bg-light">
          <h5 className="mb-0 text-dark">Liste des annonces</h5>
          <div className="d-flex align-items-center">
            <div className="input-group me-3" style={{width: '300px'}}>
              <span className="input-group-text bg-white">
                <Search size={16} />
              </span>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Rechercher une annonce..." 
              />
            </div>
          </div>
        </div>
        <div className="card-body">
          {annonces.length === 0 ? (
            <div className="text-center py-5">
              <div className="bg-light rounded-circle d-inline-flex p-4 mb-3">
                <Home size={48} className="text-muted" />
              </div>
              <h5 className="mb-2">Aucune annonce trouvée</h5>
              <p className="text-muted mb-4">Commencez par créer votre première annonce</p>
              <button 
                className="btn btn-primary"
                onClick={() => setShowModal(true)}
              >
                <Plus size={18} className="me-2" />
                Créer une annonce
              </button>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Titre</th>
                      <th>Type</th>
                      <th>Prix</th>
                      <th>Localisation</th>
                      <th>Surface</th>
                      <th>Statut</th>
                      <th>Vues</th>
                      <th className="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentAnnonces.map(annonce => (
                      <tr key={annonce.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="bg-primary bg-opacity-10 rounded p-2 me-3">
                              <Home size={20} className="text-primary" />
                            </div>
                            <div>
                              <strong className="d-block">{annonce.titre}</strong>
                              <small className="text-muted">{annonce.bien?.reference}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-info bg-opacity-10 text-info text-capitalize">
                            {annonce.type_transaction}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <Euro size={16} className="text-success me-1" />
                            <strong className="text-success">{annonce.bien?.prix?.toLocaleString()} €</strong>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <MapPin size={16} className="text-muted me-1" />
                            <span>{annonce.bien?.adresse?.ville} ({annonce.bien?.adresse?.code_postal})</span>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <Ruler size={16} className="text-muted me-1" />
                            <span>{annonce.bien?.surface} m²</span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${
                            annonce.statut === 'active' ? 'bg-success' : 
                            annonce.statut === 'En attente' ? 'bg-warning' : 'bg-danger'
                          }`}>
                            {annonce.statut}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <Eye size={16} className="text-muted me-1" />
                            <span>{annonce.nb_vue || 0}</span>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex justify-content-center">
                            <button 
                              className="btn btn-sm btn-outline-primary me-2 d-flex align-items-center"
                              title="Voir détails"
                              onClick={() => handleViewDetails(annonce)}
                            >
                              <Eye size={14} />
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-secondary me-2 d-flex align-items-center"
                              title="Modifier"
                              onClick={() => handleEdit(annonce)}
                            >
                              <Edit size={14} />
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-danger d-flex align-items-center"
                              title="Supprimer"
                              onClick={() => deleteAnnonce(annonce.id)}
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
              
              {totalPages > 1 && (
                <nav className="d-flex justify-content-center mt-4">
                  <ul className="pagination">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button 
                        className="page-link" 
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft size={16} />
                      </button>
                    </li>
                    
                    {[...Array(totalPages)].map((_, index) => (
                      <li key={index} className={`page-item ${currentPage === index + 1 ? 'active' : ''}`}>
                        <button 
                          className="page-link" 
                          onClick={() => paginate(index + 1)}
                        >
                          {index + 1}
                        </button>
                      </li>
                    ))}
                    
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button 
                        className="page-link" 
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </li>
                  </ul>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal de création/édition */}
      {showModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header bg-light">
                <h5 className="modal-title">
                  {editingAnnonce ? 'Modifier l\'annonce' : 'Créer une nouvelle annonce'}
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    setShowModal(false);
                    setEditingAnnonce(null);
                    resetForm();
                  }}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="card h-100">
                        <div className="card-header bg-light">
                          <h6 className="mb-0">Informations de l'annonce</h6>
                        </div>
                        <div className="card-body">
                          <div className="mb-3">
                            <label className="form-label">Titre de l'annonce *</label>
                            <input
                              type="text"
                              className={`form-control ${errors.titre ? 'is-invalid' : ''}`}
                              name="titre"
                              value={formData.titre}
                              onChange={handleInputChange}
                              onBlur={(e) => validateField('titre', e.target.value)}
                              required
                              placeholder="Ex: Belle maison avec jardin"
                              maxLength="100"
                            />
                            {errors.titre && <div className="invalid-feedback">{errors.titre}</div>}
                          </div>
                          <div className="mb-3">
                            <label className="form-label">Description de l'annonce *</label>
                            <textarea
                              className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                              name="description"
                              value={formData.description}
                              onChange={handleInputChange}
                              onBlur={(e) => validateField('description', e.target.value)}
                              rows="3"
                              required
                              placeholder="Décrivez votre annonce..."
                            ></textarea>
                            {errors.description && <div className="invalid-feedback">{errors.description}</div>}
                          </div>
                          <div className="row">
                            <div className="col-md-6">
                              <div className="mb-3">
                                <label className="form-label">Type de transaction *</label>
                                <select
                                  className="form-select"
                                  name="type_transaction"
                                  value={formData.type_transaction}
                                  onChange={handleInputChange}
                                >
                                  <option value="vente">Vente</option>
                                  <option value="location">Location</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="card h-100">
                        <div className="card-header bg-light">
                          <h6 className="mb-0">Informations du bien</h6>
                        </div>
                        <div className="card-body">
                          <div className="mb-3">
                            <label className="form-label">Description du bien *</label>
                            <textarea
                              className={`form-control ${errors.bien.description ? 'is-invalid' : ''}`}
                              name="description"
                              value={formData.bien.description}
                              onChange={(e) => handleInputChange(e, 'bien')}
                              onBlur={(e) => validateField('description', e.target.value, 'bien')}
                              rows="3"
                              required
                              placeholder="Décrivez en détail le bien..."
                            ></textarea>
                            {errors.bien.description && <div className="invalid-feedback">{errors.bien.description}</div>}
                          </div>
                          <div className="mb-3">
                            <label className="form-label">Adresse *</label>
                            <input
                              type="text"
                              className={`form-control ${errors.bien.adresse.adresse_immobilier ? 'is-invalid' : ''}`}
                              name="adresse_immobilier"
                              value={formData.bien.adresse.adresse_immobilier}
                              onChange={(e) => handleInputChange(e, 'bien', 'adresse')}
                              onBlur={(e) => validateField('adresse_immobilier', e.target.value, 'bien', 'adresse')}
                              required
                              placeholder="Numéro et nom de rue"
                            />
                            {errors.bien.adresse.adresse_immobilier && <div className="invalid-feedback">{errors.bien.adresse.adresse_immobilier}</div>}
                          </div>
                          <div className="row">
                            <div className="col-md-4">
                              <div className="mb-3">
                                <label className="form-label">Code postal *</label>
                                <input
                                  type="text"
                                  className={`form-control ${errors.bien.adresse.code_postal ? 'is-invalid' : ''}`}
                                  name="code_postal"
                                  value={formData.bien.adresse.code_postal}
                                  onChange={(e) => handleInputChange(e, 'bien', 'adresse')}
                                  onBlur={(e) => validateField('code_postal', e.target.value, 'bien', 'adresse')}
                                  required
                                  maxLength="5"
                                  pattern="[0-9]{5}"
                                  title="5 chiffres requis"
                                />
                                {errors.bien.adresse.code_postal && <div className="invalid-feedback">{errors.bien.adresse.code_postal}</div>}
                              </div>
                            </div>
                            <div className="col-md-8">
                              <div className="mb-3">
                                <label className="form-label">Ville *</label>
                                <input
                                  type="text"
                                  className={`form-control ${errors.bien.adresse.ville ? 'is-invalid' : ''}`}
                                  name="ville"
                                  value={formData.bien.adresse.ville}
                                  onChange={(e) => handleInputChange(e, 'bien', 'adresse')}
                                  onBlur={(e) => validateField('ville', e.target.value, 'bien', 'adresse')}
                                  required
                                  pattern="[a-zA-ZÀ-ÿ\s\-']+"
                                  title="Lettres, espaces, traits d'union et apostrophes seulement"
                                />
                                {errors.bien.adresse.ville && <div className="invalid-feedback">{errors.bien.adresse.ville}</div>}
                              </div>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6">
                              <div className="mb-3">
                                <label className="form-label">Surface (m²) *</label>
                                <div className="input-group">
                                  <span className="input-group-text">
                                    <Ruler size={16} />
                                  </span>
                                  <input
                                    type="number"
                                    className={`form-control ${errors.bien.surface ? 'is-invalid' : ''}`}
                                    name="surface"
                                    value={formData.bien.surface}
                                    onChange={(e) => handleInputChange(e, 'bien')}
                                    onBlur={(e) => validateField('surface', e.target.value, 'bien')}
                                    required
                                    min="1"
                                    max="10000"
                                    step="0.01"
                                  />
                                  {errors.bien.surface && <div className="invalid-feedback">{errors.bien.surface}</div>}
                                </div>
                              </div>
                            </div>
                            <div className="col-md-6">
                              <div className="mb-3">
                                <label className="form-label">Nombre de pièces *</label>
                                <input
                                  type="number"
                                  className={`form-control ${errors.bien.nb_pieces ? 'is-invalid' : ''}`}
                                  name="nb_pieces"
                                  value={formData.bien.nb_pieces}
                                  onChange={(e) => handleInputChange(e, 'bien')}
                                  onBlur={(e) => validateField('nb_pieces', e.target.value, 'bien')}
                                  required
                                  min="1"
                                  max="50"
                                />
                                {errors.bien.nb_pieces && <div className="invalid-feedback">{errors.bien.nb_pieces}</div>}
                              </div>
                            </div>
                          </div>
                          <div className="mb-3">
                            <label className="form-label">Prix (€) *</label>
                            <div className="input-group">
                              <span className="input-group-text">
                                <Euro size={16} />
                              </span>
                              <input
                                type="number"
                                className={`form-control ${errors.bien.prix ? 'is-invalid' : ''}`}
                                name="prix"
                                value={formData.bien.prix}
                                onChange={(e) => handleInputChange(e, 'bien')}
                                onBlur={(e) => validateField('prix', e.target.value, 'bien')}
                                required
                                min="1"
                                max="100000000"
                                step="0.01"
                              />
                              {errors.bien.prix && <div className="invalid-feedback">{errors.bien.prix}</div>}
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6">
                              <div className="mb-3">
                                <label className="form-label">Type de bien *</label>
                                <select
                                  className="form-select"
                                  name="type_bien"
                                  value={formData.bien.type_bien}
                                  onChange={(e) => handleInputChange(e, 'bien')}
                                >
                                  <option value="Maison">Maison</option>
                                  <option value="Appartement">Appartement</option>
                                  <option value="Terrain">Terrain</option>
                                  <option value="Local">Local commercial</option>
                                </select>
                              </div>
                            </div>
                            <div className="col-md-6">
                              <div className="mb-3">
                                <label className="form-label">Classe énergétique</label>
                                <select
                                  className="form-select"
                                  name="classe_energetique"
                                  value={formData.bien.classe_energetique}
                                  onChange={(e) => handleInputChange(e, 'bien')}
                                >
                                  <option value="A">A</option>
                                  <option value="B">B</option>
                                  <option value="C">C</option>
                                  <option value="D">D</option>
                                  <option value="E">E</option>
                                  <option value="F">F</option>
                                  <option value="G">G</option>
                                </select>
                              </div>
                            </div>
                          </div>
                          <div className="mb-3">
                            <label className="form-label">Date de construction</label>
                            <div className="input-group">
                              <span className="input-group-text">
                                <Calendar size={16} />
                              </span>
                              <input
                                type="date"
                                className={`form-control ${errors.bien.date_construction ? 'is-invalid' : ''}`}
                                name="date_construction"
                                value={formData.bien.date_construction}
                                onChange={(e) => handleInputChange(e, 'bien')}
                                onBlur={(e) => validateField('date_construction', e.target.value, 'bien')}
                                max={new Date().toISOString().split('T')[0]}
                              />
                              {errors.bien.date_construction && <div className="invalid-feedback">{errors.bien.date_construction}</div>}
                            </div>
                          </div>
                          <div className="mb-3">
                            <label className="form-label">Référence</label>
                            <div className="input-group">
                              <span className="input-group-text">
                                <Hash size={16} />
                              </span>
                              <input
                                type="text"
                                className="form-control"
                                name="reference"
                                value={formData.bien.reference}
                                onChange={(e) => handleInputChange(e, 'bien')}
                                placeholder="Référence interne"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="card mt-4">
                    <div className="card-header bg-light d-flex justify-content-between align-items-center">
                      <h6 className="mb-0">Photos du bien</h6>
                      <div>
                        <input
                          type="file"
                          id="photo-upload"
                          multiple
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="d-none"
                        />
                        <label htmlFor="photo-upload" className="btn btn-sm btn-primary mb-0">
                          <Upload size={16} className="me-1" />
                          Ajouter des photos
                        </label>
                      </div>
                    </div>
                    <div className="card-body">
                      {photoPreviews.length === 0 ? (
                        <div className="text-center py-4 text-muted">
                          <Image size={48} className="mb-2" />
                          <p>Aucune photo ajoutée</p>
                        </div>
                      ) : (
                        <div className="row">
                          {photoPreviews.map((photo, index) => (
                            <div key={photo.id} className="col-md-3 mb-3">
                              <div className="card h-100">
                                <div className="position-relative">
                                  <img 
                                    src={photo.isExisting ? `http://localhost:8000${photo.url}` : photo.url}
                                    alt={`Preview ${index}`} 
                                    className="card-img-top" 
                                    style={{ height: '150px', objectFit: 'cover' }}
                                  />
                                  <div className="position-absolute top-0 start-0 m-1">
                                    <span className="badge bg-dark">#{photo.ordre}</span>
                                  </div>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1"
                                    onClick={() => removePhoto(index, photo.isExisting)}
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                                <div className="card-body">
                                  <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    placeholder="Légende de la photo"
                                    value={photo.legende}
                                    onChange={(e) => updatePhotoLegende(index, e.target.value)}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => {
                      setShowModal(false);
                      setEditingAnnonce(null);
                      resetForm();
                    }}
                  >
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingAnnonce ? 'Modifier' : 'Créer'} l'annonce
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de détails de l'annonce */}
      {showDetailModal && selectedAnnonce && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header bg-light">
                <h5 className="modal-title">Détails de l'annonce</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    setShowDetailModal(false);
                    setSelectedAnnonce(null);
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row mb-4">
                  <div className="col-md-8">
                    <h4 className="text-primary">{selectedAnnonce.titre}</h4>
                    <div className="d-flex align-items-center text-muted mb-2">
                      <MapPin size={16} className="me-1" />
                      <span>
                        {selectedAnnonce.bien.adresse.adresse_immobilier}, 
                        {selectedAnnonce.bien.adresse.code_postal} {selectedAnnonce.bien.adresse.ville}
                      </span>
                    </div>
                    <div className="d-flex align-items-center">
                      <span className={`badge ${
                        selectedAnnonce.statut === 'Confirmier' ? 'bg-success' : 
                        selectedAnnonce.statut === 'En attente' ? 'bg-warning' : 'bg-secondary'
                      } me-2`}>
                        {selectedAnnonce.statut}
                      </span>
                      <span className="badge bg-info bg-opacity-10 text-info text-capitalize">
                        {selectedAnnonce.type_transaction}
                      </span>
                    </div>
                  </div>
                  <div className="col-md-4 text-end">
                    <h3 className="text-success mb-0">
                      {selectedAnnonce.bien.prix.toLocaleString()} €
                    </h3>
                    <small className="text-muted">
                      {selectedAnnonce.type_transaction === 'location' ? 'par mois' : 'prix de vente'}
                    </small>
                  </div>
                </div>

                <div className="row mb-4">
                  <div className="col-12">
                    <h6 className="border-bottom pb-2">Description</h6>
                    <p className="mb-0">{selectedAnnonce.description}</p>
                  </div>
                </div>

                <div className="row mb-4">
                  <div className="col-md-6">
                    <h6 className="border-bottom pb-2">Caractéristiques du bien</h6>
                    <div className="row">
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <Ruler size={16} className="text-muted me-2" />
                          <div>
                            <div className="fw-semibold">Surface</div>
                            <div>{selectedAnnonce.bien.surface} m²</div>
                          </div>
                        </div>
                      </div>
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <Bed size={16} className="text-muted me-2" />
                          <div>
                            <div className="fw-semibold">Pièces</div>
                            <div>{selectedAnnonce.bien.nb_pieces}</div>
                          </div>
                        </div>
                      </div>
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <Layers size={16} className="text-muted me-2" />
                          <div>
                            <div className="fw-semibold">Type</div>
                            <div>{selectedAnnonce.bien.type_bien}</div>
                          </div>
                        </div>
                      </div>
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <Calendar size={16} className="text-muted me-2" />
                          <div>
                            <div className="fw-semibold">Construction</div>
                            <div>{selectedAnnonce.bien.date_construction || 'Non spécifiée'}</div>
                          </div>
                        </div>
                      </div>
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <div className="bg-success bg-opacity-10 rounded p-1 me-2">
                            <div className="text-success fw-bold">{selectedAnnonce.bien.classe_energetique}</div>
                          </div>
                          <div>
                            <div className="fw-semibold">Classe énergétique</div>
                          </div>
                        </div>
                      </div>
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <Hash size={16} className="text-muted me-2" />
                          <div>
                            <div className="fw-semibold">Référence</div>
                            <div>{selectedAnnonce.bien.reference}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <h6 className="border-bottom pb-2">Statistiques</h6>
                    <div className="row">
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <Eye size={16} className="text-muted me-2" />
                          <div>
                            <div className="fw-semibold">Vues</div>
                            <div>{selectedAnnonce.nb_vue || 0}</div>
                          </div>
                        </div>
                      </div>
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <User size={16} className="text-muted me-2" />
                          <div>
                            <div className="fw-semibold">Favoris</div>
                            <div>{selectedAnnonce.nb_favoris || 0}</div>
                          </div>
                        </div>
                      </div>
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <Clock size={16} className="text-muted me-2" />
                          <div>
                            <div className="fw-semibold">Créée le</div>
                            <div>{new Date(selectedAnnonce.cree_le).toLocaleDateString()}</div>
                          </div>
                        </div>
                      </div>
                      <div className="col-6 mb-2">
                        <div className="d-flex align-items-center">
                          <Clock size={16} className="text-muted me-2" />
                          <div>
                            <div className="fw-semibold">Modifiée le</div>
                            <div>{new Date(selectedAnnonce.maj_le).toLocaleDateString()}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedAnnonce.bien.photos && selectedAnnonce.bien.photos.length > 0 && (
                  <div className="row">
                    <div className="col-12">
                      <h6 className="border-bottom pb-2">Photos</h6>
                      <div className="row">
                        {selectedAnnonce.bien.photos.map((photo, index) => (
                          <div key={index} className="col-md-4 mb-3">
                            <img 
                              src={`http://localhost:8000${photo.url}`}
                              alt={`Photo ${index + 1}`}
                              className="img-fluid rounded text-center"
                              style={{ height: '120px', width: '120px', objectFit: 'cover' }}
                            />
                            {photo.legende && (
                              <small className="text-muted d-block mt-1">{photo.legende}</small>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                    setShowDetailModal(false);
                    setSelectedAnnonce(null);
                  }}
                >
                  Fermer
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary"
                  onClick={() => {
                    setShowDetailModal(false);
                    handleEdit(selectedAnnonce);
                  }}
                >
                  Modifier l'annonce
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnonceManager;