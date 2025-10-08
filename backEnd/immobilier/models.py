from django.db import models
from django.contrib.auth.hashers import make_password
from django.contrib.auth.hashers import check_password, make_password

def default_roles():
    return ["client"]
# ----------------- Utilisateur -----------------
class Utilisateur(models.Model):
    ROLES = (
        ('admin', 'Administrateur'),
        ('client', 'Client'),
        ('entrepreneur', 'Entrepreneur'),
    )

    nom = models.CharField(max_length=255)
    prenom = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    mot_de_passe = models.CharField(max_length=255)
    date_naissance = models.DateField()
    telephone = models.CharField(max_length=20)
    adresse = models.CharField(max_length=255)

    nb_demandes = models.IntegerField(default=0, null=True, blank=True)  

    roles = models.JSONField(default=default_roles)    
    
    cree_le = models.DateTimeField(auto_now_add=True)
    maj_le = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.nom} {self.prenom} ({self.roles})"
    
    def set_password(self, raw_password):
        self.mot_de_passe = make_password(raw_password)
        self.save()

    def check_password(self, raw_password):
        return check_password(raw_password, self.mot_de_passe)


class Entreprise(models.Model):
    nom_entreprise = models.CharField(max_length=255)
    adresse = models.CharField(max_length=255)
    code_postal = models.CharField(max_length=10)
    ville = models.CharField(max_length=255)
    email_contact = models.EmailField()
    telephone = models.CharField(max_length=20)
    entrepreneur = models.OneToOneField(Utilisateur, on_delete=models.CASCADE, related_name="entreprise")
    cree_le = models.DateTimeField(auto_now_add=True)
    maj_le = models.DateTimeField(auto_now=True)
    avisMoyen = models.FloatField(null=True, blank=True) 
    nb_suivre = models.IntegerField(default=0, null=True, blank=True) 
    nb_annonce = models.IntegerField(default=0, null=True, blank=True)


# ----------------- Suivi -----------------
class Suivi(models.Model):
    client = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name="suivis")
    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE, related_name="suivis")
    date_suivi = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("client", "entreprise")


# ----------------- Avis -----------------
class Avis(models.Model):
    note = models.IntegerField()
    commentaire = models.TextField()
    date_avis = models.DateTimeField(auto_now_add=True)
    client = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)
    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE)
    
# ----------------- Adresse -----------------
class Adresse(models.Model):
    adresse_immobilier = models.CharField(max_length=255)
    code_postal = models.CharField(max_length=10)
    ville = models.CharField(max_length=255)
    pays = models.CharField(max_length=255, default='France')
    bien = models.OneToOneField("BienImmobilier", on_delete=models.CASCADE, related_name="adresse")

# ----------------- Photo -----------------
class Photo(models.Model):
    url = models.ImageField(upload_to="photos/%Y/%m/%d/")
    ordre = models.IntegerField()
    legende = models.CharField(max_length=255, null=True, blank=True)
    bien = models.ForeignKey("BienImmobilier", on_delete=models.CASCADE, related_name="photos")

    
# ----------------- Bien Immobilier -----------------
class BienImmobilier(models.Model):
    description = models.TextField()
    reference = models.CharField(max_length=255)
    surface = models.IntegerField()
    nb_pieces = models.IntegerField()
    type_bien = models.CharField(max_length=50)
    prix = models.FloatField()
    classe_energetique = models.CharField(max_length=2)
    date_construction = models.DateField()
    cree_le = models.DateTimeField(auto_now_add=True)
    maj_le = models.DateTimeField(auto_now=True)
    annonce = models.OneToOneField('Annonce', on_delete=models.CASCADE, null=True, blank=True, related_name='bien')

# ----------------- Annonce -----------------
class Annonce(models.Model):
    titre = models.CharField(max_length=255)
    description = models.TextField()
    statut = models.CharField(max_length=255, default="En attente")
    etat = models.CharField(max_length=255, null=True, blank=True)
    type_transaction = models.CharField(max_length=50)
    cree_le = models.DateTimeField(auto_now_add=True)
    maj_le = models.DateTimeField(auto_now=True)
    nb_favoris = models.IntegerField(default=0, null=True, blank=True) 
    nb_vue = models.IntegerField(default=0, null=True, blank=True)
    nb_demande = models.IntegerField(default=0, null=True, blank=True)
    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE)

# ----------------- Demande -----------------
class Demande(models.Model):
    type_transaction = models.CharField(max_length=50)
    message = models.TextField()
    date_demande = models.DateTimeField(auto_now_add=True)
    montant_proposee = models.FloatField()
    statut = models.CharField(max_length=50, default='en_attente')
    client = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name="client")
    annonce = models.ForeignKey(Annonce, on_delete=models.CASCADE, related_name="annonce")
    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE, related_name="entreprise")

# ----------------- Favoris -----------------
class ListeFavoris(models.Model):
    nom = models.CharField(max_length=255)
    client = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)
    date_creation = models.DateTimeField(auto_now_add=True)

class Favoris(models.Model):
    liste = models.ForeignKey(ListeFavoris, on_delete=models.CASCADE, related_name="favoris")
    annonce = models.ForeignKey(Annonce, on_delete=models.CASCADE, related_name="znnonce")
    date_ajout = models.DateTimeField(auto_now_add=True)

# ----------------- Contrat -----------------
class Contrat(models.Model):
    type_contrat = models.CharField(max_length=50)
    date_debut = models.DateField()
    date_fin = models.DateField(null=True, blank=True)
    montant = models.DecimalField(max_digits=10, decimal_places=2)
    signature_client = models.DateField(null=True, blank=True)
    signature_entreprise = models.DateField(null=True, blank=True)
    statut = models.CharField(max_length=50, default='en_attente_signature')
    signe_le = models.DateTimeField(auto_now_add=True)

    client = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)
    bien = models.ForeignKey(BienImmobilier, on_delete=models.CASCADE)
    annonce = models.OneToOneField(Annonce, on_delete=models.CASCADE)
    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE)
