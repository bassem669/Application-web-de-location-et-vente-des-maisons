from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import *



urlpatterns = [
    path("user/<int:pk>/", getUser, name="get_user"),
    path('annonce/<int:pk>/', get_annonce_by_id, name='get_annonce_by_id'),
    path('entreprise/<int:pk>/', get_entreprise_by_id, name='get_entreprise_by_id'),
    path('entreprises/', get_entreprises, name='get_entreprise_by_id'),
    path('login/', login), 
    path('change-password/', ChangePasswordAPI.as_view(), name='change-password'),
    path('contrats/', ContratAPI.as_view(), name='contrat-list'),
    path('ajouter_user/',ajouter_user),
    path("utilisateurs/<int:pk>/modifier/", modifier_utilisateur, name="modifier_utilisateur"),
    path('annonce/', getAnnonce, name='get_annonce'),
    path('annonceHead/', getAnnonceHead, name='get_annonce_head'),
    path('annonceFiltrer/', getAnnoncesFiltrees, name='get_annonce_filtrees'),
    path('demande/', postDemande, name='post_demande'),
    path('checkAvis/', CheckAvisAPI.as_view(), name='check-avis'),


    path('demandes/', DemandeListCreateAPIView.as_view(), name='demande-list-create'),
    path('demandes/<int:id>/', DemandeDetailAPIView.as_view(), name='demande-detail'),

    path("avis/client/", avis_par_client, name="avis_par_client"),
    path("avis/entreprise/", avis_par_entreprise, name="avis_par_entreprise"),

    path("checkSuivi/", checkSuivi, name="checkSuivi"),

    

    path("liste-favoris/", ListeFavorisAPI.as_view(), name="liste_favoris"),
    path("favoris/", FavorisAPI.as_view(), name="favoris"),

    path("suivre/", SuivreAPI.as_view(), name="suivre"),
    path('entreprises/suivies/', EntreprisesSuiviesView.as_view(), name='entreprises-suivies'),


    path('avis/', AvisAPI.as_view(), name='avis-api'),

    path('predict-bien/', predict_bien_api, name='predict-bien-api'),
]

