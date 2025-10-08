import React from 'react';
import Navbar from './NavBar';
import { 
  Building, 
  Users, 
  Target, 
  Award, 
  Heart, 
  Shield,
  TrendingUp,
  Globe,
  Star,
  Calendar
} from 'lucide-react';
import Footer from './Footer';
import { Link } from 'react-router-dom';

const About = () => {
  const teamMembers = [
    {
      name: "Marie Dupont",
      role: "CEO & Fondatrice",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&q=80",
      description: "15 ans d'expérience dans l'immobilier"
    },
    {
      name: "Pierre Martin",
      role: "Directeur Technique",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&q=80",
      description: "Expert en solutions digitales immobilières"
    },
    {
      name: "Sophie Lambert",
      role: "Responsable Commercial",
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&q=80",
      description: "Spécialiste des relations clients"
    }
  ];

  const stats = [
    { number: "10,000+", label: "Biens disponibles", icon: <Building size={32} /> },
    { number: "50,000+", label: "Clients satisfaits", icon: <Users size={32} /> },
    { number: "15+", label: "Villes couvertes", icon: <Globe size={32} /> },
    { number: "98%", label: "Taux de satisfaction", icon: <Star size={32} /> }
  ];

  const values = [
    {
      icon: <Shield size={48} className="text-primary" />,
      title: "Sécurité",
      description: "Nous garantissons la sécurité de vos transactions et la protection de vos données personnelles."
    },
    {
      icon: <Heart size={48} className="text-primary" />,
      title: "Confiance",
      description: "Une relation de confiance transparente avec nos clients est au cœur de notre philosophie."
    },
    {
      icon: <TrendingUp size={48} className="text-primary" />,
      title: "Innovation",
      description: "Nous utilisons les dernières technologies pour révolutionner l'expérience immobilière."
    }
  ];

  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-primary text-white py-5">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8">
              <h1 className="display-4 fw-bold mb-3">À propos de ImmoPlus</h1>
              <p className="lead mb-0">
                Votre partenaire de confiance pour toutes vos transactions immobilières
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Notre Histoire */}
      <section className="py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <h2 className="fw-bold mb-4">Notre Histoire</h2>
              <p className="lead text-muted mb-4">
                Fondée en 2010, ImmoPlus est née d'une vision simple : rendre l'immobilier accessible à tous grâce à la technologie.
              </p>
              <p className="text-muted mb-4">
                Ce qui a commencé comme une petite startup passionnée est devenu l'une des plateformes immobilières les plus innovantes 
                en France. Notre équipe de experts combine expertise traditionnelle et innovation digitale pour vous offrir une expérience 
                unique.
              </p>
              <p className="text-muted">
                Aujourd'hui, nous connectons des milliers de propriétaires et de locataires chaque mois, en facilitant des transactions 
                transparentes et sécurisées.
              </p>
            </div>
            <div className="col-lg-6">
              <div className="position-relative">
                <img 
                  src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&q=80" 
                  alt="Notre histoire" 
                  className="img-fluid rounded-3 shadow"
                />
                <div className="position-absolute top-0 start-0 bg-primary text-white p-3 m-3 rounded">
                  <Calendar size={24} className="me-2" />
                  <span>Depuis 2010</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistiques */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">ImmoPlus en chiffres</h2>
            <p className="text-muted">Notre impact et notre croissance</p>
          </div>
          <div className="row">
            {stats.map((stat, index) => (
              <div key={index} className="col-md-3 col-6 mb-4">
                <div className="card border-0 bg-white text-center h-100 shadow-sm">
                  <div className="card-body py-4">
                    <div className="text-primary mb-3">
                      {stat.icon}
                    </div>
                    <h3 className="fw-bold text-primary">{stat.number}</h3>
                    <p className="text-muted mb-0">{stat.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Notre Mission */}
      <section className="py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 order-2 order-lg-1">
              <img 
                src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&q=80" 
                alt="Notre mission" 
                className="img-fluid rounded-3 shadow"
              />
            </div>
            <div className="col-lg-6 order-1 order-lg-2 mb-4 mb-lg-0">
              <h2 className="fw-bold mb-4">Notre Mission</h2>
              <div className="d-flex align-items-start mb-4">
                <Target size={32} className="text-primary me-3 mt-1" />
                <div>
                  <h5>Simplifier l'immobilier</h5>
                  <p className="text-muted mb-0">
                    Rendre chaque transaction immobilière simple, transparente et accessible à tous.
                  </p>
                </div>
              </div>
              <div className="d-flex align-items-start mb-4">
                <Award size={32} className="text-primary me-3 mt-1" />
                <div>
                  <h5>Excellence du service</h5>
                  <p className="text-muted mb-0">
                    Fournir un service client exceptionnel et des solutions innovantes.
                  </p>
                </div>
              </div>
              <div className="d-flex align-items-start">
                <Building size={32} className="text-primary me-3 mt-1" />
                <div>
                  <h5>Innovation constante</h5>
                  <p className="text-muted mb-0">
                    Repousser les limites de la technologie pour améliorer votre expérience.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Nos Valeurs */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Nos Valeurs</h2>
            <p className="text-muted">Les principes qui guident nos actions</p>
          </div>
          <div className="row">
            {values.map((value, index) => (
              <div key={index} className="col-md-4 mb-4">
                <div className="card border-0 h-100 text-center">
                  <div className="card-body p-4">
                    <div className="mb-3">
                      {value.icon}
                    </div>
                    <h5 className="fw-bold mb-3">{value.title}</h5>
                    <p className="text-muted mb-0">{value.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Notre Équipe */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Notre Équipe</h2>
            <p className="text-muted">Les experts qui font la différence</p>
          </div>
          <div className="row">
            {teamMembers.map((member, index) => (
              <div key={index} className="col-md-4 mb-4">
                <div className="card border-0 shadow-sm h-100">
                  <img 
                    src={member.image} 
                    alt={member.name}
                    className="card-img-top"
                    style={{ height: '300px', objectFit: 'cover' }}
                  />
                  <div className="card-body text-center">
                    <h5 className="fw-bold mb-1">{member.name}</h5>
                    <p className="text-primary mb-2">{member.role}</p>
                    <p className="text-muted small">{member.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-5 bg-primary text-white">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8">
              <h2 className="fw-bold mb-3">Prêt à commencer votre aventure immobilière ?</h2>
              <p className="lead mb-4">
                Rejoignez des milliers de clients satisfaits qui nous font confiance
              </p>
              <div className="d-flex justify-content-center flex-wrap gap-3">
                <Link className="btn btn-light btn-lg px-4" to={"/annonces"}>
                  Explorer les annonces
                </Link>
                <Link className="btn btn-outline-light btn-lg px-4" to={"/contact"}>
                  Nous contacter
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default About;