
import { useState } from 'react'
import Contact from './Contact'
import './App.css'

// Adresse du backend : on la garde pour conserver la recherche.
const API_URL = 'https://gluto-backend.onrender.com'

// Textes affichés selon la langue choisie.
const textes = {
  fr: {
    accueil: 'Accueil',
    produits: 'Produits',
    apropos: 'À propos',
    titre: 'Bienvenue sur GLUTTELA',
    description: 'Trouvez des informations sur le gluten dans les produits alimentaires en Tunisie.',
    recherche: 'Rechercher un produit...',
    chercher: 'Rechercher',
    aucun: 'Aucun résultat trouvé.',
    chargement: 'Recherche en cours...',
    erreur: 'Impossible de contacter le serveur.',
    marque: 'Marque',
    statut: 'Statut gluten',
    verification: 'Vérification',
    nonPrecisee: 'Non précisée',
    aVerifier: 'À vérifier',
    nonVerifie: 'Non vérifié',
    resultats: 'résultat(s) trouvé(s)'
  },

  en: {
    accueil: 'Home',
    produits: 'Products',
    apropos: 'About',
    titre: 'Welcome to GLUTTELA',
    description: 'Find information about gluten in food products in Tunisia.',
    recherche: 'Search for a product...',
    chercher: 'Search',
    aucun: 'No results found.',
    chargement: 'Searching...',
    erreur: 'Unable to contact the server.',
    marque: 'Brand',
    statut: 'Gluten status',
    verification: 'Verification',
    nonPrecisee: 'Not specified',
    aVerifier: 'To check',
    nonVerifie: 'Not verified',
    resultats: 'result(s) found'
  },

  ar: {
    accueil: 'الرئيسية',
    produits: 'المنتجات',
    apropos: 'من نحن',
    titre: 'مرحباً بكم في GLUTTELA',
    description: 'ابحث عن معلومات حول الغلوتين في المنتجات الغذائية في تونس.',
    recherche: 'ابحث عن منتج...',
    chercher: 'بحث',
    aucun: 'لم يتم العثور على نتائج.',
    chargement: 'جاري البحث...',
    erreur: 'تعذر الاتصال بالخادم.',
    marque: 'العلامة التجارية',
    statut: 'حالة الغلوتين',
    verification: 'التحقق',
    nonPrecisee: 'غير محدد',
    aVerifier: 'يجب التحقق',
    nonVerifie: 'لم يتم التحقق',
    resultats: 'نتيجة'
  }
}

function App() {
  // Informations nécessaires à la page.
  const [langue, setLangue] = useState('fr')
  const [recherche, setRecherche] = useState('')
  const [resultats, setResultats] = useState([])
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  // Récupérer les textes de la langue sélectionnée.
  const t = textes[langue]

  // Fonction qui recherche un produit dans le backend.
  async function rechercherProduit(e) {
    e.preventDefault()

    // Ne rien rechercher si le champ est vide.
    if (!recherche.trim()) {
      setResultats([])
      setErreur('')
      return
    }

    setChargement(true)
    setErreur('')
    setResultats([])

    try {
      // Envoyer le nom du produit au serveur.
      const reponse = await fetch(
        `${API_URL}/rechercher?nom=${encodeURIComponent(recherche.trim())}`
      )

      // Vérifier si le serveur a répondu correctement.
      if (!reponse.ok) {
        throw new Error('Erreur serveur')
      }

      // Récupérer les résultats envoyés par le serveur.
      const donnees = await reponse.json()

      setResultats(donnees.produits || [])
    } catch (error) {
      // Afficher un message si la recherche échoue.
      setErreur(t.erreur)
      console.error('Erreur de recherche :', error)
    } finally {
      // Arrêter le chargement dans tous les cas.
      setChargement(false)
    }
  }

  return (
    <div className="app" dir={langue === 'ar' ? 'rtl' : 'ltr'}>

      {/* En-tête et menu de navigation */}
      <header className="header">
        <h1 className="logo">GLUTTELA</h1>

        <nav className="navigation">
          <a href="#accueil">{t.accueil}</a>
          <a href="#produits">{t.produits}</a>
          <a href="#apropos">{t.apropos}</a>
          <a href="#contact">Contact</a>
        </nav>

        {/* Choisir la langue du site */}
        <select
          value={langue}
          onChange={(e) => setLangue(e.target.value)}
          aria-label="Choisir la langue"
        >
          <option value="fr">🇫🇷 Français</option>
          <option value="ar">🇹🇳 العربية</option>
          <option value="en">🇬🇧 English</option>
        </select>
      </header>

      <main>
        {/* Section d'accueil */}
        <section id="accueil" className="hero">
          <h2>{t.titre}</h2>
          <p className="description">{t.description}</p>
        </section>

        {/* Section de recherche des produits */}
        <section id="produits" className="search-section">
          <h2>{t.produits}</h2>

          <form className="search" onSubmit={rechercherProduit}>
            <input
              type="text"
              placeholder={t.recherche}
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
            />

            <button type="submit" disabled={chargement}>
              {t.chercher}
            </button>
          </form>

          {/* Messages de recherche */}
          {chargement && <p className="message">{t.chargement}</p>}
          {erreur && <p className="message error">{erreur}</p>}

          {!chargement && !erreur && recherche.trim() && resultats.length === 0 && (
            <p className="message">{t.aucun}</p>
          )}

          {!chargement && resultats.length > 0 && (
            <p className="message">
              {resultats.length} {t.resultats}
            </p>
          )}

          {/* Afficher les produits trouvés */}
          <div className="resultats">
            {resultats.map((produit, index) => (
              <article
                className="product-card"
                key={produit.product_id || produit.food_id || index}
              >
                <h3>
                  {produit.product_name_fr ||
                    produit.food_name_fr ||
                    produit.product_name ||
                    produit.food_name ||
                    produit.product_name_ar ||
                    produit.food_name_ar ||
                    'Produit'}
                </h3>

                <p>
                  <strong>{t.marque} :</strong>{' '}
                  {produit.brand || t.nonPrecisee}
                </p>

                <p>
                  <strong>{t.statut} :</strong>{' '}
                  {produit.gluten_status || produit.generic_status || t.aVerifier}
                </p>

                <p>
                  <strong>{t.verification} :</strong>{' '}
                  {produit.verification_status || t.nonVerifie}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Présentation du projet */}
        <section id="apropos" className="about">
          <h2>{t.apropos}</h2>
          <p>{t.description}</p>
        </section>

        {/* Formulaire de contact existant */}
        <div id="contact">
          <Contact langue={langue} />
        </div>
      </main>

      {/* Pied de page */}
      <footer>
        <p>GLUTTELA - 2026</p>
      </footer>
    </div>
  )
}

export default App
