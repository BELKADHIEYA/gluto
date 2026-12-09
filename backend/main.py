
import os
import re
import unicodedata
import hashlib
import secrets
import hmac

from datetime import datetime, timedelta, timezone
from pathlib import Path

import pandas as pd

from fastapi import (
    FastAPI,
    HTTPException,
    Depends,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field

from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
)
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from sqlalchemy.exc import IntegrityError

from jose import jwt, JWTError


# --------------------------------------------------
# 1. CONFIGURATION DE L'APPLICATION
# --------------------------------------------------

app = FastAPI(title="GLUTTELA API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8086",
        "http://127.0.0.1:8086",
        "https://gluto-website-tunisie.onrender.com",
        "https://gluttela-issig.onrender.com",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# 2. CONNEXION A POSTGRESQL
# --------------------------------------------------

DATABASE_URL = os.getenv("DATABASE_URL")

# Compatibilité avec les anciennes adresses PostgreSQL
if DATABASE_URL and DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgres://",
        "postgresql://",
        1
    )

engine = None
SessionLocal = None

Base = declarative_base()

if DATABASE_URL:
    engine = create_engine(
        DATABASE_URL,
        pool_pre_ping=True
    )

    SessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine
    )


# --------------------------------------------------
# 3. TABLE DES UTILISATEURS
# --------------------------------------------------

class Utilisateur(Base):
    __tablename__ = "utilisateurs"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), nullable=False)
    email = Column(String(254), unique=True, index=True, nullable=False)
    mot_de_passe_hash = Column(String(300), nullable=False)


# Créer la table si la base est accessible
if engine:
    try:
        Base.metadata.create_all(bind=engine)
        print("Connexion PostgreSQL réussie.")
    except Exception as erreur:
        print("Erreur PostgreSQL :", erreur)


# --------------------------------------------------
# 4. MODELES DES DONNEES
# --------------------------------------------------

class ContactMessage(BaseModel):
    nom: str
    email: str
    message: str


class Inscription(BaseModel):
    nom: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=254)
    mot_de_passe: str = Field(min_length=8, max_length=128)


class Connexion(BaseModel):
    email: str
    mot_de_passe: str


# --------------------------------------------------
# 5. GESTION DE LA BASE DE DONNEES
# --------------------------------------------------

def obtenir_db():
    if SessionLocal is None:
        raise HTTPException(
            status_code=503,
            detail="La base de données n'est pas configurée."
        )

    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# --------------------------------------------------
# 6. SECURISATION DES MOTS DE PASSE
# --------------------------------------------------

def hasher_mot_de_passe(mot_de_passe: str):
    sel = secrets.token_bytes(16)

    resultat = hashlib.pbkdf2_hmac(
        "sha256",
        mot_de_passe.encode("utf-8"),
        sel,
        600000
    )

    return (
        "pbkdf2_sha256$600000$"
        + sel.hex()
        + "$"
        + resultat.hex()
    )


def verifier_mot_de_passe(
    mot_de_passe: str,
    mot_de_passe_hash: str
):
    try:
        algorithme, iterations, sel, resultat = (
            mot_de_passe_hash.split("$")
        )

        if algorithme != "pbkdf2_sha256":
            return False

        nouveau_hash = hashlib.pbkdf2_hmac(
            "sha256",
            mot_de_passe.encode("utf-8"),
            bytes.fromhex(sel),
            int(iterations)
        )

        return hmac.compare_digest(
            nouveau_hash.hex(),
            resultat
        )

    except (ValueError, TypeError):
        return False


# --------------------------------------------------
# 7. CONNEXION SECURISEE AVEC UN TOKEN
# --------------------------------------------------

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = "HS256"
DUREE_TOKEN_MINUTES = 60

securite = HTTPBearer()


def creer_token(utilisateur_id: int):

    if not JWT_SECRET_KEY:
        raise HTTPException(
            status_code=503,
            detail="La clé de sécurité JWT n'est pas configurée."
        )

    expiration = datetime.now(timezone.utc) + timedelta(
        minutes=DUREE_TOKEN_MINUTES
    )

    donnees = {
        "sub": str(utilisateur_id),
        "exp": expiration
    }

    return jwt.encode(
        donnees,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )


def obtenir_utilisateur_connecte(
    credentials: HTTPAuthorizationCredentials = Depends(securite),
    db: Session = Depends(obtenir_db)
):

    if not JWT_SECRET_KEY:
        raise HTTPException(
            status_code=503,
            detail="La clé de sécurité JWT n'est pas configurée."
        )

    try:
        donnees = jwt.decode(
            credentials.credentials,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        utilisateur_id = int(donnees.get("sub"))

    except (JWTError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Connexion expirée ou invalide."
        )

    utilisateur = db.query(Utilisateur).filter(
        Utilisateur.id == utilisateur_id
    ).first()

    if not utilisateur:
        raise HTTPException(
            status_code=401,
            detail="Utilisateur introuvable."
        )

    return utilisateur


# --------------------------------------------------
# 8. PAGE D'ACCUEIL
# --------------------------------------------------

@app.get("/")
def accueil():
    return {
        "message": "Bienvenue sur GLUTTELA",
        "status": "Application fonctionne"
    }


# --------------------------------------------------
# 9. INSCRIPTION
# --------------------------------------------------

@app.post("/inscription")
def inscrire_utilisateur(
    donnees: Inscription,
    db: Session = Depends(obtenir_db)
):

    email = donnees.email.strip().lower()

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(
            status_code=400,
            detail="Adresse email invalide."
        )

    utilisateur_existant = db.query(Utilisateur).filter(
        Utilisateur.email == email
    ).first()

    if utilisateur_existant:
        raise HTTPException(
            status_code=409,
            detail="Cette adresse email est déjà utilisée."
        )

    nouvel_utilisateur = Utilisateur(
        nom=donnees.nom.strip(),
        email=email,
        mot_de_passe_hash=hasher_mot_de_passe(
            donnees.mot_de_passe
        )
    )

    db.add(nouvel_utilisateur)

    try:
        db.commit()
        db.refresh(nouvel_utilisateur)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cette adresse email est déjà utilisée."
        )

    token = creer_token(nouvel_utilisateur.id)

    return {
        "success": True,
        "message": "Compte créé avec succès.",
        "access_token": token,
        "token_type": "bearer",
        "utilisateur": {
            "id": nouvel_utilisateur.id,
            "nom": nouvel_utilisateur.nom,
            "email": nouvel_utilisateur.email
        }
    }


# --------------------------------------------------
# 10. CONNEXION
# --------------------------------------------------

@app.post("/connexion")
def connecter_utilisateur(
    donnees: Connexion,
    db: Session = Depends(obtenir_db)
):

    email = donnees.email.strip().lower()

    utilisateur = db.query(Utilisateur).filter(
        Utilisateur.email == email
    ).first()

    if not utilisateur or not verifier_mot_de_passe(
        donnees.mot_de_passe,
        utilisateur.mot_de_passe_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Email ou mot de passe incorrect."
        )

    token = creer_token(utilisateur.id)

    return {
        "success": True,
        "message": "Connexion réussie.",
        "access_token": token,
        "token_type": "bearer",
        "utilisateur": {
            "id": utilisateur.id,
            "nom": utilisateur.nom,
            "email": utilisateur.email
        }
    }


# --------------------------------------------------
# 11. INFORMATIONS DU COMPTE CONNECTE
# --------------------------------------------------

@app.get("/mon-compte")
def mon_compte(
    utilisateur: Utilisateur = Depends(
        obtenir_utilisateur_connecte
    )
):

    return {
        "id": utilisateur.id,
        "nom": utilisateur.nom,
        "email": utilisateur.email
    }


# --------------------------------------------------
# 12. CHARGEMENT DES PRODUITS EXCEL
# --------------------------------------------------

FICHIER_EXCEL = (
    Path(__file__).parent
    / "data"
    / "Tunisia_Gluten_Free_Dataset_v1.1nidhal1.xlsx"
)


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


# --------------------------------------------------
# 13. AFFICHER TOUS LES PRODUITS
# --------------------------------------------------

@app.get("/produits")
def afficher_produits():

    df = charger_tous_les_produits()

    return {
        "nombre_resultats": len(df),
        "produits": df.to_dict(orient="records")
    }


# --------------------------------------------------
# 14. VERIFIER UN ALIMENT PARTICULIER
# --------------------------------------------------

@app.get("/verifier-g018")
def verifier_g018():

    df = charger_tous_les_produits()

    if "generic_id" not in df.columns:
        return {"produits": []}

    ligne = df[df["generic_id"] == "G018"]

    colonnes = [
        "generic_id",
        "food_name",
        "food_name_fr",
        "food_name_ar",
        "food_name_en"
    ]

    colonnes = [
        colonne for colonne in colonnes
        if colonne in df.columns
    ]

    return ligne[colonnes].to_dict(orient="records")


# --------------------------------------------------
# 15. RECHERCHE MULTILINGUE
# --------------------------------------------------

@app.get("/rechercher")
def rechercher_produit(nom: str):

    try:
        df = charger_tous_les_produits()

        colonnes_ar = [
            "product_name_ar",
            "food_name_ar"
        ]

        colonnes_autres = [
            "product_name",
            "product_name_fr",
            "product_name_en",
            "food_name",
            "food_name_fr",
            "food_name_en",
            "brand"
        ]

        def normaliser(texte):

            texte = unicodedata.normalize(
                "NFKC",
                str(texte)
            ).casefold()

            texte = "".join(
                c for c in texte
                if unicodedata.category(c) != "Mn"
            )

            texte = texte.replace("ـ", "")
            texte = texte.replace("أ", "ا")
            texte = texte.replace("إ", "ا")
            texte = texte.replace("آ", "ا")
            texte = texte.replace("ى", "ي")

            return texte.strip()

        recherche = normaliser(nom)

        if not recherche:
            return {
                "nombre_resultats": 0,
                "produits": []
            }

        synonymes = {
            "pain": ["خبز", "الخبز", "bread"],
            "خبز": ["الخبز", "pain", "bread"],
            "bread": ["pain", "خبز", "الخبز"],

            "riz": ["أرز", "الرز", "rice"],
            "أرز": ["الرز", "riz", "rice"],
            "rice": ["riz", "أرز", "الرز"],

            "سباقتي": ["سباغيتي", "سباغتي", "spaghetti"],
            "سباغتي": ["سباغيتي", "سباقتي", "spaghetti"],
            "سباغيتي": ["سباقتي", "سباغتي", "spaghetti"],
            "spaghetti": ["سباغيتي", "سباقتي", "سباغتي"]
        }

        est_arabe = any(
            "\u0600" <= caractere <= "\u06ff"
            for caractere in recherche
        )

        colonnes = (
            colonnes_ar
            if est_arabe
            else colonnes_ar + colonnes_autres
        )

        colonnes = [
            colonne for colonne in colonnes
            if colonne in df.columns
        ]

        termes = [
            recherche
        ] + synonymes.get(recherche, [])

        masque = pd.Series(False, index=df.index)

        for colonne in colonnes:

            valeurs = (
                df[colonne]
                .fillna("")
                .astype(str)
                .map(normaliser)
            )

            for terme in termes:

                masque |= valeurs.apply(
                    lambda valeur: normaliser(terme)
                    in valeur.split()
                )

        resultat = df[masque]

        return {
            "nombre_resultats": len(resultat),
            "produits": resultat.to_dict(
                orient="records"
            )
        }

    except Exception as erreur:
        return {"erreur": str(erreur)}


# --------------------------------------------------
# 16. INSPECTION DU FICHIER EXCEL
# --------------------------------------------------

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


# --------------------------------------------------
# 17. STATISTIQUES
# --------------------------------------------------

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


# --------------------------------------------------
# 18. FORMULAIRE CONTACT
# --------------------------------------------------

@app.post("/contact")
def recevoir_message(contact: ContactMessage):

    return {
        "success": True,
        "message": "Message reçu avec succès",
        "nom": contact.nom
    }
