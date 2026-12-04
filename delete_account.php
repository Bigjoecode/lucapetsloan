<?php
/* Delete account: required by Apple and Google. Public page explains the steps; signed-in customers can do it here. */
require __DIR__ . '/includes/bootstrap.php';
$u = current_user();
$done = false;
$error = '';
$blocker = $u && $u['role'] === 'customer' ? account_deletion_blocker((int)$u['id']) : null;

if (is_post() && $u && $u['role'] === 'customer') {
    verify_csrf();
    try {
        if ($blocker) throw new UserError($blocker);
        if (!password_verify((string)post('password'), $u['password_hash'])) throw new UserError('That password is not right.');
        check_pin($u, (string)post('pin'));
        if (!post('confirm')) throw new UserError('Please tick the box to confirm.');
        request_account_deletion($u);
        $_SESSION = [];
        session_regenerate_id(true);
        $done = true;
        $u = null;
    } catch (UserError $e) {
        $error = $e->getMessage();
    }
}

public_header('Delete your account');
?>
<main class="container legal" style="max-width:640px">
  <h1>Delete your account</h1>
  <?php if ($done): ?>
    <div class="alert alert-success">Your account is closed and you have been signed out. Your personal details and documents will be erased within <?= ACCOUNT_DELETE_DAYS ?> days. We've emailed you a confirmation.</div>
  <?php else: ?>
    <p>You can close your <?= e(APP_NAME) ?> account at any time. When you do:</p>
    <ul>
      <li>You are signed out and can't sign in again.</li>
      <li>Saved cards are removed straight away.</li>
      <li>Your name, contact details, ID, BVN, NIN, photos, documents and bank details are erased within <?= ACCOUNT_DELETE_DAYS ?> days.</li>
      <li>Records of payments and loans are kept for as long as financial laws require (usually up to 5 years), without your contact details, then deleted.</li>
    </ul>
    <p>Before you start, repay any open loan and withdraw your savings.</p>

    <?php if (!$u): ?>
      <div class="card stack">
        <p style="margin:0"><strong>To delete your account:</strong> sign in (in the app or here), go to <strong>Profile → Delete my account</strong>, enter your password and PIN, and confirm.</p>
        <a class="btn btn-primary" href="<?= url('login.php') ?>">Sign in to delete your account</a>
        <p class="muted small" style="margin:0">Can't sign in? Email <a href="mailto:<?= e(SUPPORT_EMAIL) ?>?subject=Delete%20my%20account"><?= e(SUPPORT_EMAIL) ?></a> from the email address on your account, or call <?= e(SUPPORT_PHONE) ?>, and we'll delete it for you.</p>
      </div>
    <?php elseif ($u['role'] !== 'customer'): ?>
      <div class="alert alert-info">Staff accounts are removed by a super admin.</div>
    <?php elseif ($blocker): ?>
      <div class="alert alert-error"><?= e($blocker) ?></div>
      <a class="btn btn-ghost" href="<?= url('dashboard.php') ?>">Back to my account</a>
    <?php else: ?>
      <?php if ($error): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
      <form method="post" class="card form stack">
        <?= csrf_field() ?>
        <p style="margin:0">Signed in as <strong><?= e($u['full_name']) ?></strong> (<?= e($u['email']) ?>).</p>
        <label>Password<input type="password" name="password" required autocomplete="current-password"></label>
        <label>PIN<input type="password" name="pin" inputmode="numeric" pattern="\d{4}" maxlength="4" required autocomplete="off"></label>
        <label class="check"><input type="checkbox" name="confirm" value="1" required><span class="small">I understand my account will be closed and my personal data erased. This can't be undone.</span></label>
        <button class="btn btn-danger">Delete my account</button>
        <a class="btn btn-ghost" href="<?= url('profile.php') ?>">Cancel</a>
      </form>
    <?php endif; ?>
  <?php endif; ?>
</main>
<?php public_footer();
