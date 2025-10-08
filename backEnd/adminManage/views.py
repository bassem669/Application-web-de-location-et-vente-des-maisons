from django.shortcuts import render
import immobilier.models  as immoMdls
from rest_framework.views import APIView
from rest_framework.decorators import api_view
import immobilier.serializers as  immoSeri

from rest_framework import status
from rest_framework.response import Response
from django.utils import timezone

@api_view(["GET"])
def getAnnonce(request) :
    annonce = immoMdls.Annonce.objects.all()
    serializer = immoSeri.AnnonceSerializer(annonce,many=True)
    return Response(serializer.data,status=status.HTTP_200_OK)

@api_view(['PUT'])
def organisierAnnonce(request) :
    annonce_id = request.data.get("id")
    statut = request.data.get("statut")
    if not annonce_id :
        return Response({"error" : "ID d'annonce manquant"}, status=status.HTTP_400_BAD_REQUEST)
    
    try : 
        annonce = immoMdls.Annonce.objects.get(id=annonce_id)
    except immoMdls.Annonce.DoesNotExist :
        return Response({"error" : 'annonce non trouvé'}, status=status.HTTP_404_NOT_FOUND)
    
    annonce.statut = statut
    annonce.save()
    return Response({"msg": "Le statut a été mis à jour"}, status=status.HTTP_200_OK)
    

@api_view(["GET"])
def getUser(request):
    utilisateurs = immoMdls.Utilisateur.objects.all()
    serializer = immoSeri.UtilisateurSerializer(utilisateurs, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(["DELETE"])
def supprimerUser(request):
    user_id = request.data.get("id")
    if not user_id:
        return Response({"error": "ID utilisateur manquant"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = immoMdls.Utilisateur.objects.get(id=user_id)

        user.delete()
        return Response({"msg": f"user supprimé avec succès"}, status=status.HTTP_200_OK)
    except immoMdls.Utilisateur.DoesNotExist:
        return Response({"error": "Utilisateur non trouvé"}, status=status.HTTP_404_NOT_FOUND)
    
@api_view(["PUT"])
def modifierRole(request) :
    user_id = request.data.get("id")
    nvRoles = request.data.get('nvRole')
    if not user_id:
        return Response({"error": "ID utilisateur manquant"}, status=status.HTTP_400_BAD_REQUEST)

    roles_valides = ['admin', 'client', 'entrepreneur']
    for role in nvRoles:
        if role not in roles_valides:
            return Response({"error": f"Rôle invalide: {role}"}, status=status.HTTP_400_BAD_REQUEST)

    try : 
        user = immoMdls.Utilisateur.objects.get(id=user_id)
    except immoMdls.Utilisateur.DoesNotExist :
        return Response({"error" : 'Utilisateur non trouvé'}, status=status.HTTP_404_BAD_REQUEST)
    
    user.roles = nvRoles
    user.save()
    return Response({"msg": f"role est modifieé avec succès"}, status=status.HTTP_200_OK)


    

