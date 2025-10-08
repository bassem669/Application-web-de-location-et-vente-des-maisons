from django.urls import path
from .views import *
urlpatterns = [
    path('entreprise/', EntrepriseAPI.as_view()), 
    path('annonce/',AnnonceAPI.as_view(), name='gerer_annonce'),
    path('traiterDemande/', traiterDemande, name='traiter_demande'),
    path('contrats/', ContratAPI.as_view(), name='contrats_api'),
    path('entreprise/<int:id>/', EntrepriseAPI.as_view(), name='entreprise-manage'),
    path('demandes/', DemandeListCreateAPIView.as_view(), name='demande-list-create'),
    path('annonce/photos/', PhotoListCreateAPIView.as_view(), name='photo-list-create'),
    path('annonce/photos/delete/', supprimer_photo, name='supprimer_photo'),


]