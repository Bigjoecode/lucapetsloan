<?php
declare(strict_types=1);

/*
 * Email sign-in codes: password → 6-digit code by email → PIN, at every sign-in for everyone.
 * (Staff with an authenticator app: password → email code → authenticator code.)
 * If email can't be sent, sign-in continues to the next step so nobody is locked out.
 */

const LOGIN_CODE_MINUTES = 10;
const LOGIN_CODE_TRIES = 5;

function login_codes_on(): bool
{
    return (bool)setting('login_email_code') && mail_enabled();
}

/** "a****@gmail.com" */
function mask_email(string $email): string
{
    [$name, $domain] = array_pad(explode('@', $email, 2), 2, '');
    return mb_substr($name, 0, 1) . str_repeat('*', max(3, min(6, mb_strlen($name) - 1))) . '@' . $domain;
}

/** Forget every remembered device (after a password reset or change). */
function forget_devices(int $userId): void
{
    q('DELETE FROM trusted_devices WHERE user_id = ?', [$userId]);
}

/**
 * Email a new code. Returns '' when sent, otherwise why not.
 * At most one code a minute and five an hour per account.
 */
function send_login_code(array $user): string
{
    // Within a minute of a code that is still unused, keep that one (it still works) instead of sending another.
    $last = q_one('SELECT created_at, used_at, expires_at, attempts FROM login_codes WHERE user_id = ? ORDER BY id DESC LIMIT 1', [$user['id']]);
    if ($last && strtotime($last['created_at']) > time() - 60 && $last['used_at'] === null && strtotime($last['expires_at']) > time() && (int)$last['attempts'] < LOGIN_CODE_TRIES) {
        return 'We just sent you a code. Use that one, or wait a minute to ask for another.';
    }
    if ((int)q_val('SELECT COUNT(*) FROM login_codes WHERE user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)', [$user['id']]) >= 10) {
        return 'Too many codes requested. Please wait an hour or call ' . SUPPORT_PHONE . '.';
    }
    $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    q('UPDATE login_codes SET used_at = NOW() WHERE user_id = ? AND used_at IS NULL', [$user['id']]);   // only the newest code works
    q('INSERT INTO login_codes (user_id, code_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
        [$user['id'], password_hash($code, PASSWORD_DEFAULT), LOGIN_CODE_MINUTES]);
    $first = explode(' ', trim($user['full_name']))[0];
    $html = email_html('Your sign-in code',
        'Hi ' . $first . ",\n\nUse this code to finish signing in to " . APP_NAME . ":\n\nCODEBOX\n\nIt works for " . LOGIN_CODE_MINUTES . " minutes. Never share it with anyone, including our staff. If you didn't try to sign in, change your password and call " . SUPPORT_PHONE . '.');
    // The code as a big box in the middle of the email.
    $html = str_replace('>CODEBOX</p>', '><span style="display:inline-block;font:800 30px/1.2 \'Courier New\',monospace;letter-spacing:8px;background:#f1f5f2;border:1px dashed #0e7a55;border-radius:12px;padding:12px 18px;color:#0b4f3c">' . $code . '</span></p>', $html);
    if (!send_mail($user['email'], $code . ' is your ' . APP_NAME . ' sign-in code', $html)) {
        q('UPDATE login_codes SET used_at = NOW() WHERE user_id = ? AND used_at IS NULL', [$user['id']]);
        return 'send-failed';
    }
    return '';
}

/** Check a code. Returns '' when right, otherwise the message to show. */
function check_login_code(int $userId, string $code): string
{
    $row = q_one('SELECT * FROM login_codes WHERE user_id = ? AND used_at IS NULL ORDER BY id DESC LIMIT 1', [$userId]);
    if (!$row || strtotime($row['expires_at']) < time()) {
        return 'That code has expired. Press "Send a new code".';
    }
    if ((int)$row['attempts'] >= LOGIN_CODE_TRIES) {
        return 'Too many wrong tries. Press "Send a new code".';
    }
    if (!preg_match('/^\d{6}$/', $code) || !password_verify($code, $row['code_hash'])) {
        q('UPDATE login_codes SET attempts = attempts + 1 WHERE id = ?', [$row['id']]);
        $left = LOGIN_CODE_TRIES - (int)$row['attempts'] - 1;
        return $left > 0 ? 'That code is not right. ' . $left . ' tr' . ($left === 1 ? 'y' : 'ies') . ' left.' : 'Too many wrong tries. Press "Send a new code".';
    }
    q('UPDATE login_codes SET used_at = NOW() WHERE id = ?', [$row['id']]);
    return '';
}

/**
 * After the password is right: the next sign-in step for this user.
 * Sends the email code when needed and returns the page to go to.
 */
function after_password(array $user): string
{
    $reviewer = setting('review_account') !== '' && $user['role'] === 'customer' && strtolower($user['email']) === setting('review_account');
    if (login_codes_on() && !$reviewer) {   // every sign-in, on every device (not the app-store reviewers' demo account)
        $sent = send_login_code($user);
        if ($sent === '' || $sent !== 'send-failed') {
            session_regenerate_id(true);
            $_SESSION['code_uid'] = (int)$user['id'];
            $_SESSION['code_at'] = time();
            if ($sent !== '') {
                flash('error', $sent);   // e.g. asked again too soon: the earlier code still works
            }
            return 'login_code.php';
        }
        error_log('[lucapetloan] sign-in code not sent to user ' . $user['id'] . ': ' . mail_last_error() . ' · continuing to PIN');
    }
    return after_email_code($user);
}

/** After the email code: the authenticator (staff who use one), the PIN, or straight in for accounts without a PIN yet. */
function after_email_code(array $user): string
{
    if (is_staff($user) && $user['totp_enabled']) {
        session_regenerate_id(true);
        $_SESSION['2fa_uid'] = (int)$user['id'];
        $_SESSION['2fa_at'] = time();
        return 'login_2fa.php';
    }
    if (has_pin($user)) {
        session_regenerate_id(true);
        $_SESSION['pin_uid'] = (int)$user['id'];
        $_SESSION['pin_at'] = time();
        return 'login_pin.php';
    }
    login_user($user);   // no PIN yet: they're sent to create one
    return home_for($user);
}
