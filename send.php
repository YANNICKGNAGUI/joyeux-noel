<?php
/**
 * Envoi de l'email de confirmation « J'ai été sage cette année ! 🎄 ».
 *
 * Deux méthodes, dans cet ordre :
 *   1. SMTP Gmail, si mail.config.php contient un mot de passe d'application ;
 *   2. Outlook installé sur ce PC (aucun mot de passe à saisir).
 */
header('Content-Type: application/json; charset=utf-8');
// Autorise la page ouverte en double-clic (origine « null ») à appeler ce script.
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');
header('Access-Control-Allow-Private-Network: true');

function repondre($ok, $message) {
    echo json_encode(array('success' => $ok, 'message' => $message));
    exit;
}

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$config = __DIR__ . DIRECTORY_SEPARATOR . 'mail.config.php';
$smtpConfigure = false;
if (is_file($config)) {
    require $config;
    $smtpConfigure = defined('MAIL_USER') && defined('MAIL_PASS') && defined('MAIL_TO')
        && MAIL_USER !== '' && MAIL_PASS !== '' && MAIL_TO !== ''
        && strpos(MAIL_PASS, 'REMPLACE') === false;
}
$destinataire = (defined('MAIL_TO') && MAIL_TO !== '') ? MAIL_TO : 'yannickgnagui4@gmail.com';

$methode = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : '';
if ($methode === 'GET') {
    // Utilisé par la page pour savoir si le serveur local est disponible.
    repondre(true, "Serveur d'envoi actif.");
}
if ($methode !== 'POST') {
    http_response_code(405);
    repondre(false, 'Méthode non autorisée.');
}

$sujet = "🎄 J'ai été sage cette année !";
$texte = "J'ai été sage cette année ! 🎄\r\n\r\n"
       . "Joyeux Noël ! 🎅\r\n\r\n"
       . 'Réponse envoyée le ' . date('d/m/Y à H:i') . " depuis la carte de Noël.\r\n";

/** Lit une réponse SMTP, y compris les réponses multilignes. */
function smtp_lire($fp) {
    $reponse = '';
    while (($ligne = fgets($fp, 515)) !== false) {
        $reponse .= $ligne;
        if (strlen($ligne) >= 4 && $ligne[3] === ' ') {
            break;
        }
    }
    return $reponse;
}

/** Envoie une commande SMTP et vérifie le code de réponse attendu. */
function smtp_commande($fp, $commande, $codeAttendu) {
    if ($commande !== '') {
        fwrite($fp, $commande . "\r\n");
    }
    $reponse = smtp_lire($fp);
    if (substr($reponse, 0, 3) !== $codeAttendu) {
        throw new Exception('SMTP : réponse inattendue (' . trim($reponse) . ')');
    }
    return $reponse;
}

/** Envoi par le SMTP de Gmail (nécessite le mot de passe d'application). */
function envoyer_smtp($destinataire, $sujet, $texte) {
    $fp = null;
    try {
        $errno = 0;
        $errstr = '';
        $fp = @stream_socket_client('ssl://smtp.gmail.com:465', $errno, $errstr, 20);
        if (!$fp) {
            throw new Exception('Connexion SMTP impossible : ' . $errstr);
        }
        stream_set_timeout($fp, 20);

        smtp_commande($fp, '', '220');
        smtp_commande($fp, 'EHLO localhost', '250');
        smtp_commande($fp, 'AUTH LOGIN', '334');
        smtp_commande($fp, base64_encode(MAIL_USER), '334');
        smtp_commande($fp, base64_encode(MAIL_PASS), '235');
        smtp_commande($fp, 'MAIL FROM:<' . MAIL_USER . '>', '250');
        smtp_commande($fp, 'RCPT TO:<' . $destinataire . '>', '250');
        smtp_commande($fp, 'DATA', '354');

        $entetes = 'From: "Lutin de Noël" <' . MAIL_USER . ">\r\n"
                 . 'To: <' . $destinataire . ">\r\n"
                 . 'Subject: =?UTF-8?B?' . base64_encode($sujet) . "?=\r\n"
                 . "MIME-Version: 1.0\r\n"
                 . "Content-Type: text/plain; charset=UTF-8\r\n"
                 . "Content-Transfer-Encoding: base64\r\n"
                 . 'Date: ' . date('r') . "\r\n";

        $corps = chunk_split(base64_encode($texte), 76, "\r\n");
        fwrite($fp, $entetes . "\r\n" . $corps . "\r\n.\r\n");
        smtp_commande($fp, '', '250');
        @fwrite($fp, "QUIT\r\n");
        fclose($fp);
        $fp = null;
    } catch (Exception $e) {
        if (is_resource($fp)) {
            fclose($fp);
        }
        throw $e;
    }
}

/** Envoi via Outlook installé sur le PC (aucun mot de passe). */
function envoyer_outlook($destinataire, $sujet, $texte) {
    $script = __DIR__ . DIRECTORY_SEPARATOR . 'send-outlook.ps1';
    if (!is_file($script)) {
        throw new Exception('Le fichier send-outlook.ps1 est absent.');
    }
    if (!function_exists('exec')) {
        throw new Exception("La fonction exec de PHP est désactivée dans php.ini.");
    }

    $commande = 'powershell.exe -NoProfile -ExecutionPolicy Bypass -File '
        . escapeshellarg($script)
        . ' -To ' . escapeshellarg($destinataire)
        . ' -SubjectB64 ' . escapeshellarg(base64_encode($sujet))
        . ' -BodyB64 ' . escapeshellarg(base64_encode($texte))
        . ' 2>&1';

    $sortie = array();
    $code = 0;
    exec($commande, $sortie, $code);

    if ($code !== 0) {
        $detail = trim(implode(' ', $sortie));
        throw new Exception('Outlook : ' . ($detail !== '' ? $detail : "échec de l'envoi"));
    }
}

try {
    if ($smtpConfigure) {
        envoyer_smtp($destinataire, $sujet, $texte);
        repondre(true, 'Email envoyé via Gmail.');
    } else {
        envoyer_outlook($destinataire, $sujet, $texte);
        repondre(true, 'Email envoyé via Outlook.');
    }
} catch (Exception $e) {
    repondre(false, $e->getMessage());
}
