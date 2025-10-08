import os
import django
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import OneHotEncoder, PolynomialFeatures
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
import joblib
from sklearn.linear_model import LinearRegression


# Configurer Django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backEnd.settings")
django.setup()


# lire le datasets
df = pd.read_csv("dataset_10000_lignes.csv")

# Séparer les colonnes
categorical_features = ["type_bien", "classe_energetique", "ville"]
numeric_features = ["surface", "nb_pieces", "date_construction"]


# separes les datasets en deux dataset pour les location et pour les vente
location = df["type_transaction"] == "location"
df_location = df[location]
df_vente = df[~location]
# --- creer le model pour les ventes en utilisant RandomForestRegressor----



X_vente = df_vente.drop(["prix","type_transaction"], axis=1)
y_vente = df_vente["prix"]



# Étape 1 : transformation des données

preprocessor_vente = ColumnTransformer(
    transformers=[
        ("num", "passthrough", numeric_features),
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features)
    ]
)
X_vente = preprocessor_vente.fit_transform(X_vente)  # transforme X en matrice numérique

# Étape 2 : entraînement du modèle

modelRFR = RandomForestRegressor(n_estimators=100, random_state=42)
modelRFR.fit(X_vente, y_vente)

# Sauvegarder le pipeline complet (préprocesseur + modèle)
final_pipeline = Pipeline([
    ("preprocessor", preprocessor_vente),
    ("regressor", modelRFR)
])

joblib.dump(final_pipeline, "random_forest.pkl")

# --- creer le model pour les locations en utilisant RandomForestRegressor----
X_location = df_location.drop(["prix","type_transaction"], axis=1)
y_location = df_location["prix"]


# Étape 1 : transformation des données

preprocessor_location = ColumnTransformer(
    transformers=[
        ("num", "passthrough", numeric_features),
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features)
    ]
)

X_location = preprocessor_location.fit_transform(X_location)  

# Étape 2 : entraînement du modèle

poly = PolynomialFeatures(degree=2, include_bias=False)
X_location_poly = poly.fit_transform(X_location.toarray() if hasattr(X_location, 'toarray') else X_location)

modelPOL = LinearRegression()
modelRFR.fit(X_location_poly, y_location)


# Sauvegarder le pipeline complet (préprocesseur + modèle)
final_pipeline = Pipeline([
    ("preprocessor", preprocessor_vente),
    ("polynominal", poly),
    ("regressor", modelRFR)
])

joblib.dump(final_pipeline, "model_polynominal.pkl")

