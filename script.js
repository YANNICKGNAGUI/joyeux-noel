(function () {
  const stage    = document.querySelector('.stage');
  const refus    = document.getElementById('refus');
  const oui      = document.getElementById('oui');
  const subtitle = document.getElementById('subtitle');
  const actions  = document.querySelector('.actions');
  const popup    = document.querySelector('.popup');
  const champ    = document.getElementById('champDerniere');

  const MESSAGE = "J'ai été sage cette année ! 🎄";

  let emailEnvoye = false;

  // Adresse qui reçoit la confirmation (modifiable dans config.js).
  const DEST_EMAIL = (window.CONFIG && window.CONFIG.destinataire)
    ? window.CONFIG.destinataire
    : ('yannickgnagui4' + '@' + 'gmail.com');

  // Clé Web3Forms : si elle est remplie, l'envoi marche sur n'importe quel PC.
  const CLE_WEB3FORMS = (window.CONFIG && window.CONFIG.web3formsKey) || '';

  // Serveur local d'envoi (démarré automatiquement avec Windows).
  const SERVEUR_URL = 'http://127.0.0.1:8081/send.php';
  // Page servie par le serveur → chemin relatif ; page ouverte en double-clic → adresse complète.
  const SEND_URL = (location.protocol === 'http:' || location.protocol === 'https:')
    ? 'send.php'
    : SERVEUR_URL;

  function lienMessagerie() {
    const sujet = "J'ai été sage cette année ! 🎄";
    const corps = "J'ai été sage cette année ! 🎄\n\nJoyeux Noël ! 🎅";
    return 'mailto:' + DEST_EMAIL
      + '?subject=' + encodeURIComponent(sujet)
      + '&body=' + encodeURIComponent(corps);
  }

  // Le serveur d'envoi existe-t-il sur CET ordinateur ?
  //   oui (ton PC)        -> envoi automatique par Outlook ;
  //   non (PC de la personne) -> sa messagerie s'ouvre,
  //                              l'email part de SON adresse vers la tienne.
  let modeServeur = null;
  function detecterServeur() {
    fetch(SEND_URL, { method: 'GET', headers: { 'Accept': 'application/json' } })
      .then(function (reponse) {
        return reponse.json().catch(function () { return {}; });
      })
      .then(function () { modeServeur = true; })
      .catch(function () { modeServeur = false; });
  }
  detecterServeur();

  // Envoi direct via le serveur PHP (send.php → Outlook / Gmail).
  function envoyerEmail() {
    if (emailEnvoye) return Promise.resolve({ ok: true, raison: '' });
    emailEnvoye = true;

    return new Promise(function (resolve) {
      let fini = false;
      const minuteur = setTimeout(function () {
        if (fini) return;
        fini = true;
        emailEnvoye = false;
        resolve({ ok: false, raison: 'réseau' });
      }, 60000);

      fetch(SEND_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: 'message=' + encodeURIComponent(MESSAGE)
      }).then(function (reponse) {
        return reponse.json().catch(function () {
          return {};
        }).then(function (data) {
          if (fini) return;
          fini = true;
          clearTimeout(minuteur);
          // send.php répond {"success":true} seulement si Gmail a accepté l'email.
          const ok = data.success === true || String(data.success) === 'true';
          if (!ok) emailEnvoye = false;
          resolve({ ok: ok, raison: data.message || '' });
        });
      }).catch(function () {
        if (fini) return;
        fini = true;
        clearTimeout(minuteur);
        emailEnvoye = false;
        resolve({ ok: false, raison: 'réseau' });
      });
    });
  }

  // Envoi en ligne via Web3Forms : fonctionne sur n'importe quel PC,
  // dès que la clé est renseignée dans config.js.
  function envoyerWeb3Forms() {
    if (emailEnvoye) return Promise.resolve({ ok: true, raison: '' });
    emailEnvoye = true;

    return new Promise(function (resolve) {
      let fini = false;
      const minuteur = setTimeout(function () {
        if (fini) return;
        fini = true;
        emailEnvoye = false;
        resolve({ ok: false, raison: 'réseau' });
      }, 30000);

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          access_key: CLE_WEB3FORMS,
          subject: "🎄 J'ai été sage cette année !",
          from_name: 'Lutin de Noël',
          message: MESSAGE + ' Joyeux Noël ! 🎅',
          replyto: DEST_EMAIL
        })
      }).then(function (reponse) {
        return reponse.json().catch(function () { return {}; });
      }).then(function (data) {
        if (fini) return;
        fini = true;
        clearTimeout(minuteur);
        const ok = data.success === true || String(data.success) === 'true';
        if (!ok) emailEnvoye = false;
        resolve({ ok: ok, raison: data.message || '' });
      }).catch(function () {
        if (fini) return;
        fini = true;
        clearTimeout(minuteur);
        emailEnvoye = false;
        resolve({ ok: false, raison: 'réseau' });
      });
    });
  }

  // Chaque étape : message, taille du « Oui » et position du bouton « Non ».
  const etapes = [
    { msg: 'Le Père Noël a une question très importante…', grow: 1 },
    { msg: 'Tu es vraiment sûr ?', grow: 1.08, pos: [82, 30] },
    { msg: 'Il doit y avoir une erreur…', grow: 1.14, pos: [18, 30] },
    { msg: 'Réfléchis bien, allez…', grow: 1.20, pos: [82, 20] },
    { msg: "S'il te plaît… 🥺", grow: 1.26, pos: [18, 45] },
    { msg: 'Dis oui, le traîneau t’attend…', grow: 1.32, pos: [82, 45] },
    { msg: 'Je t’en supplie… 🙏', grow: 1.38, pos: [20, 60] },
    { msg: 'Juste un petit oui…', grow: 1.44, pos: [78, 62] },
    { msg: 'Dernière chance !', grow: 1.51, pos: [18, 70] },
    { msg: 'Vraiment dernière chance…', grow: 1.58, pos: [82, 72] },
    { msg: 'Encore une dernière ?', grow: 1.66, pos: [20, 18] },
    { msg: 'Je compte jusqu’à trois…', grow: 1.74, pos: [80, 40] },
    { msg: 'C’est la dernière, promis…', grow: 1.83, pos: [30, 82] },
    { msg: 'Allez, dis oui ! 🎄', grow: 1.93, pos: [72, 84] }
  ];

  let etape = 0;
  let phase = 'question';
  // Distances proportionnelles à l'échelle du design (pour tout écran).
  const echelle = () => Math.min(stage.clientWidth / 720, stage.clientHeight / 1280);
  const zone = () => Math.max(50, 117.5 * echelle());
  const sortie = () => Math.max(82.5, 192.5 * echelle());

  // Distance jusqu'au bord le plus proche (0 si le curseur est sur le bouton) :
  // le bouton fuit dès que le curseur approche, avant qu'il puisse le toucher.
  function distanceBord(element, x, y) {
    const r = element.getBoundingClientRect();
    const dx = Math.max(r.left - x, 0, x - r.right);
    const dy = Math.max(r.top - y, 0, y - r.bottom);
    return Math.hypot(dx, dy);
  }
  let armed = true;
  let cooldown = 0;
  let pleinEcran = false;
  let champArme = true;
  let champCooldown = 0;

  function render() {
    stage.dataset.step = String(etape);
    stage.dataset.phase = phase;

    if (phase !== 'question') return;

    // Le champ « Dernière chance » revient dans la carte à chaque reset.
    if (champ.parentElement !== popup) {
      popup.appendChild(champ);
      champ.style.left = '';
      champ.style.top = '';
    }
    champArme = true;

    const e = etapes[etape];
    if (e) {
      refus.style.display = '';
      // Le bouton garde toujours le libellé « Non » pendant qu'il fuit.
      refus.textContent = 'Non';
      subtitle.textContent = e.msg;
      oui.style.setProperty('--grow', String(e.grow));
      if (e.pos) {
        stage.appendChild(refus);
        refus.style.left = e.pos[0] + '%';
        refus.style.top = e.pos[1] + '%';
      } else {
        actions.appendChild(refus);
        refus.style.left = '';
        refus.style.top = '';
      }
    } else {
      // Plus de bouton « non » : il ne reste que le grand « Oui ».
      refus.style.display = 'none';
      subtitle.textContent = 'Alors… tu dis oui ? 🎁';
      oui.style.setProperty('--grow', '2.10');
    }
  }

  function avancer() {
    if (phase !== 'question' || etape >= etapes.length) return;
    etape++;
    render();
    armed = false;
    cooldown = Date.now() + 265;
  }

  // Vrai curseur : on mesure la distance jusqu'au bord du bouton « non ».
  window.addEventListener('mousemove', function (event) {
    if (phase !== 'question' || etape >= etapes.length) return;
    const d = distanceBord(refus, event.clientX, event.clientY);
    if (d > sortie()) armed = true;
    if (armed && d < zone() && Date.now() > cooldown) avancer();
  }, { passive: true });

  // Clic / tactile : même effet que l'approche.
  refus.addEventListener('click', avancer);

  // Fait grandir le « Oui » jusqu'à occuper tout l'écran, puis affiche la suite.
  function allerSuite() {
    if (pleinEcran || phase !== 'question') return;
    pleinEcran = true;
    stage.classList.add('oui-plein-ecran');
    oui.style.setProperty('--grow', '24');
    setTimeout(function () {
      stage.classList.remove('oui-plein-ecran');
      pleinEcran = false;
      phase = 'yes';
      render();
    }, 520);
  }

  oui.addEventListener('click', function () {
    if (phase !== 'question') return;
    const enLigne = CLE_WEB3FORMS !== '';
    if (!enLigne && modeServeur === false) {
      // Aucun serveur local (autre PC) : la messagerie de la personne s'ouvre.
      ouvrirMessagerie();
    } else {
      // Envoi automatique (Web3Forms sur tout PC, sinon Outlook sur ton PC).
      envoyerEmailAuto();
    }
    // Acceptance avant la fin des étapes : la carte finale s'affiche directement.
    if (etape >= etapes.length - 2) allerSuite();
    else { phase = 'card'; render(); }
  });

  // Le champ « Dernière chance » fuit aussi, puis laisse place à la suite.
  function champFuit() {
    if (phase !== 'question' || etape !== etapes.length) return;
    stage.appendChild(champ);
    champ.style.left = '78%';
    champ.style.top = '26%';
    champArme = false;
    champCooldown = Date.now() + 240;
    setTimeout(allerSuite, 340);
  }

  window.addEventListener('mousemove', function (event) {
    if (phase !== 'question' || etape !== etapes.length) return;
    const d = distanceBord(champ, event.clientX, event.clientY);
    if (d > sortie()) champArme = true;
    if (champArme && d < zone() && Date.now() > champCooldown) champFuit();
  }, { passive: true });

  champ.addEventListener('click', champFuit);

  function finir() {
    phase = 'card';
    render();
  }
  document.querySelector('.yes-screen').addEventListener('click', finir);

  // Carte finale : le statut de l'envoi s'affiche ici.
  const confirmation = document.getElementById('confirmation');
  const erreur = document.getElementById('erreur');
  const lienMail = document.getElementById('lienMail');

  function messageErreur(raison) {
    if (raison === 'réseau') {
      return "L'envoi automatique a échoué. Utilise le lien ci-dessous pour envoyer depuis ta messagerie.";
    }
    return raison || "L'email n'a pas pu être envoyé.";
  }

  // Ouvre la messagerie de la personne avec l'email déjà rempli.
  // Sur un autre PC, l'email part ainsi de SON adresse vers la tienne.
  function ouvrirMessagerie() {
    erreur.hidden = true;
    lienMail.hidden = true;
    confirmation.hidden = false;
    confirmation.textContent = "Ta messagerie s'ouvre : envoie l'email prérempli 🎄 (destinataire : " + DEST_EMAIL + ')';
    window.location.href = lienMessagerie();
  }

  // Envoi automatique dès le clic sur « Oui » (une seule fois).
  function envoyerEmailAuto() {
    erreur.hidden = true;
    confirmation.hidden = false;
    confirmation.textContent = 'Envoi du message…';
    lienMail.hidden = true;
    const envoi = CLE_WEB3FORMS !== '' ? envoyerWeb3Forms() : envoyerEmail();
    envoi.then(function (resultat) {
      if (resultat.ok) {
        confirmation.textContent = MESSAGE;
        lienMail.hidden = true;
      } else {
        confirmation.hidden = true;
        erreur.textContent = messageErreur(resultat.raison);
        erreur.hidden = false;
        lienMail.hidden = false;
        console.warn('Envoi non confirmé :', resultat.raison);
      }
    });
  }

  lienMail.href = lienMessagerie();

  render();
})();
