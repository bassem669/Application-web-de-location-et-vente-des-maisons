import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../NavBar";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Heart, HeartFill, Star, StarFill } from 'react-bootstrap-icons';

const DetailsAnnonce = () => {
  const [editingAvis, setEditingAvis] = useState(null);
  const { id } = useParams();
  const [annonce, setAnnonce] = useState(null);
  const [entreprise, setEntreprise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState(null);
  const [favoriteLists, setFavoriteLists] = useState([]);
  const [showAddToListModal, setShowAddToListModal] = useState(false);
  const [selectedList, setSelectedList] = useState('');
  const [userAvis, setUserAvis] = useState(null);
  const [newListName, setNewListName] = useState("");
  const [isClient, setIsClient] = useState(false);
  const [showCreateListOption, setShowCreateListOption] = useState(false);  
  const storedUser = sessionStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const userId = user ? user.id : null;
  const userType = user ? user.roles.includes('client') : null;
  const [montantError, setMontantError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [commentaireError, setCommentaireError] = useState("");
  // États pour la fonctionnalité de demande
  const [message, setMessage] = useState("");
  const [montant_proposee, setMontant_proposee] = useState("");
  const [showDemandeModal, setShowDemandeModal] = useState(false);
  const [sendingDemande, setSendingDemande] = useState(false);

  // États pour la fonctionnalité d'avis
  const [showAvisModal, setShowAvisModal] = useState(false);
  const [avisList, setAvisList] = useState([]);
  const [newAvis, setNewAvis] = useState({
    note: 0,
    commentaire: "",
    entreprise_id: null,
    client_id: userId
  });
  const [sendingAvis, setSendingAvis] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [userHasReviewed, setUserHasReviewed] = useState(false);

  useEffect(() => {
    setIsClient(userType);
    const fetchDetails = async () => {
      try {
        const resAnnonce = await axios.get(`http://localhost:8000/annonce/${id}/`);
        setAnnonce(resAnnonce.data);

        if (resAnnonce.data.entreprise) {
          const resEntreprise = await axios.get(
            `http://localhost:8000/entreprise/${resAnnonce.data.entreprise}/`
          );
          setEntreprise(resEntreprise.data);
          setNewAvis(prev => ({ ...prev, entreprise_id: resEntreprise.data.id }));

          // Check if user is already following this company
          if (userId) {
            try {
              const checkResponse = await axios.get(
                "http://localhost:8000/checkSuivi/",
                { params: { client: userId, entreprise: resAnnonce.data.entreprise } }
              );
              setIsFollowing(checkResponse.data.msg === "true");
              
              // Vérifier si l'annonce est déjà en favoris
              checkIfFavorite();
              
              // Charger les listes de favoris
              fetchFavoriteLists();
              
              // Charger les avis de l'entreprise
              fetchAvisEntreprise(resAnnonce.data.entreprise);
              
              // Vérifier si l'utilisateur a déjà noté cette entreprise
              checkUserReview(resAnnonce.data.entreprise);
            } catch (err) {
              console.error("Error checking follow status:", err);
            }
          } else {
            // Charger les avis de l'entreprise même si l'utilisateur n'est pas connecté
            fetchAvisEntreprise(resAnnonce.data.entreprise);
          }
        }
      } catch (err) {
        setError("Erreur lors du chargement de l'annonce.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id, userId, userType]);

  const validateMontant = (value) => {
    if (!value) {
      setMontantError("Le montant est requis");
      return false;
    }
    if (isNaN(value) || parseFloat(value) <= 0) {
      setMontantError("Veuillez saisir un montant valide");
      return false;
    }
    if (annonce && annonce.bien?.prix) {
      const prixAnnonce = parseFloat(annonce.bien.prix);
      const montantPropose = parseFloat(value);
      if (montantPropose > prixAnnonce * 2) {
        setMontantError("Le montant proposé semble trop élevé");
        return false;
      }
    }
    setMontantError("");
    return true;
  };

  const validateMessage = (value) => {
    if (!value.trim()) {
      setMessageError("Le message est requis");
      return false;
    }
    if (value.trim().length < 10) {
      setMessageError("Le message doit contenir au moins 10 caractères");
      return false;
    }
    if (value.trim().length > 1000) {
      setMessageError("Le message ne doit pas dépasser 1000 caractères");
      return false;
    }
    setMessageError("");
    return true;
  };

  const validateCommentaire = (value) => {
    if (!value.trim()) {
      setCommentaireError("Le commentaire est requis");
      return false;
    }
    if (value.trim().length < 10) {
      setCommentaireError("Le commentaire doit contenir au moins 10 caractères");
      return false;
    }
    if (value.trim().length > 500) {
      setCommentaireError("Le commentaire ne doit pas dépasser 500 caractères");
      return false;
    }
    setCommentaireError("");
    return true;
  };

  const validateNewListName = (value) => {
    if (!value.trim()) {
      return "Le nom de la liste est requis";
    }
    if (value.trim().length < 3) {
      return "Le nom doit contenir au moins 3 caractères";
    }
    if (value.trim().length > 50) {
      return "Le nom ne doit pas dépasser 50 caractères";
    }
    return "";
  };

  // Charger les avis de l'entreprise
  const fetchAvisEntreprise = async (entrepriseId) => {
    try {
      const response = await axios.get('http://localhost:8000/avis/entreprise/', {
        params: { entreprise: entrepriseId }
      });
      setAvisList(response.data);
      
      // Calculer la note moyenne
      if (response.data.length > 0) {
        const total = response.data.reduce((sum, avis) => sum + avis.note, 0);
        setAverageRating(total / response.data.length);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des avis:", err);
    }
  };

  // Vérifier si l'utilisateur a déjà noté cette entreprise
  const checkUserReview = async (entrepriseId) => {
    if (!userId) return;
    try {
      const response = await axios.get('http://localhost:8000/avis/client/', {
        params: { entreprise: entrepriseId, client: userId }
      });
      const hasReview = response.data.id ? true : false;
      setUserHasReviewed(hasReview);
      if (hasReview) {
        const userReview = response.data;

        setUserAvis(userReview);
        setNewAvis({
          note: userReview.note,
          commentaire: userReview.commentaire,
          entreprise_id: entrepriseId,
          client_id: userId
        });
      }
    } catch (err) {
      console.error("Erreur lors de la vérification de l'avis utilisateur:", err);
    }
  };

  const openEditAvisModal = () => {
    if (userAvis) {
      setEditingAvis(userAvis);
      setNewAvis({
        note: userAvis.note,
        commentaire: userAvis.commentaire,
        entreprise_id: userAvis.entreprise.id,
        client_id: userId
      });
      setShowAvisModal(true);
    }
  };

  const closeAvisModal = () => {
    setShowAvisModal(false);
    setEditingAvis(null);
    if (!userHasReviewed) {
      setNewAvis({
        note: 0,
        commentaire: "",
        entreprise_id: entreprise.id,
        client_id: userId
      });
    }
  };

  // Vérifier si l'annonce est déjà en favoris
  const checkIfFavorite = async () => {
    if (!userId) return;
    try {
      const response = await axios.get('http://localhost:8000/liste-favoris/', {
        params: { client: userId }
      });
      
      for (const liste of response.data) {
        try {
          const favorisResponse = await axios.get('http://localhost:8000/favoris/', {
            params: { liste: liste.id }
          });
          const isFav = favorisResponse.data.some(fav => fav.annonce === parseInt(id));
          if (isFav) {
            setIsFavorite(true);
            setFavoriteId(liste.id);
            break;
          }
        } catch (err) {
          console.error("Erreur lors de la vérification des favoris:", err);
        }
      }
    } catch (err) {
      console.error("Erreur lors du chargement des listes de favoris:", err);
    }
  };

  // Supprimer un avis
  const handleDeleteAvis = async () => {
    if (!userId || !userAvis) return;
    
    try {
      const response = await axios.delete(`http://localhost:8000/avis/`,{
        params : {
          id : userAvis.id,
          entreprise_id : entreprise.id
        }
      });
      if (response.status === 200 || response.status === 204) {
        toast.success("Votre avis a été supprimé avec succès !");
        setUserHasReviewed(false);
        setUserAvis(null);
        setNewAvis({
          note: 0,
          commentaire: "",
          entreprise_id: entreprise.id,
          client_id: userId
        });
        
        // Recharger les avis
        fetchAvisEntreprise(entreprise.id);
      }
    } catch (err) {
      console.error("Erreur lors de la suppression de l'avis:", err);
      toast.error("Erreur lors de la suppression de l'avis");
    }
  };

  // Charger les listes de favoris de l'utilisateur
  const fetchFavoriteLists = async () => {
    if (!userId) return;
    try {
      const response = await axios.get('http://localhost:8000/liste-favoris/', {
        params: { client: userId }
      });
      setFavoriteLists(response.data);
    } catch (err) {
      console.error("Erreur lors du chargement des listes de favoris:", err);
    }
  };

  const createDefaultList = async () => {
    try {
      const response = await axios.post('http://localhost:8000/liste-favoris/', {
        nom: "Mes favoris",
        client: userId,
      });
      
      if (response.status === 200 || response.status === 201) {
        const newList = response.data;
        setFavoriteLists([newList]);
        handleAddToFavorites(newList.id);
        setShowAddToListModal(false);
      }
    } catch (err) {
      console.error("Erreur lors de la création de la liste:", err);
      toast.error("Erreur lors de la création de la liste de favoris");
    }
  };

  // Ajouter aux favoris
  const handleAddToFavorites = async (listeId) => {
    if (!userId) {
      toast.info("Veuillez vous connecter pour ajouter aux favoris");
      return;
    }
    try {
      const response = await axios.post('http://localhost:8000/favoris/', {
        annonce: parseInt(id),
        liste: listeId
      });
      
      if (response.status === 200 || response.status === 201) {
        setIsFavorite(true);
        setFavoriteId(listeId);
        setShowAddToListModal(false);
        toast.success("Annonce ajoutée aux favoris !");
        
        if (annonce) {
          setAnnonce(prev => ({
            ...prev,
            bien: {
              ...prev.bien,
              
            },
            nb_favoris: (prev.nb_favoris || 0) + 1
          }));
        }
      }
    } catch (err) {
      console.error("Erreur lors de l'ajout aux favoris:", err);
      toast.error("Erreur lors de l'ajout aux favoris");
    }
  };

  // Supprimer des favoris
  const handleRemoveFromFavorites = async () => {
    if (!userId || !favoriteId) return;
    try {
      const favorisResponse = await axios.get('http://localhost:8000/favoris/', {
        params: { liste : favoriteId }
      });
      
      const favori = favorisResponse.data.find(fav => fav.annonce === parseInt(id));
      if (favori) {
        const response = await axios.delete(`http://localhost:8000/favoris/`, {
        params: { id : favori.id }
      });
        if (response.status === 200 || response.status === 204) {
          setIsFavorite(false);
          setFavoriteId(null);
          toast.success("Annonce retirée des favoris");
          
          if (annonce) {
            setAnnonce(prev => ({
              ...prev,
              bien: {
                ...prev.bien,
              },
              nb_favoris: Math.max(0, (prev.nb_favoris || 1) - 1)
            }));
          }
        }
      }
    } catch (err) {
      console.error("Erreur lors de la suppression des favoris:", err);
      toast.error("Erreur lors de la suppression des favoris");
    }
  };

  // Gérer le clic sur le bouton favoris
  const handleFavoriteClick = () => {
    if (!userId) {
      toast.info("Veuillez vous connecter pour gérer vos favoris");
      return;
    }

    if (!isClient) {
      toast.info("Seuls les clients peuvent ajouter des annonces aux favoris");
      return;
    }

    if (isFavorite) {
      handleRemoveFromFavorites();
    } else {
      setShowAddToListModal(true);
    }
  };

const handleCreateNewList = async () => {
    const error = validateNewListName(newListName);
    if (error) {
      toast.error(error);
      return;
    }
    
    try {
      const response = await axios.post('http://localhost:8000/liste-favoris/', {
        nom: newListName.trim(),
        client: userId,
      });
      
      if (response.status === 200 || response.status === 201) {
        const newList = response.data;
        setFavoriteLists([...favoriteLists, newList]);
        setSelectedList(newList.id);
        setNewListName("");
        setShowCreateListOption(false);
        toast.success("Liste créée avec succès !");
      }
    } catch (err) {
      console.error("Erreur lors de la création de la liste:", err);
      toast.error("Erreur lors de la création de la liste");
    }
  };

  // Ajouter des handlers pour la validation en temps réel
  const handleMontantChange = (value) => {
    setMontant_proposee(value);
    validateMontant(value);
  };

  const handleMessageChange = (value) => {
    setMessage(value);
    validateMessage(value);
  };

  const handleCommentaireChange = (value) => {
    setNewAvis({...newAvis, commentaire: value});
    validateCommentaire(value);
  };

  const handleNewListNameChange = (value) => {
    setNewListName(value);
  };

  const handleFollow = async () => {
    if (!userId) {
      toast.info("Veuillez vous connecter pour suivre une entreprise");
      return;
    }

    if (!isClient) {
      toast.info("Seuls les clients peuvent suivre des entreprises");
      return;
    }

    try {
      if (isFollowing) {
        await axios.delete("http://localhost:8000/suivre/", {
          data: { client: userId, entreprise: annonce.entreprise }
        });
        setIsFollowing(false);
        toast.success("Vous ne suivez plus cette entreprise");
      } else {
        await axios.post("http://localhost:8000/suivre/", {
          client: userId,
          entreprise: annonce.entreprise
        });
        setIsFollowing(true);
        toast.success("Vous suivez maintenant cette entreprise");
      }
    } catch (err) {
      console.error("Error following/unfollowing:", err);
      toast.error("Une erreur s'est produite");
    }
  };

 const handleDemande = async (e) => {
    e.preventDefault();
    if (!userId) {
      toast.info("Veuillez vous connecter pour envoyer une demande");
      return;
    }

    if (!isClient) {
      toast.info("Seuls les clients peuvent envoyer des demandes");
      return;
    }
    
    const isMontantValid = validateMontant(montant_proposee);
    const isMessageValid = validateMessage(message);
    
    if (!isMontantValid || !isMessageValid) {
      return;
    }
    
    try {
      setSendingDemande(true);
      const response = await axios.post("http://localhost:8000/demandes/", {
        type_transaction: annonce.type_transaction,
        montant_proposee: parseFloat(montant_proposee),
        message: message.trim(),
        client: userId,
        annonce: id,
        entreprise: annonce.entreprise
      });
      
      if (response.status === 200 || response.status === 201) {
        toast.success("Demande envoyée avec succès !");
        setShowDemandeModal(false);
        setMessage("");
        setMontant_proposee("");
        setMontantError("");
        setMessageError("");
      }
    } catch (err) {
      console.error("Erreur lors de l'envoi de la demande:", err);
      toast.error("Erreur lors de l'envoi de la demande");
    } finally {
      setSendingDemande(false);
    }
  };

  // Gérer le changement de note
  const handleRatingChange = (rating) => {
    setNewAvis({ ...newAvis, note: rating });
  };

  // Soumettre un nouvel avis ou modifier un avis existant
  const handleSubmitAvis = async (e) => {
    e.preventDefault();
    if (!userId) {
      toast.info("Veuillez vous connecter pour laisser un avis");
      return;
    }

    if (!isClient) {
      toast.info("Seuls les clients peuvent laisser des avis");
      return;
    }
    
    if (newAvis.note === 0) {
      toast.error("Veuillez sélectionner une note");
      return;
    }
    
    const isCommentaireValid = validateCommentaire(newAvis.commentaire);
    if (!isCommentaireValid) {
      return;
    }
    
    try {
      setSendingAvis(true);
      
      if (editingAvis) {
        const response = await axios.put(`http://localhost:8000/avis/`, {
          id: editingAvis.id,
          entreprise_id: newAvis.entreprise_id,
          note: newAvis.note,
          commentaire: newAvis.commentaire.trim()
        });
        if (response.status === 200) {
          toast.success("Votre avis a été modifié avec succès !");
          closeAvisModal();
          setUserAvis(response.data);
          fetchAvisEntreprise(entreprise.id);
        }
      } else {
        const response = await axios.post('http://localhost:8000/avis/', {
          ...newAvis,
          commentaire: newAvis.commentaire.trim()
        });
        
        if (response.status === 200 || response.status === 201) {
          toast.success("Votre avis a été publié avec succès !");
          closeAvisModal();
          setUserAvis(response.data);
          setUserHasReviewed(true);
          fetchAvisEntreprise(entreprise.id);
        }
      }
    } catch (err) {
      console.error("Erreur lors de la publication/modification de l'avis:", err);
      toast.error("Erreur lors de la publication/modification de l'avis");
    } finally {
      setSendingAvis(false);
    }
  };

  // Rendu des étoiles pour la notation
  const renderStars = (rating, interactive = false, onChange = null) => {
    return (
      <div className="d-flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <span 
            key={star} 
            className={`star ${interactive ? 'interactive' : ''} ${star <= rating ? 'text-warning' : 'text-muted'}`}
            onClick={() => interactive && onChange(star)}
            style={{ cursor: interactive ? 'pointer' : 'default', fontSize: '1.5rem' }}
          >
            {star <= rating ? <StarFill /> : <Star />}
          </span>
        ))}
      </div>
    );
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center min-vh-100">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Chargement...</span>
      </div>
    </div>
  );

  if (error) return (
    <div className="container py-5">
      <div className="alert alert-danger text-center" role="alert">
        {error}
      </div>
    </div>
  );

  if (!annonce) return (
    <div className="container py-5">
      <div className="alert alert-warning text-center" role="alert">
        Annonce introuvable.
      </div>
    </div>
  );

  return (
    <>
      <Navbar />
      <ToastContainer position="top-right" autoClose={3000} />
      
      <main className="container py-5">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none">Accueil</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/annonces" className="text-decoration-none">Annonces</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {annonce.titre}
            </li>
          </ol>
        </nav>

        <div className="row">
          <div className="col-lg-8">
            <h1 className="mb-3 fw-bold text-primary">{annonce.titre}</h1>
            
            {/* Carousel photos */}
            {annonce.bien?.photos && annonce.bien.photos.length > 0 ? (
              <div id="carouselAnnonce" className="carousel slide mb-4 shadow rounded" data-bs-ride="carousel">
                <div className="carousel-inner">
                  {annonce.bien.photos.map((photo, index) => (
                    <div key={index} className={`carousel-item ${index === 0 ? "active" : ""}`}>
                      <img src={`http://localhost:8000${photo.url}`} className="d-block w-100" alt={photo.legende || "Photo du bien"} style={{ height: "400px", objectFit: "cover" }} />
                    </div>
                  ))}
                </div>
                {annonce.bien.photos.length > 1 && (
                  <>
                    <button className="carousel-control-prev" type="button" data-bs-target="#carouselAnnonce" data-bs-slide="prev">
                      <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                      <span className="visually-hidden">Précédent</span>
                    </button>
                    <button className="carousel-control-next" type="button" data-bs-target="#carouselAnnonce" data-bs-slide="next">
                      <span className="carousel-control-next-icon" aria-hidden="true"></span>
                      <span className="visually-hidden">Suivant</span>
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="card mb-4 shadow-sm">
                <img src="https://via.placeholder.com/800x400?text=Aucune+photo+disponible" className="card-img-top" alt="Aucune photo disponible" style={{ height: "300px", objectFit: "cover" }} />
              </div>
            )}

            {/* Détails de l'annonce */}
            <div className="card mb-4 shadow-sm">
              <div className="card-header bg-primary text-white">
                <h5 className="card-title mb-0">Description</h5>
              </div>
              <div className="card-body">
                <p className="card-text">{annonce.description}</p>
              </div>
            </div>

            {/* Caractéristiques du bien */}
            <div className="card mb-4 shadow-sm">
              <div className="card-header bg-light">
                <h5 className="card-title mb-0">Caractéristiques du bien</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6">
                    <ul className="list-group list-group-flush">
                      <li className="list-group-item d-flex justify-content-between align-items-center">
                        <strong>Type de transaction</strong>
                        <span className="badge bg-primary rounded-pill">{annonce.type_transaction}</span>
                      </li>
                      <li className="list-group-item d-flex justify-content-between align-items-center">
                        <strong>Prix</strong>
                        <span className="text-success fw-bold">{annonce.bien?.prix ?? "N/A"} €</span>
                      </li>
                      <li className="list-group-item d-flex justify-content-between align-items-center">
                        <strong>Surface</strong>
                        <span>{annonce.bien?.surface ?? "N/A"} m²</span>
                      </li>
                    </ul>
                  </div>
                  <div className="col-md-6">
                    <ul className="list-group list-group-flush">
                      <li className="list-group-item d-flex justify-content-between align-items-center">
                        <strong>Nombre de pièces</strong>
                        <span>{annonce.bien?.nb_pieces ?? "N/A"}</span>
                      </li>
                      <li className="list-group-item d-flex justify-content-between align-items-center">
                        <strong>Ville</strong>
                        <span>{annonce.bien?.adresse?.ville ?? "N/A"}</span>
                      </li>
                      <li className="list-group-item d-flex justify-content-between align-items-center">
                        <strong>Référence</strong>
                        <span>{annonce.bien?.reference ?? "N/A"}</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="progress mb-2" style={{ height: "20px" }}>
                    <div className="progress-bar bg-warning" role="progressbar" style={{ width: annonce.bien?.classe_energetique ? '60%' : '0%' }} aria-valuenow="60" aria-valuemin="0" aria-valuemax="100">
                      {annonce.bien?.classe_energetique ?? "N/A"}
                    </div>
                  </div>
                  <small className="text-muted">Classe énergétique: {annonce.bien?.classe_energetique ?? "N/A"}</small>
                </div>
              </div>
            </div>

            {/* Section Avis sur l'entreprise */}
            {entreprise && (
              <div className="card mb-4 shadow-sm">
                <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                  <h5 className="card-title mb-0">Avis sur l'entreprise</h5>
                  <span className="badge bg-light text-primary">{avisList.length} avis</span>
                </div>
                <div className="card-body">
                  <div className="row align-items-center mb-4">
                    <div className="col-md-6 text-center">
                      <div className="display-4 fw-bold text-primary">{averageRating.toFixed(1)}</div>
                      <div className="mb-2">{renderStars(Math.round(averageRating))}</div>
                      <small className="text-muted">Moyenne sur {avisList.length} avis</small>
                    </div>
                    <div className="col-md-6">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = avisList.filter(avis => avis.note === star).length;
                        const percentage = avisList.length > 0 ? (count / avisList.length) * 100 : 0;
                        
                        return (
                          <div key={star} className="d-flex align-items-center mb-2">
                            <div className="me-2" style={{ width: '30px' }}>
                              <small>{star} <StarFill className="text-warning" /></small>
                            </div>
                            <div className="progress flex-grow-1" style={{ height: '8px' }}>
                              <div 
                                className="progress-bar bg-warning" 
                                role="progressbar" 
                                style={{ width: `${percentage}%` }}
                                aria-valuenow={percentage} 
                                aria-valuemin="0" 
                                aria-valuemax="100"
                              ></div>
                            </div>
                            <div className="ms-2" style={{ width: '35px' }}>
                              <small className="text-muted">({count})</small>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  
                  {userId && isClient && !userHasReviewed && (
                    <button 
                      className="btn btn-outline-primary w-100 mb-4"
                      onClick={() => {
                        setEditingAvis(null);
                        setNewAvis({
                          note: 0,
                          commentaire: "",
                          entreprise_id: entreprise.id,
                          client_id: userId
                        });
                        setShowAvisModal(true);
                      }}
                    >
                      <i className="bi bi-pencil me-2"></i>Donner votre avis
                    </button>
                  )}

                  {userId && isClient && userHasReviewed && (
                    <button 
                      className="btn btn-outline-secondary w-100 mb-4"
                      onClick={openEditAvisModal}
                    >
                      <i className="bi bi-pencil me-2"></i>Modifier votre avis
                    </button>
                  )}
                  
                  {avisList.length > 0 ? (
                    <div className="mt-4">
                      <h6 className="mb-3">Derniers avis</h6>
                      {avisList.slice(0, 3).map((avis) => (
                        <div key={avis.id} className="card mb-3">
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <div>
                                <strong>{avis.client.prenom} {avis.client.nom.charAt(0)}.</strong>
                                {user && user.id === avis.client.id && (
                                  <span className="badge bg-info ms-2">Vous</span>
                                )}
                                <small className="text-muted ms-2">
                                  {new Date(avis.date_avis).toLocaleString("fr-FR", {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit"
                                  })}
                                </small>
                              </div>
                              <div>{renderStars(avis.note)}</div>
                            </div>
                            <p className="card-text mb-0">{avis.commentaire}</p>
                            
                            {/* Boutons d'action pour l'utilisateur connecté */}
                            {user && user.id === avis.client.id && (
                              <div className="mt-3 d-flex justify-content-end">
                                <button 
                                  className="btn btn-sm btn-outline-primary me-2"
                                  onClick={() => {
                                    setEditingAvis(avis);
                                    setNewAvis({
                                      note: avis.note,
                                      commentaire: avis.commentaire,
                                      entreprise_id: avis.entreprise.id,
                                      client_id: userId
                                    });
                                    setShowAvisModal(true);
                                  }}
                                >
                                  <i className="bi bi-pencil me-1"></i>Modifier
                                </button>
                                <button 
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => {
                                    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet avis ?")) {
                                      handleDeleteAvis(avis.id);
                                    }
                                  }}
                                >
                                  <i className="bi bi-trash me-1"></i>Supprimer
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                      
                      {avisList.length > 3 && (
                        <div className="text-center">
                          <button 
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => {
                              // Fonctionnalité pour voir tous les avis
                              toast.info("Fonctionnalité 'Voir tous les avis' à implémenter");
                            }}
                          >
                            Voir tous les avis ({avisList.length})
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <i className="bi bi-chat-quote display-4 text-muted"></i>
                      <p className="text-muted mt-2">Aucun avis pour cette entreprise pour le moment.</p>
                      {userId && isClient && (
                        <button 
                          className="btn btn-primary mt-2"
                          onClick={() => setShowAvisModal(true)}
                        >
                          Soyez le premier à donner votre avis
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="col-lg-4">
            {/* Détails de l'entreprise */}
            {entreprise && (
              <div className="card mb-4 shadow-sm " style={{ top: "20px" }}>
                <div className="card-header bg-primary text-white">
                  <h5 className="card-title mb-0">À propos de l'entreprise</h5>
                </div>
                <div className="card-body">
                  <div className="text-center mb-3">
                    <div className="bg-light rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: "80px", height: "80px" }}>
                      <i className="bi bi-building fs-1 text-primary"></i>
                    </div>
                    <h5 className="mt-3">{entreprise.nom_entreprise}</h5>
                    <div className="d-flex align-items-center justify-content-center mb-2">
                      {renderStars(Math.round(averageRating))}
                      <small className="text-muted ms-2">({avisList.length})</small>
                    </div>
                    <p className="text-muted mb-2">Entrepreneur: {entreprise.entrepreneur.prenom} {entreprise.entrepreneur.nom}</p>
                    <div className="d-flex justify-content-center">
                      <span className="badge bg-light text-dark me-2">
                        <i className="bi bi-telephone text-primary me-1"></i> Contact
                      </span>
                    </div>
                  </div>
                  <hr />
                  <h6 className="mb-3">Informations de contact</h6>
                  <ul className="list-unstyled">
                    <li className="mb-2">
                      <i className="bi bi-envelope me-2 text-primary"></i>
                      <a href={`mailto:${entreprise.email_contact}`} className="text-decoration-none">
                        {entreprise.email_contact}
                      </a>
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-telephone me-2 text-primary"></i>
                      <a href={`tel:${entreprise.telephone}`} className="text-decoration-none">
                        {entreprise.telephone}
                      </a>
                    </li>
                    <li className="mb-3">
                      <i className="bi bi-geo-alt me-2 text-primary"></i>
                      {entreprise.adresse}, {entreprise.code_postal} {entreprise.ville}
                    </li>
                  </ul>
                  <h6 className="mb-3">Contact entrepreneur</h6>
                  <ul className="list-unstyled">
                    <li className="mb-2">
                      <i className="bi bi-person me-2 text-primary"></i>
                      {entreprise.entrepreneur.prenom} {entreprise.entrepreneur.nom}
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-envelope me-2 text-primary"></i>
                      <a href={`mailto:${entreprise.entrepreneur.email}`} className="text-decoration-none">
                        {entreprise.entrepreneur.email}
                      </a>
                    </li>
                    <li className="mb-3">
                      <i className="bi bi-telephone me-2 text-primary"></i>
                      <a href={`tel:${entreprise.entrepreneur.telephone}`} className="text-decoration-none">
                        {entreprise.entrepreneur.telephone}
                      </a>
                    </li>
                  </ul>
                  <button className={`btn w-100 mb-2 ${isFollowing ? 'btn-outline-primary' : 'btn-primary'}`} onClick={handleFollow}>
                    <i className={`bi ${isFollowing ? 'bi-check' : 'bi-plus'} me-2`}></i>
                    {isFollowing ? 'Suivi' : 'Suivre cette entreprise'}
                  </button>
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="card mb-4 shadow-sm">
              <div className="card-body text-center">
                <h5>Intéressé par ce bien?</h5>
                <p className="text-muted">Contactez-nous pour plus d'informations</p>
                {isClient && (
                  <button className="btn btn-success w-100 mb-2" onClick={() => setShowDemandeModal(true)}>
                    <i className="bi bi-envelope me-2"></i>Envoyer une demande
                  </button>
                )}
              </div>
            </div>

            {/* Statistiques de l'annonce */}
            <div className="card mb-4 shadow-sm">
              <div className="card-body">
                <h6 className="card-title mb-3">Statistiques de l'annonce</h6>
                <div className="d-flex justify-content-around text-center">
                  <div>
                    <div className="fw-bold text-primary">{ annonce.nb_vue }</div>
                    <div className="small text-muted">Vues</div>
                  </div>
                  <div>
                    <div className="fw-bold text-primary">{ annonce.nb_favoris }</div>
                    <div className="small text-muted">Favoris</div>
                  </div>
                  <div>
                    <div className="fw-bold text-primary">{ annonce.nb_demande }</div>
                    <div className="small text-muted">Contacts</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-between mt-4">
          <Link to="/" className="btn btn-outline-primary">
            <i className="bi bi-arrow-left me-2"></i>Retour à l'accueil
          </Link>
          <div>
            {isClient && (
              <button 
                className={`btn me-2 ${isFavorite ? 'btn-danger' : 'btn-outline-danger'}`}
                onClick={handleFavoriteClick}
              >
                {isFavorite ? (
                  <>
                    <HeartFill className="me-2" />
                    Retirer des favoris
                  </>
                ) : (
                  <>
                    <Heart className="me-2" />
                    Ajouter aux favoris
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Modal pour choisir la liste de favoris */}
      {showAddToListModal && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Ajouter aux favoris</h5>
                <button type="button" className="btn-close" onClick={() => {
                  setShowAddToListModal(false);
                  setShowCreateListOption(false);
                  setNewListName("");
                }}></button>
              </div>
              <div className="modal-body">
                {!showCreateListOption ? (
                  <>
                    <div className="mb-3">
                      <label htmlFor="favoriteList" className="form-label">Choisir une liste</label>
                      <select 
                        className="form-select" 
                        id="favoriteList"
                        value={selectedList}
                        onChange={(e) => setSelectedList(e.target.value)}
                      >
                        <option value="">Sélectionnez une liste</option>
                        {favoriteLists.map(liste => (
                          <option key={liste.id} value={liste.id}>
                            {liste.nom}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="text-center mb-3">
                      <span>Ou</span>
                    </div>
                    <button 
                      type="button" 
                      className="btn btn-outline-primary w-100"
                      onClick={() => setShowCreateListOption(true)}
                    >
                      <i className="bi bi-plus-circle me-2"></i>Créer une nouvelle liste
                    </button>
                  </>
                ) : (
                  <div className="mb-3">
                    <label htmlFor="newListName" className="form-label">Nom de la nouvelle liste</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="newListName"
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      placeholder="Ex: Maisons préférées"
                    />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                    if (showCreateListOption) {
                      setShowCreateListOption(false);
                      setNewListName("");
                    } else {
                      setShowAddToListModal(false);
                    }
                  }}
                >
                  {showCreateListOption ? "Retour" : "Annuler"}
                </button>
                
                {showCreateListOption ? (
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={handleCreateNewList}
                    disabled={!newListName.trim()}
                  >
                    Créer la liste
                  </button>
                ) : (
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={() => {
                      if (selectedList) {
                        handleAddToFavorites(selectedList);
                      } else if (favoriteLists.length === 0) {
                        createDefaultList();
                      }
                    }}
                    disabled={!selectedList && favoriteLists.length > 0}
                  >
                    Ajouter
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de demande */}
          {/* Modal de demande avec validation */}
      {showDemandeModal && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Envoyer une demande</h5>
                <button type="button" className="btn-close" onClick={() => {
                  setShowDemandeModal(false);
                  setMontantError("");
                  setMessageError("");
                }}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleDemande}>
                  <div className="mb-3">
                    <label htmlFor="montant_proposee" className="form-label">
                      Montant proposé {annonce.bien?.prix && `(Prix annonce: ${annonce.bien.prix} €)`}
                    </label>
                    <input 
                      type="number"
                      className={`form-control ${montantError ? 'is-invalid' : ''}`}
                      id="montant_proposee"
                      value={montant_proposee}
                      onChange={(e) => handleMontantChange(e.target.value)}
                      placeholder="Proposer votre montant..."
                      min="1"
                      step="0.01"
                      required
                    />
                    {montantError && <div className="invalid-feedback">{montantError}</div>}
                  </div>
                  <div className="mb-3">
                    <label htmlFor="message" className="form-label">Message</label>
                    <textarea 
                      className={`form-control ${messageError ? 'is-invalid' : ''}`}
                      id="message"
                      rows="5"
                      value={message}
                      onChange={(e) => handleMessageChange(e.target.value)}
                      placeholder="Décrivez votre demande (10-1000 caractères)..."
                      required
                    ></textarea>
                    {messageError && <div className="invalid-feedback">{messageError}</div>}
                    <div className="form-text">
                      {message.length}/1000 caractères
                    </div>
                  </div>
                  <div className="d-flex justify-content-end">
                    <button type="button" className="btn btn-secondary me-2" onClick={() => {
                      setShowDemandeModal(false);
                      setMontantError("");
                      setMessageError("");
                    }}>
                      Annuler
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={sendingDemande || montantError || messageError}>
                      {sendingDemande ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Envoi en cours...
                        </>
                      ) : (
                        "Envoyer la demande"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal d'avis avec validation */}
      {showAvisModal && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingAvis ? "Modifier votre avis sur" : "Donner votre avis sur"} {entreprise?.nom_entreprise}
                </h5>
                <button type="button" className="btn-close" onClick={closeAvisModal}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmitAvis}>
                  <div className="mb-4 text-center">
                    <label className="form-label d-block fw-bold">Note</label>
                    {renderStars(newAvis.note, true, handleRatingChange)}
                    <small className="text-muted">Cliquez sur les étoiles pour noter (1 à 5)</small>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="commentaire" className="form-label fw-bold">Commentaire</label>
                    <textarea 
                      className={`form-control ${commentaireError ? 'is-invalid' : ''}`}
                      id="commentaire"
                      rows="5"
                      value={newAvis.commentaire}
                      onChange={(e) => handleCommentaireChange(e.target.value)}
                      placeholder="Partagez votre expérience avec cette entreprise (10-500 caractères)..."
                      required
                    ></textarea>
                    {commentaireError && <div className="invalid-feedback">{commentaireError}</div>}
                    <div className="form-text">
                      {newAvis.commentaire.length}/500 caractères
                    </div>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <button type="button" className="btn btn-secondary me-2" onClick={closeAvisModal}>
                      Annuler
                    </button>
                    <div>
                      {editingAvis && (
                        <button 
                          type="button" 
                          className="btn btn-danger me-2" 
                          onClick={() => {
                            if (window.confirm("Êtes-vous sûr de vouloir supprimer cet avis ?")) {
                              handleDeleteAvis(editingAvis.id);
                              closeAvisModal();
                            }
                          }}
                          disabled={sendingAvis}
                        >
                          Supprimer
                        </button>
                      )}
                      <button 
                        type="submit" 
                        className="btn btn-primary" 
                        disabled={sendingAvis || newAvis.note === 0 || commentaireError}
                      >
                        {sendingAvis ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            {editingAvis ? "Modification..." : "Publication..."}
                          </>
                        ) : (
                          editingAvis ? "Modifier l'avis" : "Publier l'avis"
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal pour choisir la liste de favoris avec validation */}
      {showAddToListModal && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Ajouter aux favoris</h5>
                <button type="button" className="btn-close" onClick={() => {
                  setShowAddToListModal(false);
                  setShowCreateListOption(false);
                  setNewListName("");
                }}></button>
              </div>
              <div className="modal-body">
                {!showCreateListOption ? (
                  <>
                    <div className="mb-3">
                      <label htmlFor="favoriteList" className="form-label">Choisir une liste</label>
                      <select 
                        className="form-select" 
                        id="favoriteList"
                        value={selectedList}
                        onChange={(e) => setSelectedList(e.target.value)}
                      >
                        <option value="">Sélectionnez une liste</option>
                        {favoriteLists.map(liste => (
                          <option key={liste.id} value={liste.id}>
                            {liste.nom}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="text-center mb-3">
                      <span>Ou</span>
                    </div>
                    <button 
                      type="button" 
                      className="btn btn-outline-primary w-100"
                      onClick={() => setShowCreateListOption(true)}
                    >
                      <i className="bi bi-plus-circle me-2"></i>Créer une nouvelle liste
                    </button>
                  </>
                ) : (
                  <div className="mb-3">
                    <label htmlFor="newListName" className="form-label">Nom de la nouvelle liste</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="newListName"
                      value={newListName}
                      onChange={(e) => handleNewListNameChange(e.target.value)}
                      placeholder="Ex: Maisons préférées (3-50 caractères)"
                      maxLength="50"
                    />
                    <div className="form-text">
                      {newListName.length}/50 caractères
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                    if (showCreateListOption) {
                      setShowCreateListOption(false);
                      setNewListName("");
                    } else {
                      setShowAddToListModal(false);
                    }
                  }}
                >
                  {showCreateListOption ? "Retour" : "Annuler"}
                </button>
                
                {showCreateListOption ? (
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={handleCreateNewList}
                    disabled={!newListName.trim() || validateNewListName(newListName)}
                  >
                    Créer la liste
                  </button>
                ) : (
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={() => {
                      if (selectedList) {
                        handleAddToFavorites(selectedList);
                      } else if (favoriteLists.length === 0) {
                        createDefaultList();
                      }
                    }}
                    disabled={!selectedList && favoriteLists.length > 0}
                  >
                    Ajouter
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DetailsAnnonce;