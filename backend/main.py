
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from pathlib import Path

app = FastAPI(title="Gluto API")

# Autoriser la communication avec le site web
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://gluto-website-tunisie.onrender.com"
],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Chemin du fichier Excel
FICHIER_EXCEL = (
    Path(__file__).parent
    / "data"
    / "Tunisia_Gluten_Free_Dataset_v1.1nidhal1.xlsx"
)


# Fonction pour charger les produits et les aliments
def charger_tous_les_produits():
    produits = pd.read_excel(
        FICHIER_EXCEL,
        sheet_name="Products"
    ).dropna(how="all")

    aliments = pd.read_excel(
        FICHIER_EXCEL,
        sheet_name="Generic_Foods"
    ).dropna(how="all")

    produits["type"] = "Produit de marque"
    aliments["type"] = "Aliment générique"

    df = pd.concat(
        [produits, aliments],
        ignore_index=True,
        sort=False
    )

    return df.fillna("")


# Page d'accueil
@app.get("/")
def accueil():
    return {
        "message": "Bienvenue sur Gluto",
        "status": "Application fonctionne"
    }


# Afficher tous les produits
@app.get("/produits")
def lire_produits():
    try:
        df = charger_tous_les_produits()

        return {
            "nombre_produits": len(df),
            "produits": df.to_dict(orient="records")
        }

    except Exception as erreur:
        return {"erreur": str(erreur)}


# Rechercher un produit par nom ou marque
@app.get("/rechercher")

@app.get("/rechercher")
def rechercher_produit(nom: str):
    try:
        df = charger_tous_les_produits()

        # Choisir uniquement les colonnes des noms et des marques
        colonnes = [
            colonne for colonne in ["product_name", "brand", "food_name"]
            if colonne in df.columns
        ]

        # Recherche uniquement dans ces colonnes
        masque = df[colonnes].apply(
            lambda colonne: colonne.astype(str).str.contains(
                nom,
                case=False,
                na=False,
                regex=False
            )
        ).any(axis=1)

        resultat = df[masque]

        return {
            "nombre_resultats": len(resultat),
            "produits": resultat.to_dict(orient="records")
        }

    except Exception as erreur:
        return {"erreur": str(erreur)}


# Informations sur les feuilles Excel
@app.get("/inspecter")
def inspecter_excel():
    try:
        fichier = pd.ExcelFile(FICHIER_EXCEL)
        resultat = {}

        for feuille in fichier.sheet_names:
            df = pd.read_excel(
                FICHIER_EXCEL,
                sheet_name=feuille,
                nrows=5
            )

            resultat[feuille] = {
                "colonnes": list(df.columns),
                "exemples": df.fillna("").to_dict(
                    orient="records"
                )
            }

        return {
            "feuilles": fichier.sheet_names,
            "details": resultat
        }

    except Exception as erreur:
        return {"erreur": str(erreur)}


# Statistiques de la base de données
@app.get("/statistiques")
def statistiques():
    try:
        produits = pd.read_excel(
            FICHIER_EXCEL,
            sheet_name="Products"
        ).dropna(how="all")

        aliments = pd.read_excel(
            FICHIER_EXCEL,
            sheet_name="Generic_Foods"
        ).dropna(how="all")

        return {
            "produits_de_marque": len(produits),
            "aliments_generiques": len(aliments),
            "total": len(produits) + len(aliments)
        }

    except Exception as erreur:
        return {"erreur": str(erreur)}
