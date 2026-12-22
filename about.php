<?php
/* About us (public): what we do and who runs it. */
require __DIR__ . '/includes/bootstrap.php';
public_header('About us', APP_NAME . ' is a savings, ajo and loans service by ' . COMPANY_NAME . ', based in Asaba, Delta State, Nigeria.');
?>
<main class="container legal">
  <h1>About <?= e(brand_name()) ?></h1>
  <p><?= e(brand_name()) ?> helps people in Nigeria save a little every day, on their own or in an ajo group with people they trust.<?php if (loans_on()): ?> Customers who complete our checks can also apply for a loan.<?php endif; ?></p>

  <h2>Who runs it</h2>
  <p><?= e(brand_name()) ?> is a product of <a href="<?= e(COMPANY_URL) ?>" target="_blank" rel="noopener"><?= e(COMPANY_NAME) ?></a> (RC <?= e(COMPANY_RC) ?>), which also runs the Lucacify pet care platform and veterinary hospital in Asaba, Delta State. It was founded by <?= e(COMPANY_FOUNDER) ?>, its chief executive.</p>

  <h2>What we offer</h2>
  <ul>
    <li><strong>Daily and target savings:</strong> set an amount you can keep up with and see your balance and interest at any time.</li>
    <li><strong>Ajo groups:</strong> everyone pays the same amount each round, and one member collects the whole pot in turn.</li>
    <?php if (loans_on()): ?><li><strong>Loans:</strong> you see the interest, late fees and repayment dates before you agree. Every borrower is checked, including a home visit.</li><?php endif; ?>
  </ul>

  <h2>How we protect you</h2>
  <ul>
    <li>Withdrawals go only to a bank account in your own name.</li>
    <li>Your PIN is needed before money leaves your savings. We never ask for your PIN or password by phone, message or in person.</li>
    <li>You can read how we use your data in our <a href="<?= url('privacy.php') ?>">privacy policy</a>, and <a href="<?= url('delete_account.php') ?>">close your account</a> yourself.</li>
  </ul>

  <h2>Talk to us</h2>
  <p>Visit, call or write to us: see <a href="<?= url('contact.php') ?>">Contact us</a>.</p>
</main>
<?php public_footer();
