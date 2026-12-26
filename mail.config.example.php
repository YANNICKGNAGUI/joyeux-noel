<?php
// ============================================================
// Modèle de configuration de l'envoi d'email (Gmail).
// ============================================================
// 1. Copie ce fichier en « mail.config.php ».
// 2. Mets ton adresse Gmail dans MAIL_USER (et dans MAIL_TO).
// 3. Crée un « mot de passe d'application » Google :
//      https://myaccount.google.com/apppasswords
//    (la validation en deux étapes doit être activée)
// 4. Colle ce mot de passe (16 caractères, sans espaces) dans MAIL_PASS.
// 5. Redémarre le serveur local, puis ouvre la page.
//
// Sans ce fichier, l'envoi passe par Outlook installé sur le PC.
// mail.config.php n'est JAMAIS envoyé sur GitHub (voir .gitignore).

define('MAIL_USER', 'yannickgnagui4@gmail.com');
define('MAIL_PASS', 'REMPLACE_MOI_PAR_UN_MOT_DE_PASSE_APPLICATION');
define('MAIL_TO',   'yannickgnagui4@gmail.com');
