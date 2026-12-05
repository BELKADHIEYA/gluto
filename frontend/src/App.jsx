
import { useState } from 'react'
import Contact from './Contact'

function App() {
  const [langue, setLangue] = useState('fr')
  const [recherche, setRecherche] = useState('')
  const [resultats, setResultats] = useState([])
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  const textes = {
    fr: {
      accueil: 'Accueil',
      produits: 'Produits',
      apropos: 'À propos',
      titre: 'Bienvenue sur GLUTO',
      description: 'Trouvez des informations sur le gluten dans les produits alimentaires en Tunisie.',
      recherche: 'Rechercher un produit...',
      chercher: 'Rechercher',
      aucun: 'Aucun résultat trouvé.',
      chargement: 'Recherche en cours...',
      erreur: 'Impossible de contacter le serveur.'
    },
    en: {
      accueil: 'Home',
      produits: 'Products',
      apropos: 'About',
      titre: 'Welcome to GLUTO',
      description: 'Find information about gluten in food products in Tunisia.',
      recherche: 'Search for a product...',
      chercher: 'Search',
      aucun: 'No results found.',
      chargement: 'Searching...',
      erreur: 'Unable to contact the server.'
    },
    ar: {
      accueil: 'الرئيسية',
      produits: 'المنتجات',
      apropos: 'من نحن',
      titre: 'مرحباً بكم في GLUTO',
      description: 'ابحث عن معلومات حول الغلوتين في المنتجات الغذائية في تونس.',
      recherche: 'ابحث عن منتج...',
      chercher: 'بحث',
      aucun: 'لم يتم العثور على نتائج.',
      chargement: 'جاري البحث...',
      erreur: 'تعذر الاتصال بالخادم.'
    }
  }

  const t = textes[langue]

  async function rechercherProduit(e) {
    e.preventDefault()

    if (!recherche.trim()) return

    setChargement(true)
    setErreur('')
    setResultats([])

    try {
      const reponse = await fetch(
  `https://gluto-backend.onrender.com/rechercher?nom=${encodeURIComponent(recherche)}`
)

      if (!reponse.ok) {
        throw new Error('Erreur serveur')
      }

      const donnees = await reponse.json()
      setResultats(donnees.produits || [])
      console.log("Résultats reçus :", donnees.produits)
    } catch (error) {
      setErreur(t.erreur)
    } finally {
      setChargement(false)
    }
  }

  return (
    <div dir={langue === 'ar' ? 'rtl' : 'ltr'}>
      <header>
        <h1>GLUTO</h1>

        <nav>
          <a href="#accueil">{t.accueil}</a>
          <a href="#produits">{t.produits}</a>
          <a href="#apropos">{t.apropos}</a>
          <a href="#contact">Contact</a>
        </nav>

        <select
          value={langue}
          onChange={(e) => setLangue(e.target.value)}
        >
          <option value="fr">🇫🇷 Français</option>
          <option value="ar">🇹🇳 العربية</option>
          <option value="en">🇬🇧 English</option>
        </select>
      </header>

      <main>
        <section id="accueil">
          <h2>{t.titre}</h2>
          <p>{t.description}</p>
        </section>

        <section id="produits">
          <form onSubmit={rechercherProduit}>
            <input
              type="text"
              placeholder={t.recherche}
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
            />
            <button type="submit">{t.chercher}</button>
          </form>

          
{chargement && <p>{t.chargement}</p>}

{erreur && <p>{erreur}</p>}

{!chargement && !erreur && recherche.trim() && resultats.length === 0 && (
  <p>{t.aucun}</p>
)}

{!chargement && !erreur && resultats.length > 0 && (
  <p>{resultats.length} résultat(s) trouvé(s)</p>
)}

<div className="resultats">
  {resultats.map((produit, index) => (
    <article key={produit.product_id || produit.food_id || index}>
      <h3>
        {produit.product_name_fr ||
          produit.food_name_fr ||
          produit.product_name ||
          produit.food_name ||
          produit.product_name_ar ||
          produit.food_name_ar ||
          'Produit'}
      </h3>

      <p>Marque : {produit.brand || 'Non précisée'}</p>
      <p>Statut gluten : {produit.gluten_status || produit.generic_status || 'À vérifier'}</p>
      <p>Vérification : {produit.verification_status || 'Non vérifié'}</p>
    </article>
  ))}
</div>
</section>

        <section id="apropos">
          <h2>{t.apropos}</h2>
          <p>{t.description}</p>
        </section>

        <Contact langue={langue} />
      </main>
    </div>
  )
}

export default App
