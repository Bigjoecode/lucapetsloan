<?php
/* Privacy policy (public; linked from the app stores, sign-up and every footer). */
require __DIR__ . '/includes/bootstrap.php';
public_header('Privacy policy');
$updated = '4 December 2026';
?>
<main class="container legal">
  <h1>Privacy policy</h1>
  <p class="muted small">Last updated <?= e($updated) ?></p>
  <p><?= e(APP_NAME) ?> ("we", "us") runs a savings and loans service on our website and our iPhone and Android apps. This policy explains what personal data we collect, why, who we share it with and the choices you have. We follow the Nigeria Data Protection Act 2023.</p>

  <h2>What we collect</h2>
  <ul>
    <li><strong>Account details:</strong> your name, email address, phone number, password and 4-digit PIN (both stored scrambled, so we can't read them).</li>
    <li><strong>Verification details</strong> (only if you apply for a loan): date of birth, gender, marital status, ID type and number, BVN, NIN, home and work address, occupation and income, next of kin, guarantor, collateral details, photos of your ID, a selfie, a utility bill and collateral documents, and the location of your home if you choose to share it.</li>
    <li><strong>Bank details:</strong> the bank account you add for withdrawals and loans, and the account name your bank gives us.</li>
    <li><strong>Money records:</strong> deposits, withdrawals, savings, loans, repayments and fees.</li>
    <li><strong>Card details:</strong> if you save a card for automatic payments, the card is held by our payment provider; we only keep the last four digits, card type and expiry.</li>
    <li><strong>Device and sign-in data:</strong> IP address, device and browser type, and when you sign in, to keep your account safe.</li>
  </ul>

  <h2>Why we use it</h2>
  <ul>
    <li>To open and run your account, take deposits and pay withdrawals and loans.</li>
    <li>To check who you are and decide on loans, as the law requires of lenders (including "know your customer" and anti-money-laundering rules).</li>
    <li>To keep your account secure: sign-in codes, PIN checks, fraud checks and alerts.</li>
    <li>To send you messages about your account (receipts, reminders, codes and security alerts) by email and in the app.</li>
    <li>To collect loans that are not repaid, including through the guarantor and collateral you agreed to.</li>
  </ul>
  <p>We do not sell your data and we do not use it for advertising.</p>

  <h2>Who we share it with</h2>
  <ul>
    <li><strong>Payment providers</strong> (Flutterwave) to take payments, check bank account names and send money to your bank.</li>
    <li><strong>Identity checking services</strong> to confirm your BVN and NIN.</li>
    <li><strong>Email delivery services</strong> to send you messages.</li>
    <li><strong>Our field officers</strong>, who visit your address to verify you and your collateral.</li>
    <li><strong>Regulators, courts and the police</strong> when the law requires it, and credit bureaus where the law allows.</li>
  </ul>
  <p>These companies may only use your data to provide their service to us.</p>

  <h2>How long we keep it</h2>
  <p>We keep your data while your account is open. When you delete your account we erase your personal details and documents within <?= ACCOUNT_DELETE_DAYS ?> days. Records of payments and loans are kept for as long as financial laws require (usually up to 5 years), then deleted.</p>

  <h2>Your rights</h2>
  <p>You can ask to see, correct or delete your data, object to how we use it, or ask for a copy. You can change your phone and email in Profile, and <a href="<?= url('delete_account.php') ?>">delete your account</a> at any time in the app or on our website. You can also complain to the Nigeria Data Protection Commission.</p>

  <h2>Security</h2>
  <p>Data is sent over encrypted connections. Passwords and PINs are stored scrambled. Signing in needs your password, a code sent to your email and your PIN. Staff can only see what their job needs, and their actions are recorded.</p>

  <h2>Children</h2>
  <p>Our service is for people aged 18 and over.</p>

  <h2>Changes and contact</h2>
  <p>If we change this policy we will update the date above and tell you in the app for important changes. Questions: <a href="mailto:<?= e(SUPPORT_EMAIL) ?>"><?= e(SUPPORT_EMAIL) ?></a> or <?= e(SUPPORT_PHONE) ?>.</p>
</main>
<?php public_footer();
