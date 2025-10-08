import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building, 
  MapPin, 
  Phone, 
  Mail, 
  Star, 
  Search, 
  Filter,
  Eye,
  Calendar,
  Users,
  FileText,
  User
} from 'lucide-react';
import axios from 'axios';
import Navbar from '../NavBar';

const MesEntreprisesSuivies = () => {
  const [entreprises, setEntreprises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVille, setFilterVille] = useState('toutes');
  const storedUser = sessionStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const id = user ? user.id : null;
  

  useEffect(() => {
    fetchEntreprisesSuivies();
  }, []);

  const fetchEntreprisesSuivies = async () => {
    try {
      // Remplacer par votre appel API réel
      const response = await axios.get('http://localhost:8000/entreprises/suivies/', { params : { "client_id" : id } });
      setEntreprises(response.data);
      console.log(response.data);
    } catch (err) {
      console.error("Erreur:", err);
      setError("Erreur lors du chargement des entreprises suivies");
    } finally {
      setLoading(false);
    }
  };

  const desabonner = async (entrepriseId, entrepriseNom) => {
    if (window.confirm(`Êtes-vous sûr de vouloir vous désabonner de ${entrepriseNom} ?`)) {
      try {
        await axios.delete(`http://localhost:8000/suivre/`, { data: { client: id, entreprise: entrepriseId } });
        setEntreprises(prev => prev.filter(entreprise => entreprise.id !== entrepriseId));
      } catch (err) {
        console.error("Erreur:", err);
        setError("Erreur lors du désabonnement");
      }
    }
  };

  // Filtrer les entreprises
  const filteredEntreprises = entreprises.filter(entreprise => {
    // Safe access to properties with fallback values
    const nomEntreprise = entreprise.nom_entreprise || '';
    const ville = entreprise.ville || '';
    const prenom = entreprise.entrepreneur?.prenom || '';
    const nom = entreprise.entrepreneur?.nom || '';
    
    const matchesSearch = nomEntreprise.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ville.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         `${prenom} ${nom}`.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCity = filterVille === 'toutes' || ville === filterVille;
    
    return matchesSearch && matchesCity;
  });

  // Villes uniques pour le filtre
  const villes = [...new Set(entreprises.map(e => e.ville || '').filter(Boolean))].sort();

  if (loading) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
            <p className="mt-3 text-muted">Chargement de vos entreprises suivies...</p>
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
        <div className="col-12">
          {/* En-tête */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="h2 mb-1">Mes entreprises suivies</h1>
              <p className="text-muted mb-0">
                {filteredEntreprises.length} entreprise(s) suivie(s)
              </p>
            </div>
            
            <Link to="/entreprise" className="btn btn-primary">
              <Building size={18} className="me-2" />
              Découvrir d'autres entreprises
            </Link>
          </div>

          {error && (
            <div className="alert alert-warning alert-dismissible fade show" role="alert">
              {error}
              <button 
                type="button" 
                className="btn-close" 
                onClick={() => setError(null)}
              ></button>
            </div>
          )}

          {/* Filtres et recherche */}
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-6 mb-3 mb-md-0">
                  <div className="input-group">
                    <span className="input-group-text">
                      <Search size={16} />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Rechercher par nom, ville ou entrepreneur..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="d-flex align-items-center">
                    <Filter size={16} className="text-muted me-2" />
                    <select
                      className="form-select"
                      value={filterVille}
                      onChange={(e) => setFilterVille(e.target.value)}
                    >
                      <option value="toutes">Toutes les villes</option>
                      {villes.map(ville => (
                        <option key={ville} value={ville}>{ville}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Liste des entreprises */}
          {filteredEntreprises.length === 0 ? (
            <div className="text-center py-5">
              <Building size={48} className="text-muted mb-3" />
              <h3 className="h5 text-muted">Aucune entreprise suivie</h3>
              <p className="text-muted">
                {searchTerm || filterVille !== 'toutes' 
                  ? "Aucune entreprise ne correspond à vos critères" 
                  : "Vous ne suivez aucune entreprise pour le moment"}
              </p>
              <Link to="/entreprise" className="btn btn-primary mt-2">
                <Building size={18} className="me-2" />
                Explorer les entreprises
              </Link>
            </div>
          ) : (
            <div className="row">
              {filteredEntreprises.map(entreprise => (
                <div key={entreprise.id} className="col-xl-6 col-xxl-4 mb-4">
                  <div className="card h-100 shadow-sm hover-shadow">
                    <div className="card-body">
                      <div className="d-flex align-items-start mb-3">
                        <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3 flex-shrink-0">
                          <Building size={24} className="text-primary" />
                        </div>
                        <div className="flex-grow-1">
                          <h5 className="card-title mb-1">{entreprise.nom_entreprise || 'Nom non disponible'}</h5>
                          <div className="d-flex align-items-center mb-2">
                            <MapPin size={14} className="text-muted me-1" />
                            <small className="text-muted">{entreprise.ville || 'Ville non disponible'}</small>
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          <Star size={20} className="text-warning" fill="currentColor" />
                        </div>
                      </div>

                      {/* Informations de contact */}
                      <div className="mb-3">
                        <div className="d-flex align-items-center mb-2">
                          <MapPin size={14} className="text-muted me-2" />
                          <small>{entreprise.adresse || 'Adresse non disponible'}, {entreprise.code_postal || ''} {entreprise.ville || ''}</small>
                        </div>
                        <div className="d-flex align-items-center mb-2">
                          <Mail size={14} className="text-muted me-2" />
                          <small>
                            <a href={`mailto:${entreprise.email_contact || ''}`} className="text-decoration-none">
                              {entreprise.email_contact || 'Email non disponible'}
                            </a>
                          </small>
                        </div>
                        <div className="d-flex align-items-center mb-2">
                          <Phone size={14} className="text-muted me-2" />
                          <small>
                            <a href={`tel:${entreprise.telephone || ''}`} className="text-decoration-none">
                              {entreprise.telephone || 'Téléphone non disponible'}
                            </a>
                          </small>
                        </div>
                        <div className="d-flex align-items-center mb-2">
                          <User size={14} className="text-muted me-2" />
                          <small>
                            Entrepreneur: {entreprise.entrepreneur?.prenom || 'Prénom'} {entreprise.entrepreneur?.nom || 'Nom'}
                          </small>
                        </div>
                      </div>

                      {/* Statistiques */}
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <div className="d-flex gap-3">
                          <small className="text-muted">
                            <FileText size={14} className="me-1" />
                            {entreprise.nb_annonce || 0} annonces
                          </small>
                          <small className="text-muted">
                            <Users size={14} className="me-1" />
                            {entreprise.nb_suivre || 0} abonnés
                          </small>
                        </div>
                        {entreprise.avisMoyen && (
                          <div className="d-flex align-items-center">
                            <Star size={14} className="text-warning me-1" fill="currentColor" />
                            <small className="text-muted">{entreprise.avisMoyen}/5</small>
                          </div>
                        )}
                      </div>

                      {/* Dates */}
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <small className="text-muted">
                          <Calendar size={14} className="me-1" />
                          Créée le {entreprise.cree_le ? new Date(entreprise.cree_le).toLocaleDateString() : 'Date inconnue'}
                        </small>
                      </div>

                      {/* Actions */}
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          Dernière mise à jour: {entreprise.maj_le ? new Date(entreprise.maj_le).toLocaleDateString() : 'Date inconnue'}
                        </small>
                        
                        <div className="btn-group">

                          <Link
                            to={`/entreprise/${entreprise.id}`}
                            className="btn btn-sm btn-outline-primary"
                            title="Voir l'entreprise"
                          >
                            <Eye size={14} />
                          </Link>
                          
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => desabonner(entreprise.id, entreprise.nom_entreprise || 'cette entreprise')}
                            title="Se désabonner"
                          >
                            <Star size={14} fill="currentColor" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

export default MesEntreprisesSuivies;