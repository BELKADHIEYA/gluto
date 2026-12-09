
import { useState } from 'react'

function Contact({ langue = 'fr' }) {
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [confirmation, setConfirmation] = useState('')

  const textes = {
    fr: {
      titre: 'Contactez GLUTTELA',
      description: "Une question ou une suggestion ? Contactez l'équipe GLUTTELA. Nous serons ravis de vous répondre.",
      nom: 'Votre nom',
      email: 'Votre adresse e-mail',
      message: 'Votre message',
      envoyer: 'Envoyer',
      merci: 'Merci pour votre message !'
    },
    en: {
      titre: 'Contact GLUTO',
      description: 'Do you have a question or suggestion? We would be happy to hear from you.',
      nom: 'Your name',
      email: 'Your email address',
      message: 'Your message',
      envoyer: 'Send',
      merci: 'Thank you for your message!'
    },
    ar: {
      titre: 'اتصل بنا',
      description: 'هل لديك سؤال أو اقتراح؟ يسعدنا تلقي رسالتك.',
      nom: 'اسمك',
      email: 'بريدك الإلكتروني',
      message: 'رسالتك',
      envoyer: 'إرسال',
      merci: 'شكراً على رسالتك!'
    }
  }

  const t = textes[langue] || textes.fr

  function envoyer(e) {
    e.preventDefault()
    setConfirmation(t.merci)
    setNom('')
    setEmail('')
    setMessage('')
  }

  return (
    <section
      className="contact"
      id="contact"
      dir={langue === 'ar' ? 'rtl' : 'ltr'}
    >
      <h2>{t.titre}</h2>
      <p>{t.description}</p>

      <form onSubmit={envoyer}>
        <input
          type="text"
          placeholder={t.nom}
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder={t.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <textarea
          placeholder={t.message}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />

        <button type="submit">{t.envoyer}</button>
      </form>

      {confirmation && <p>{confirmation}</p>}
    </section>
  )
}

export default Contact
