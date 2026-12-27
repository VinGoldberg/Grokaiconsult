<?php
/**
 * VDB AI - contactformulier
 * Werkt op elke PHP-hosting (Combell, one.com, Hostinger, ...).
 * Stuurt de aanvraag naar RECIPIENT. Antwoordt JSON (fetch) of stuurt door naar bedankt.html (zonder JavaScript).
 */
declare(strict_types=1);

const RECIPIENT  = 'vinfaction@protonmail.com';
// Afzender moet een adres op uw eigen domein zijn, anders belandt de mail vaak in spam.
const FROM_EMAIL = 'noreply@vdbai.be';
const MIN_SECONDS = 3;          // sneller ingevuld = waarschijnlijk een bot
const MAX_PER_HOUR = 5;         // per IP-adres

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function respond(bool $ok, string $error = '', int $code = 200): never {
    global $wantsJson;
    http_response_code($ok ? 200 : $code);
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'error' => $error], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . ($ok ? 'bedankt.html' : 'index.html#contact'));
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') respond(false, 'Ongeldige aanvraag.', 405);

// Honeypot en tijdscontrole
if (!empty($_POST['website'])) respond(true);
$t = (int)($_POST['t'] ?? 0);
if ($t > 0 && time() - $t < MIN_SECONDS) respond(true);

// Eenvoudige rate limit per IP (bestanden in de tijdelijke map, IP wordt gehasht)
$ip   = $_SERVER['REMOTE_ADDR'] ?? 'onbekend';
$file = sys_get_temp_dir() . '/vdbai_' . hash('sha256', $ip . __FILE__);
$hits = array_filter(is_file($file) ? (array)json_decode((string)file_get_contents($file), true) : [], fn($x) => $x > time() - 3600);
if (count($hits) >= MAX_PER_HOUR) respond(false, 'Te veel aanvragen. Probeer later opnieuw.', 429);

function field(string $k, int $max): string {
    $v = trim((string)($_POST[$k] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    if (function_exists('mb_substr')) return mb_substr($v, 0, $max, 'UTF-8');
    return substr($v, 0, $max);
}
$naam      = field('naam', 120);
$bedrijf   = field('bedrijf', 160);
$email     = field('email', 200);
$tel       = field('tel', 40);
$interesse = field('interesse', 40);
$bericht   = field('bericht', 4000);

if ($naam === '' || $bedrijf === '') respond(false, 'Vul uw naam en bedrijf in.', 422);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) respond(false, 'Vul een geldig e-mailadres in.', 422);
foreach ([$naam, $bedrijf, $email, $tel, $interesse] as $v) {
    if (preg_match('/[\n]/', $v)) respond(false, 'Ongeldige invoer.', 422); // header injection
}
$allowed = ['Verkenning', 'Pilot', 'Beheer', 'Weet ik nog niet'];
if (!in_array($interesse, $allowed, true)) $interesse = 'Onbekend';

$subject = '=?UTF-8?B?' . base64_encode("Intake-aanvraag: $bedrijf ($interesse)") . '?=';
$body = "Nieuwe aanvraag via de website\n\n"
      . "Naam:       $naam\n"
      . "Bedrijf:    $bedrijf\n"
      . "E-mail:     $email\n"
      . "Telefoon:   $tel\n"
      . "Interesse:  $interesse\n\n"
      . "Grootste tijdrover:\n$bericht\n\n"
      . "Verstuurd op " . date('d/m/Y H:i') . "\n";
$headers = [
    'From: VDB AI website <' . FROM_EMAIL . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];

$sent = mail(RECIPIENT, $subject, $body, implode("\r\n", $headers), '-f' . FROM_EMAIL);
if (!$sent) respond(false, 'De server kon de mail niet versturen.', 500);

$hits[] = time();
@file_put_contents($file, json_encode(array_values($hits)), LOCK_EX);
respond(true);
