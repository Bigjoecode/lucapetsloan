<?php
/* Contact us (public): phone, email, office address and how to complain. */
require __DIR__ . '/includes/bootstrap.php';
public_header('Contact us', 'Call, WhatsApp, email or visit ' . APP_NAME . ', a product of ' . COMPANY_NAME . ' in Asaba, Delta State, Nigeria.');
$digits = preg_replace('/\D/', '', SUPPORT_PHONE);
?>
<main class="container legal">
  <h1>Contact us</h1>
  <p>Questions about your account, a payment or something that went wrong? We're happy to help.</p>

  <h2>Phone and WhatsApp</h2>
  <p><a href="tel:+<?= e($digits) ?>"><?= e(SUPPORT_PHONE) ?></a> · <a href="https://wa.me/<?= e($digits) ?>" target="_blank" rel="noopener">Chat on WhatsApp</a></p>

  <h2>Email</h2>
  <p><a href="mailto:<?= e(SUPPORT_EMAIL) ?>"><?= e(SUPPORT_EMAIL) ?></a></p>

  <h2>Office</h2>
  <p><?= e(COMPANY_NAME) ?><?= COMPANY_RC !== '' ? ' (RC ' . e(COMPANY_RC) . ')' : '' ?><br><?= e(COMPANY_ADDRESS) ?></p>

  <h2>Complaints</h2>
  <p>Call or email us with your name, the phone number on your account and what happened. Please don't send your password or PIN: we never ask for them.</p>
  <p>If we don't resolve it, you can contact the <a href="https://fccpc.gov.ng/" target="_blank" rel="noopener">Federal Competition and Consumer Protection Commission (FCCPC)</a>.</p>
</main>
<?php public_footer();
