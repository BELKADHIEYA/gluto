
import { useState } from 'react'
import './App.css'
import logo from './assets/logo.svg'

const traductions = {
  fr: {
    accueil: 'Accueil',
    produits: 'Produits',
    apropos: 'À propos',
    bienvenue: 'Bienvenue sur Gluto',
    description: 'Découvrez et recherchez des produits alimentaires pour mieux identifier les informations sur le gluten.',
    recherche: 'Rechercher un produit',
    placeholder: 'Exemple : Spaghetti',
    bouton: 'Rechercher',
    ecrire: 'Écris le nom d’un produit.',
    attente: 'Recherche en cours...',
    resultats: 'Résultats de recherche :',
    aucun: 'Aucun produit trouvé.',
    erreur: 'Erreur : vérifie que le Backend fonctionne.',
    marque: 'Marque',
    statut: 'Statut gluten',
    verification: 'Vérification',
    titreApropos: 'À propos de Gluto',
    texteApropos: 'Gluto est une plateforme qui aide les consommateurs à rechercher des produits alimentaires et à consulter les informations disponibles sur leur composition.',
    footer: '© 2026 Gluto - Votre guide alimentaire'
  },
  ar: {
    accueil: 'الرئيسية',
    produits: 'المنتجات',
    apropos: 'حول التطبيق',
    bienvenue: 'مرحباً بكم في Gluto',
    description: 'اكتشفوا وابحثوا عن المنتجات الغذائية لمعرفة المعلومات المتوفرة حول الغلوتين.',
    recherche: 'البحث عن منتج',
    placeholder: 'مثال: Spaghetti',
    bouton: 'بحث',
    ecrire: 'اكتب اسم المنتج.',
    attente: 'جاري البحث...',
    resultats: 'نتائج البحث:',
    aucun: 'لم يتم العثور على أي منتج.',
    erreur: 'خطأ: تأكد من تشغيل الخادم.',
    marque: 'العلامة التجارية',
    statut: 'حالة الغلوتين',
    verification: 'حالة التحقق',
    titreApropos: 'حول Gluto',
    texteApropos: 'Gluto منصة تساعد المستهلكين على البحث عن المنتجات الغذائية والاطلاع على المعلومات المتوفرة حول مكوناتها.',
    footer: '© 2026 Gluto - دليلك الغذائي'
  },
  en: {
    accueil: 'Home',
    produits: 'Products',
    apropos: 'About',
    bienvenue: 'Welcome to Gluto',
    description: 'Discover and search for food products to better understand the available information about gluten.',
    recherche: 'Search for a product',
    placeholder: 'Example: Spaghetti',
    bouton: 'Search',
    ecrire: 'Enter a product name.',
    attente: 'Searching...',
    resultats: 'Search results:',
    aucun: 'No product found.',
    erreur: 'Error: check that the Backend is running.',
    marque: 'Brand',
    statut: 'Gluten status',
    verification: 'Verification',
    titreApropos: 'About Gluto',
    texteApropos: 'Gluto is a platform that helps consumers search for food products and consult available information about their composition.',
    footer: '© 2026 Gluto - Your food guide'
  }
}

function App() {
  const [nom, setNom] = useState('')
  const [produits, setProduits] = useState([])
  const [message, setMessage] = useState('')
  const [langue, setLangue] = useState('fr')

  const t = traductions[langue]

async function chargerTousLesProduits() {
  setMessage(t.attente)
  setProduits([])

  try {
    const reponse = await fetch('http://127.0.0.1:8000/produits')
    const donnees = await reponse.json()

    if (!reponse.ok || donnees.erreur) {
      throw new Error(donnees.erreur || 'Erreur du serveur')
    }

    setProduits(donnees.produits || [])
    setMessage(`${donnees.nombre_produits} produits disponibles`)
  } catch (erreur) {
    setMessage(t.erreur)
    console.error(erreur)
  }
}


async function chargerTousLesProduits() {
  setMessage(t.attente)
  setProduits([])

  try {
    const reponse = await fetch('http://127.0.0.1:8000/produits')
    const donnees = await reponse.json()

    if (!reponse.ok || donnees.erreur) {
      throw new Error(donnees.erreur || 'Erreur du serveur')
    }

    setProduits(donnees.produits || [])
    setMessage(`${donnees.nombre_produits} produits disponibles`)
  } catch (erreur) {
    setMessage(t.erreur)
    console.error(erreur)
  }
}


async function chargerTousLesProduits() {
  setMessage(t.attente)
  setProduits([])

  try {
    const reponse = await fetch('http://127.0.0.1:8000/produits')
    const donnees = await reponse.json()

    if (!reponse.ok || donnees.erreur) {
      throw new Error(donnees.erreur || 'Erreur du serveur')
    }

    setProduits(donnees.produits || [])
    setMessage(`${donnees.nombre_produits} produits disponibles`)
  } catch (erreur) {
    setMessage(t.erreur)
    console.error(erreur)
  }
}

  async function rechercher(e) {
    e.preventDefault()

    if (!nom.trim()) {
      setMessage(t.ecrire)
      return
    }

    setMessage(t.attente)
    setProduits([])

    try {
      const reponse = await fetch(
        `http://127.0.0.1:8000/rechercher?nom=${encodeURIComponent(nom)}`
      )

      const donnees = await reponse.json()

      if (donnees.erreur) {
        throw new Error(donnees.erreur)
      }

      setProduits(donnees.produits || [])
      setMessage(
        donnees.produits?.length ? t.resultats : t.aucun
      )
    } catch (erreur) {
      setMessage(t.erreur)
      console.error(erreur)
    }
  }

  return (
    <div className="app" dir={langue === 'ar' ? 'rtl' : 'ltr'}>
      <header className="header">
        <img src={logo} alt="Logo Gluto" className="logo" />

        <nav className="navigation">
          <a href="#accueil">{t.accueil}</a>
          <a href="#recherche">{t.produits}</a>
          <a href="#apropos">{t.apropos}</a>
        </nav>

        <select
          value={langue}
          onChange={(e) => {
            setLangue(e.target.value)
            setMessage('')
          }}
          aria-label="Choisir la langue"
        >
          <option value="fr">Français</option>
          <option value="ar">العربية</option>
          <option value="en">English</option>
        </select>
      </header>

      <main>
        <section className="hero" id="accueil">
          <h1>{t.bienvenue}</h1>

          <p className="description">{t.description}</p>

          <div className="search-section" id="recherche">
            <h2>{t.recherche}</h2>
            <button type="button" onClick={chargerTousLesProduits}>
  Voir les 267 produits
</button>

            <form className="search" onSubmit={rechercher}>
              <input
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder={t.placeholder}
              />

              <button type="submit">{t.bouton}</button>
            </form>

            <p className="message">{message}</p>

            <div className="info">
              {produits.map((produit) => (
                <div className="info-card" key={produit.product_id}>
                  <h3>{produit.product_name}</h3>
                  <p>{t.marque} : {produit.brand}</p>
                  <p>{t.statut} : {produit.gluten_status}</p>
                  <p>{t.verification} : {produit.verification_status}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="about" id="apropos">
          <h2>{t.titreApropos}</h2>
          <p>{t.texteApropos}</p>
        </section>
      </main>

      <footer>
        <p>{t.footer}</p>
      </footer>
    </div>
  )
}

export default App 

async function chargerTousLesProduits() {
  setMessage(t.attente)

  try {
    const reponse = await fetch('http://127.0.0.1:8000/produits')
    const donnees = await reponse.json()

    if (donnees.erreur) {
      throw new Error(donnees.erreur)
    }

    setProduits(donnees.produits || [])
    setMessage(`${donnees.nombre_produits} produits disponibles`)
  } catch (erreur) {
    setMessage(t.erreur)
    console.error(erreur)
  }
}

