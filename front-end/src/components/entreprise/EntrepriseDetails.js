import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from '../NavBar';
import { Star, StarFill, Pencil, Trash, X, Check } from 'react-bootstrap-icons';

const EntrepriseDetail = () => {
  const { id } = useParams();
  const [isFollowing, setIsFollowing] = useState(false);
  const [entreprise, setEntreprise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAvisForm, setShowAvisForm] = useState(false);
  const [note, setNote] = useState(0);
  const [commentaire, setCommentaire] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [hasUserReviewed, setHasUserReviewed] = useState(false);
  const [userAvis, setUserAvis] = useState(null);
  const [editingAvis, setEditingAvis] = useState(null);
  const [avisList, setAvisList] = useState([]);
  
  const storedUser = sessionStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const isClient = user && user.roles.includes('client'); // Vérifier si l'utilisateur est un client


  useEffect(() => {
    const fetchEntreprise = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:8000/entreprise/${id}/`);
        setEntreprise(response.data);
        
        // Charger les avis de l'entreprise
        await fetchAvisEntreprise(response.data.id);
        
        if (user && isClient) {
          try {
            // Vérifier si l'utilisateur suit déjà l'entreprise
            const checkResponse = await axios.get(
              "http://localhost:8000/checkSuivi/",
              { params: { client: user.id, entreprise: response.data.id } }
            );
            setIsFollowing(checkResponse.data.msg === "true");
            
            // Vérifier si l'utilisateur a déjà donné un avis
            const avisCheck = await axios.get('http://localhost:8000/checkAvis/', {
              params: { client: user.id, entreprise: response.data.id }
            });
            
            setHasUserReviewed(avisCheck.data.exists);
            if (avisCheck.data.exists && avisCheck.data) {
              setUserAvis(avisCheck.data.data);
            }
          } catch (err) {
            console.error("Error checking follow status or review:", err);
          }
        }
      } catch (err) {
        console.error("Erreur:", err);
        setError("Erreur lors du chargement de l'entreprise");
      } finally {
        setLoading(false);
      }
    };

    fetchEntreprise();
  }, [id]);

  const fetchAvisEntreprise = async (entrepriseId) => {
    try {
      const response = await axios.get('http://localhost:8000/avis/entreprise/', {
        params: { entreprise: entrepriseId }
      });
      setAvisList(response.data);
    } catch (err) {
      console.error("Erreur lors du chargement des avis:", err);
    }
  };

  const handleRatingChange = (rating) => {
    setNote(rating);
  };

  const startEditAvis = (avis) => {
    console.log(avis);
    console.log(userAvis);
    setEditingAvis(avis);
    setNote(avis.note);
    setCommentaire(avis.commentaire);
    setShowAvisForm(true);
  };

  const cancelEdit = () => {
    setEditingAvis(null);
    setShowAvisForm(false);
    setNote(0);
    setCommentaire('');
  };

  // Fonction pour formater le numéro de téléphone
  const formatPhoneNumber = (phone) => {
    if (!phone) return 'Non renseigné';
    
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return cleaned.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
    }
    return phone;
  };

  // Fonction pour afficher les étoiles de notation
  const renderStars = (rating, interactive = false, onChange = null) => {
    if (rating === null || rating === undefined) {
      return <span className="text-muted">Aucune note</span>;
    }

    return (
      <div className="d-flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <span 
            key={star} 
            className={`star ${interactive ? 'interactive' : ''} ${star <= rating ? 'text-warning' : 'text-muted'}`}
            onClick={() => interactive && onChange && onChange(star)}
            style={{ 
              cursor: interactive ? 'pointer' : 'default', 
              fontSize: interactive ? '1.8rem' : '1.2rem',
              marginRight: '0.1rem'
            }}
          >
            {star <= rating ? <StarFill /> : <Star />}
          </span>
        ))}
      </div>
    );
  };

  const handleFollow = async () => {
    if (!user) {
      toast.info("Veuillez vous connecter pour suivre une entreprise");
      return;
    }

    if (!isClient) {
      toast.info("Seuls les clients peuvent suivre une entreprise");
      return;
    }

    try {
      if (isFollowing) {
        await axios.delete("http://localhost:8000/suivre/", {
          data: { client: user.id, entreprise: entreprise.id }
        });
        setIsFollowing(false);
        toast.success("Vous ne suivez plus cette entreprise");
      } else {
        await axios.post("http://localhost:8000/suivre/", {
          client: user.id,
          entreprise: entreprise.id
        });
        setIsFollowing(true);
        toast.success("Vous suivez maintenant cette entreprise");
      }
    } catch (err) {
      console.error("Error following/unfollowing:", err);
      toast.error("Une erreur s'est produite");
    }
  };

  const handleSubmitAvis = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.info("Veuillez vous connecter pour donner un avis");
      return;
    }

    if (!isClient) {
      toast.info("Seuls les clients peuvent donner un avis");
      return;
    }
    
    if (note === 0) {
      toast.error("Veuillez sélectionner une note");
      return;
    }
    
    if (!commentaire.trim()) {
      toast.error("Veuillez écrire un commentaire");
      return;
    }
    
    setSubmitting(true);
    
    try {
      if (editingAvis) {
        // Modification d'un avis existant
        const response = await axios.put(`http://localhost:8000/avis/`, {
          id : editingAvis.id,
          entreprise_id : editingAvis.entreprise.id,
          note: note,
          commentaire: commentaire.trim()
        });
        setUserAvis(response.data)
        toast.success("Votre avis a été modifié avec succès !");
      } else {
        // Création d'un nouvel avis
        const response = await axios.post('http://localhost:8000/avis/', {
          client_id: user.id,
          entreprise_id: entreprise.id,
          note: note,
          commentaire: commentaire.trim()
        });
        setUserAvis(response.data)
        toast.success("Votre avis a été publié avec succès !");
      }
      
      setShowAvisForm(false);
      setNote(0);
      setCommentaire('');
      setEditingAvis(null);
      setHasUserReviewed(true);
      
      // Recharger les avis
      await fetchAvisEntreprise(entreprise.id);
      
      // Recharger l'avis utilisateur
      if (user) {
        const avisCheck = await axios.get('http://localhost:8000/checkAvis/', {
          params: { client: user.id, entreprise: entreprise.id }
        });
        
        if (avisCheck.data.exists && avisCheck.data.avis) {
          setUserAvis(avisCheck.data.data);
        }
      }
      
      // Mettre à jour la note moyenne de l'entreprise
      const response = await axios.get(`http://localhost:8000/entreprise/${id}/`);
      setEntreprise(response.data);
      
    } catch (err) {
      console.error("Erreur lors de l'ajout/modification de l'avis:", err);
      if (err.response?.status === 400) {
        toast.error("Vous avez déjà donné un avis pour cette entreprise");
        setHasUserReviewed(true);
      } else {
        toast.error("Une erreur s'est produite lors de la publication de votre avis");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAvis = async (avisId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet avis ?")) {
      return;
    }
    
    try {
      await axios.delete(`http://localhost:8000/avis/`,{
        params : {
          id : avisId,
          entreprise_id : entreprise.id
        }
      });
      
      toast.success("Votre avis a été supprimé avec succès !");
      
      // Réinitialiser les états
      setHasUserReviewed(false);
      setUserAvis(null);
      
      // Recharger les avis
      await fetchAvisEntreprise(entreprise.id);
      
      // Mettre à jour la note moyenne de l'entreprise
      const response = await axios.get(`http://localhost:8000/entreprise/${id}/`);
      setEntreprise(response.data);
      
    } catch (err) {
      console.error("Erreur lors de la suppression de l'avis:", err);
      toast.error("Une erreur s'est produite lors de la suppression de votre avis");
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
            <p className="mt-3">Chargement des détails de l'entreprise...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="container my-5">
          <div className="alert alert-danger text-center" role="alert">
            {error}
          </div>
          <div className="text-center mt-3">
            <Link to="/entreprise" className="btn btn-primary">
              <i className="bi bi-arrow-left me-2"></i>Retour à la liste
            </Link>
          </div>
        </div>
      </>
    );
  }

  if (!entreprise) {
    return (
      <>
        <Navbar />
        <div className="container my-5">
          <div className="alert alert-warning text-center" role="alert">
            Entreprise non trouvée
          </div>
          <div className="text-center mt-3">
            <Link to="/entreprise" className="btn btn-primary">
              <i className="bi bi-arrow-left me-2"></i>Retour à la liste
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container my-5">
        <ToastContainer position="top-right" autoClose={3000} />
        
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/entreprise" className="text-decoration-none">Entreprises</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">{entreprise.nom_entreprise}</li>
          </ol>
        </nav>

        {/* En-tête */}
        <div className="row mb-4">
          <div className="col-md-8">
            <div className="d-flex align-items-center">
              <div className="bg-primary text-white rounded d-flex align-items-center justify-content-center me-4"
                   style={{ width: '80px', height: '80px', fontSize: '2rem' }}>
                {entreprise.nom_entreprise.charAt(0)}
              </div>
              <div>
                <h1 className="mb-1">{entreprise.nom_entreprise}</h1>
                <div className="d-flex align-items-center">
                  {renderStars(entreprise.avisMoyen || 0)}
                  <span className="ms-3 text-muted">({avisList.length} avis)</span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4 text-md-end">
            <div className="d-flex flex-md-column gap-2 justify-content-md-end">
              <button 
                className={`btn w-100 mb-2 ${isFollowing ? 'btn-outline-primary' : 'btn-primary'}`} 
                onClick={handleFollow}
                disabled={!user || !isClient}
              >
                {!user ? (
                  <>
                    <i className="bi bi-person me-2"></i>
                    Connectez-vous pour suivre
                  </>
                ) : isFollowing ? (
                  <>
                    <i className="bi bi-check me-2"></i>
                    Suivi
                  </>
                ) : (
                  <>
                    <i className="bi bi-plus me-2"></i>
                    Suivre cette entreprise
                  </>
                )}
              </button>
              {user && isClient  && hasUserReviewed && !showAvisForm && (
                <button className="btn btn-outline-info w-100" onClick={() => startEditAvis(userAvis)}>
                  <Pencil size={16} className="me-2" />
                  Modifier mon avis
                </button>
              )}
              {user && isClient && !hasUserReviewed && (
                <button className="btn btn-outline-success w-100" onClick={() => setShowAvisForm(true)}>
                  <i className="bi bi-pencil me-2"></i>Donner un avis
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-8">
            {/* Informations sur l'entrepreneur */}
            {entreprise.entrepreneur && (
              <div className="card mb-4">
                <div className="card-header bg-light">
                  <h5 className="card-title mb-0">Responsable</h5>
                </div>
                <div className="card-body">
                  <div className="d-flex align-items-center">
                    <div className="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center me-3"
                         style={{ width: '50px', height: '50px', fontSize: '1.2rem' }}>
                      {entreprise.entrepreneur.prenom.charAt(0)}{entreprise.entrepreneur.nom.charAt(0)}
                    </div>
                    <div>
                      <h6 className="mb-0">{entreprise.entrepreneur.prenom} {entreprise.entrepreneur.nom}</h6>
                      <p className="mb-0 text-muted">{entreprise.entrepreneur.email}</p>
                      <p className="mb-0">
                        <i className="bi bi-telephone me-1 text-muted"></i>
                        {formatPhoneNumber(entreprise.entrepreneur.telephone)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Statistiques */}
            <div className="card mb-4">
              <div className="card-header bg-light">
                <h5 className="card-title mb-0">Statistiques</h5>
              </div>
              <div className="card-body">
                <div className="row text-center">
                  <div className="col-4">
                    <div className="fw-bold text-primary fs-3">{entreprise.nb_suivre || 0}</div>
                    <div className="text-muted">Abonnés</div>
                  </div>
                  <div className="col-4">
                    <div className="fw-bold text-primary fs-3">{entreprise.nb_annonce || 0}</div>
                    <div className="text-muted">Annonces</div>
                  </div>
                  <div className="col-4">
                    <div className="fw-bold text-primary fs-3">
                      {entreprise.avisMoyen !== null ? entreprise.avisMoyen.toFixed(1) : "N/A"}
                    </div>
                    <div className="text-muted">Note moyenne</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Formulaire d'avis */}
            {showAvisForm && (
              <div className="card mb-4">
                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                  <h5 className="card-title mb-0">
                    {editingAvis ? 'Modifier votre avis' : 'Donner votre avis'}
                  </h5>
                  <button 
                    type="button" 
                    className="btn-close" 
                    onClick={cancelEdit}
                    aria-label="Fermer"
                  ></button>
                </div>
                <div className="card-body">
                  <form onSubmit={handleSubmitAvis}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Note</label>
                      <div>
                        {renderStars(note, true, handleRatingChange)}
                        <div className="text-muted mt-1">{note}/5</div>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label htmlFor="commentaire" className="form-label fw-semibold">Commentaire</label>
                      <textarea
                        id="commentaire"
                        className="form-control"
                        rows="4"
                        value={commentaire}
                        onChange={(e) => setCommentaire(e.target.value)}
                        placeholder="Partagez votre expérience avec cette entreprise..."
                        required
                      ></textarea>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={cancelEdit}
                        disabled={submitting}
                      >
                        <X size={16} className="me-1" />
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            {editingAvis ? 'Modification...' : 'Publication...'}
                          </>
                        ) : (
                          <>
                            <Check size={16} className="me-1" />
                            {editingAvis ? 'Modifier mon avis' : 'Publier mon avis'}
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Liste des avis */}
            {avisList.length > 0 ? (
              <div className="card">
                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                  <h5 className="card-title mb-0">Avis des clients ({avisList.length})</h5>
                </div>
                <div className="card-body">
          {avisList.map((avis) => (
  <div key={avis.id} className="border-bottom pb-3 mb-3 position-relative">
    <div className="d-flex justify-content-between align-items-center mb-2">
      <div className="d-flex align-items-center">
        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3"
             style={{ width: '40px', height: '40px', fontSize: '0.9rem' }}>
          {avis.client?.prenom?.charAt(0) || 'U'}{avis.client?.nom?.charAt(0) || 'S'}
        </div>
        <div>
          <strong>{avis.client?.prenom || 'Utilisateur'} {avis.client?.nom?.charAt(0) || ''}.</strong>
          {user && user.id === avis.client?.id && (
            <span className="badge bg-info ms-2">Vous</span>
          )}
        </div>
      </div>
      
      <div className="d-flex align-items-center">
        <div className="me-2">{renderStars(avis.note)}</div>
        
        {/* Boutons d'action pour l'avis de l'utilisateur connecté */}
        {user && user.id === avis.client?.id && (
          <div className="btn-group btn-group-sm">
            <button
              className="btn btn-outline-primary"
              onClick={() => startEditAvis(avis)}
              title="Modifier cet avis"
            >
              <Pencil size={14} />
            </button>
            <button
              className="btn btn-outline-danger"
              onClick={() => handleDeleteAvis(avis.id)}
              title="Supprimer cet avis"
            >
              <Trash size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
    
    <p className="card-text mb-2">{avis.commentaire}</p>
    <small className="text-muted">
      {new Date(avis.date_avis).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })}
      {avis.date_modification && avis.date_modification !== avis.date_avis && (
        <span className="ms-2">(modifié)</span>
      )}
    </small>
  </div>
))}
                </div>
              </div>
            ) : (
              <div className="card">
                <div className="card-body text-center py-5">
                  <i className="bi bi-chat-quote display-4 text-muted"></i>
                  <p className="text-muted mt-3">Aucun avis pour cette entreprise pour le moment.</p>
                  {user && !hasUserReviewed && !showAvisForm && (
                    <button className="btn btn-primary mt-2" onClick={() => setShowAvisForm(true)}>
                      <i className="bi bi-pencil me-2"></i>Soyez le premier à donner votre avis
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="col-lg-4">
            {/* Coordonnées */}
            <div className="card mb-4">
              <div className="card-header bg-light">
                <h5 className="card-title mb-0">Coordonnées</h5>
              </div>
              <div className="card-body">
                <p>
                  <i className="bi bi-geo-alt me-2 text-muted"></i>
                  {entreprise.adresse}<br />
                  {entreprise.code_postal} {entreprise.ville}
                </p>
                <p>
                  <i className="bi bi-envelope me-2 text-muted"></i>
                  <a href={`mailto:${entreprise.email_contact}`} className="text-decoration-none">
                    {entreprise.email_contact}
                  </a>
                </p>
                <p>
                  <i className="bi bi-telephone me-2 text-muted"></i>
                  <a href={`tel:${entreprise.telephone}`} className="text-decoration-none">
                    {formatPhoneNumber(entreprise.telephone)}
                  </a>
                </p>
              </div>
            </div>

            {/* Dates */}
            <div className="card mb-4">
              <div className="card-header bg-light">
                <h5 className="card-title mb-0">Informations</h5>
              </div>
              <div className="card-body">
                <p className="mb-2">
                  <strong>Créée le:</strong><br />
                  {new Date(entreprise.cree_le).toLocaleDateString('fr-FR', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
                <p className="mb-0">
                  <strong>Dernière mise à jour:</strong><br />
                  {new Date(entreprise.maj_le).toLocaleDateString('fr-FR', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>

            {/* Appel à l'action pour avis */}
            {user && isClient && !hasUserReviewed && !showAvisForm && (
              <div className="card mb-4 border-primary">
                <div className="card-body text-center">
                  <i className="bi bi-chat-dots text-primary fs-1"></i>
                  <h6 className="mt-2">Partagez votre expérience</h6>
                  <p className="text-muted small">
                    Votre avis aide d'autres clients à faire le bon choix
                  </p>
                  <button className="btn btn-primary mt-2" onClick={() => setShowAvisForm(true)}>
                    <i className="bi bi-pencil me-2"></i>Donner mon avis
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Ajout des icônes Bootstrap Icons */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" />
        <Link to="/entreprise" className="btn btn-outline-primary mt-2">
            <i className="bi bi-arrow-left me-2"></i>Retour
          </Link>
      </div>
    </>
  );
};

export default EntrepriseDetail;