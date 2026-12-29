import React, { useState } from 'react';
import STORE, { whatsappLink } from '../config/store';
import './InfoPages.css';

const Contact = () => {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  // There is no contact endpoint on the backend, so the message goes out through WhatsApp.
  const handleSubmit = (e) => {
    e.preventDefault();
    window.open(whatsappLink(`Hello ${STORE.name}, this is ${name.trim()}.\n\n${message.trim()}`), '_blank', 'noopener');
  };

  return (
    <div className="container dt-info">
      <h1>Contact {STORE.name}</h1>
      <div className="dt-info-split">
        <div>
          <dl className="dt-contact">
            <dt>Phone</dt>
            <dd><a href={STORE.phoneHref}>{STORE.phoneDisplay}</a></dd>
            <dt>Shop address</dt>
            <dd>
              {STORE.addressLine1}<br />
              {STORE.addressLine2}<br />
              <a href={STORE.mapUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
            </dd>
          </dl>
          <img src="/assets/brand/side-contact.webp" alt="" width="640" height="560" loading="lazy" />
        </div>
        <form className="dt-form" onSubmit={handleSubmit}>
          <h2>Send us a message</h2>
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
          <label htmlFor="contact-message">What do you need?</label>
          <textarea id="contact-message" rows="6" required value={message} onChange={(e) => setMessage(e.target.value)} />
          <button type="submit" className="dt-btn">Send on WhatsApp</button>
          <p>This opens WhatsApp with your message ready to send.</p>
        </form>
      </div>
    </div>
  );
};

export default Contact;
