<?php
/* Terms of use (public). */
require __DIR__ . '/includes/bootstrap.php';
public_header('Terms of use');
?>
<main class="container legal">
  <h1>Terms of use</h1>
  <p class="muted small">Last updated 4 December 2026</p>
  <p>These terms apply when you use <?= e(APP_NAME) ?> on our website or apps. By creating an account you agree to them and to our <a href="<?= url('privacy.php') ?>">privacy policy</a>.</p>

  <h2>Your account</h2>
  <ul>
    <li>You must be 18 or older and use your own true details. One account per person.</li>
    <li>Keep your password and PIN secret. We will never ask for them by phone, message or in person. Tell us at once if you think someone else has used your account.</li>
    <li>You are responsible for what is done with your password and PIN.</li>
  </ul>

  <h2>Savings</h2>
  <ul>
    <li>Money you save is held for you and can be withdrawn to the bank account in your own name that you add. That account can't be changed in the app once saved.</li>
    <li>Interest and fees are shown in the app before you agree to them and may change; we will tell you before a change applies to you.</li>
    <li>A withdrawal fee may apply. It is shown before you confirm and is taken from the amount sent.</li>
  </ul>

  <h2>Loans</h2>
  <ul>
    <li>Loans need identity checks, a guarantor, collateral and a home or business visit by our officer. We may decline any application.</li>
    <li>Each loan has its own agreement showing the amount, interest, fees, repayment dates and what happens if you pay late. Please read it before you accept.</li>
    <li>If the interest is not paid by the end of the loan term, our officers may collect the collateral and sell it to cover what is owed, as set out in your loan agreement.</li>
  </ul>

  <h2>Things you must not do</h2>
  <p>Use the service for fraud, money laundering or anything illegal; use someone else's identity or bank account; or try to break or misuse the website or apps. We may suspend or close accounts that do.</p>

  <h2>Closing your account</h2>
  <p>You can <a href="<?= url('delete_account.php') ?>">delete your account</a> at any time once loans are repaid and savings withdrawn. We may close an account that breaks these terms, after paying out any money that is yours.</p>

  <h2>Service and liability</h2>
  <p>We work hard to keep the service running but can't promise it will never be interrupted, for example when a bank or payment provider is down. We are not responsible for losses caused by things outside our control, or by you sharing your password or PIN. Nothing in these terms limits rights you have under Nigerian consumer law.</p>

  <h2>Contact</h2>
  <p><a href="mailto:<?= e(SUPPORT_EMAIL) ?>"><?= e(SUPPORT_EMAIL) ?></a> · <?= e(SUPPORT_PHONE) ?>. These terms are governed by the laws of the Federal Republic of Nigeria.</p>
</main>
<?php public_footer();
