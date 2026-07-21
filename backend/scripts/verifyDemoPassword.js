const bcrypt = require('bcryptjs');

async function main() {
  const password = 'demo12345';
  const hash = await bcrypt.hash(password, 10);
  const ok = await bcrypt.compare(password, hash);
  console.log(hash);
  console.log(ok ? 'PASSWORD_OK' : 'PASSWORD_MISMATCH');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
