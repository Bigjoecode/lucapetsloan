<?php
require __DIR__ . '/includes/bootstrap.php';

if (current_user()) {
    redirect('dashboard.php');
}
// Invite links look like register.php?ref=LPABC123; remember the code until they sign up.
if (!empty($_GET['ref'])) {
    $_SESSION['ref'] = mb_substr(preg_replace('/[^A-Za-z0-9]/', '', (string)$_GET['ref']), 0, 12);
}

$errors = [];
if (is_post()) {
    verify_csrf();
    $name = post('full_name');
    $email = strtolower(post('email'));
    $phone = preg_replace('/[^\d+]/', '', post('phone'));
    $pass = (string)post('password');

    if (mb_strlen($name) < 3) $errors[] = 'Enter your full name.';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Enter a valid email address.';
    if (strlen($phone) < 10) $errors[] = 'Enter a valid phone number.';
    if (strlen($pass) < 8) $errors[] = 'Password must be at least 8 characters.';
    if ($pass !== (string)post('password2')) $errors[] = 'Passwords do not match.';
    if (!post('terms')) $errors[] = 'Please accept the terms to continue.';
    if (!$errors && q_one('SELECT id FROM users WHERE email = ? OR phone = ?', [$email, $phone])) {
        $errors[] = 'An account with that email or phone already exists.';
    }

    if (!$errors) {
        q('INSERT INTO users (full_name, email, phone, password_hash) VALUES (?,?,?,?)', [$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT)]);
        $id = (int)db()->lastInsertId();
        $refCode = post('ref') ?: ($_SESSION['ref'] ?? '');
        if ($refCode !== '') {
            record_referral($id, $refCode);
            unset($_SESSION['ref']);
        }
        q('INSERT INTO savings_plans (user_id, name, daily_amount) VALUES (?, "Daily Savings", 500)', [$id]);
        np_open_wallet_quietly($id);   // crypto wallet ID, when crypto savings are on
        notify($id, 'Welcome to ' . APP_NAME . '!', "Hi " . explode(' ', $name)[0] . ", your account is ready and we've opened a Daily Savings plan for you.\n\nNext steps: create your 4-digit PIN, " . (loans_on() ? 'make your first deposit, and complete your verification to unlock loans.' : 'make your first deposit, and start or join an ajo group.'), 'dashboard.php', true);
        login_user(['id' => $id]);
        flash('success', 'Account created and a Daily Savings plan opened. Now create your PIN.');
        redirect('pin_setup.php');
    }
}

public_header('Create account');
?>
<main class="auth-wrap">
  <div class="auth-card">
    <h1>Create your account</h1>
    <p class="muted"><?= in_app() ? 'Start saving today, on your own or in an ajo group.' : 'Start saving today. Loans unlock after your verification and home visit.' ?></p>
    <?php foreach ($errors as $er): ?><div class="alert alert-error"><?= e($er) ?></div><?php endforeach; ?>
    <form method="post" class="form">
      <?= csrf_field() ?>
      <label>Full name <span class="hint">As written on your ID</span><input name="full_name" required autocomplete="name" value="<?= e(post('full_name')) ?>"></label>
      <label>Phone number<input type="tel" name="phone" required autocomplete="tel" placeholder="080..." value="<?= e(post('phone')) ?>"></label>
      <label>Email<input type="email" name="email" required autocomplete="email" value="<?= e(post('email')) ?>"></label>
      <label>Password<input type="password" name="password" minlength="8" required autocomplete="new-password"></label>
      <label>Confirm password<input type="password" name="password2" minlength="8" required autocomplete="new-password"></label>
      <label>Invite code <span class="hint">Optional</span><input name="ref" maxlength="12" value="<?= e(post('ref') ?: ($_SESSION['ref'] ?? '')) ?>" style="text-transform:uppercase"></label>
      <label class="check"><input type="checkbox" name="terms" value="1" <?= post('terms') ? 'checked' : '' ?>><span class="small">I agree to the <a href="<?= url('terms.php') ?>" target="_blank">terms</a> and <a href="<?= url('privacy.php') ?>" target="_blank">privacy policy</a>, and that <?= e(APP_NAME) ?> may verify my identity and visit my address before approving a loan.</span></label>
      <button class="btn btn-primary btn-block">Create account</button>
    </form>
    <p class="muted small" style="margin-top:1rem;text-align:center">Already have an account? <a href="<?= url('login.php') ?>">Sign in</a></p>
  </div>
</main>
<?php public_footer();
