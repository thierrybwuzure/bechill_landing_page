<?php
// Be Chill: contact form handler. Sends the message by e-mail with PHP mail().
// POST only. Answers JSON when called with fetch (Accept: application/json), otherwise redirects to the page.

declare(strict_types=1);

$wantsJson = isset($_SERVER['HTTP_ACCEPT']) && str_contains($_SERVER['HTTP_ACCEPT'], 'application/json');

function respond(bool $ok, string $message, int $status, bool $json): never
{
    http_response_code($status);
    if ($json) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ./?' . ($ok ? 'envoye=1' : 'erreur=1') . '#contact', true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Méthode non autorisée.', 405, $wantsJson);
}

$config = is_file(__DIR__ . '/config.php') ? require __DIR__ . '/config.php' : [];
$to = $config['to'] ?? '';
if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
    error_log('contact.php: recipient missing in config.php');
    respond(false, "Le formulaire n'est pas configuré. Écrivez-nous directement.", 500, $wantsJson);
}

// Honeypot: a hidden field that humans leave empty. Pretend success so bots learn nothing.
if (trim((string)($_POST['website'] ?? '')) !== '') {
    respond(true, 'Merci, votre message est bien parti.', 200, $wantsJson);
}

// Light rate limit: 5 messages per hour per IP (file in the system temp folder).
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$bucket = sys_get_temp_dir() . '/bechill_contact_' . hash('sha256', $ip) . '.json';
$now = time();
$hits = [];
if (is_file($bucket)) {
    $hits = json_decode((string)file_get_contents($bucket), true) ?: [];
    $hits = array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - 3600));
}
if (count($hits) >= 5) {
    respond(false, 'Trop de messages envoyés. Réessayez dans une heure.', 429, $wantsJson);
}

$clean = static function (string $v, int $max): string {
    $v = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '');
    return mb_substr($v, 0, $max);
};
$prenom = $clean((string)($_POST['prenom'] ?? ''), 80);
$contact = $clean((string)($_POST['contact'] ?? ''), 120);
$message = $clean((string)($_POST['message'] ?? ''), 3000);

if ($prenom === '' || $contact === '' || $message === '') {
    respond(false, 'Merci de remplir les trois champs.', 422, $wantsJson);
}
// No line breaks in single-line fields (header injection).
$prenomLine = str_replace(["\r", "\n"], ' ', $prenom);
$contactLine = str_replace(["\r", "\n"], ' ', $contact);

$host = preg_replace('/[^a-z0-9.\-]/i', '', $_SERVER['SERVER_NAME'] ?? 'localhost') ?: 'localhost';
$from = 'noreply@' . $host;
$headers = [
    'From' => 'Be Chill <' . $from . '>',
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => '8bit',
    'X-Mailer' => 'bechill-contact',
];
if (filter_var($contactLine, FILTER_VALIDATE_EMAIL)) {
    $headers['Reply-To'] = $contactLine;
}

$subject = '=?UTF-8?B?' . base64_encode('Be Chill : message de ' . $prenomLine) . '?=';
$body = "Nouveau message depuis le site Be Chill\n\n"
    . "Prénom : $prenomLine\n"
    . "Contact : $contactLine\n\n"
    . "Message :\n$message\n";

$sent = mail($to, $subject, $body, $headers);
if (!$sent) {
    error_log('contact.php: mail() failed');
    respond(false, "L'envoi a échoué. Réessayez ou écrivez-nous directement.", 500, $wantsJson);
}

$hits[] = $now;
@file_put_contents($bucket, json_encode($hits), LOCK_EX);
respond(true, 'Merci, votre message est bien parti. Nous vous répondons vite.', 200, $wantsJson);
