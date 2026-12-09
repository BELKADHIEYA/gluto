
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

const API_URL = 'https://gluto-backend.onrender.com';

export default function HomeScreen() {
  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState<any[]>([]);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');
  const [rechercheEffectuee, setRechercheEffectuee] = useState(false);

  async function rechercherProduit() {
    if (!recherche.trim()) {
      setErreur('Veuillez saisir un produit.');
      return;
    }

    setChargement(true);
    setErreur('');
    setResultats([]);
    setRechercheEffectuee(true);

    try {
      const response = await fetch(
        `${API_URL}/rechercher?nom=${encodeURIComponent(recherche.trim())}`
      );

      if (!response.ok) {
        throw new Error('Erreur lors de la recherche.');
      }

      const data = await response.json();
      setResultats(data.produits || []);
    } catch (error) {
  console.log('ERREUR GLUTO :', error);
  setErreur(
    error instanceof Error
      ? error.message
      : 'Erreur inconnue lors de la recherche.'
  );
}
    finally {
      setChargement(false);
    }
  }

  function getNom(produit: any) {
    return (
      produit.product_name_fr ||
      produit.food_name_fr ||
      produit.product_name ||
      produit.food_name ||
      'Produit sans nom'
    );
  }

  function getStatut(produit: any) {
    if (
      produit.gluten_status === 'GLUTEN_FREE_VERIFIED' &&
      produit.verification_status === 'VERIFIED_ON_LABEL'
    ) {
      return 'Sans gluten vérifié sur étiquette';
    }

    if (produit.gluten_status === 'CONTAINS_GLUTEN') {
      return 'Contient du gluten';
    }

    return 'Impossible de confirmer : vérifiez l’étiquette.';
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.logo}>GLUTO</Text>
        <Text style={styles.slogan}>
          Votre assistant alimentaire en Tunisie
        </Text>

        <View style={styles.card}>
          <Text style={styles.title}>Vérifiez vos produits</Text>

          <Text style={styles.description}>
            Recherchez un produit pour connaître son statut concernant le gluten.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Exemple : Riz, Biscuit Saïda..."
            value={recherche}
            onChangeText={setRecherche}
            onSubmitEditing={rechercherProduit}
          />

          <Pressable
            style={styles.button}
            onPress={rechercherProduit}
            disabled={chargement}
          >
            <Text style={styles.buttonText}>Rechercher</Text>
          </Pressable>
        </View>

        {chargement && (
          <ActivityIndicator size="large" color="#42A5D9" />
        )}

        {erreur !== '' && (
          <Text style={styles.error}>{erreur}</Text>
        )}

        {rechercheEffectuee && !chargement && !erreur && (
          <View style={styles.results}>
            <Text style={styles.resultsTitle}>
              {resultats.length} résultat(s)
            </Text>

            {resultats.length === 0 ? (
              <Text>Aucun produit trouvé.</Text>
            ) : (
              resultats.map((produit, index) => (
                <View
                  key={produit.product_id || produit.generic_id || index}
                  style={styles.product}
                >
                  <Text style={styles.productName}>
                    {getNom(produit)}
                  </Text>

                  {produit.brand ? (
                    <Text style={styles.brand}>
                      Marque : {produit.brand}
                    </Text>
                  ) : null}

                  <Text style={styles.status}>
                    {getStatut(produit)}
                  </Text>

                  {produit.notes ? (
                    <Text style={styles.notes}>
                      {produit.notes}
                    </Text>
                  ) : null}
                </View>
              ))
            )}
          </View>
        )}

        <Text style={styles.info}>
          GLUTO vous aide à mieux comprendre les étiquettes alimentaires.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F8FC',
  },
  content: {
    flexGrow: 1,
    padding: 24,
  },
  logo: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#42A5D9',
    textAlign: 'center',
    marginTop: 30,
  },
  slogan: {
    fontSize: 15,
    color: '#795548',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 35,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 18,
    elevation: 3,
    marginBottom: 25,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#795548',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#555555',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#B8D9EA',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#42A5D9',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  results: {
    gap: 12,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#795548',
  },
  product: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    gap: 7,
  },
  productName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#42A5D9',
  },
  brand: {
    color: '#795548',
  },
  status: {
    color: '#333333',
    fontWeight: '600',
  },
  notes: {
    color: '#666666',
  },
  error: {
    color: '#C62828',
    textAlign: 'center',
    marginVertical: 15,
  },
  info: {
    textAlign: 'center',
    color: '#795548',
    marginTop: 30,
    lineHeight: 22,
  },
});
