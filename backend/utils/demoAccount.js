const resolveDemoAccountConfig = (env = process.env) => ({
  email: env.DEMO_EMAIL || 'demo@sipilah.app',
  password: env.DEMO_PASSWORD || 'demo12345'
});

const ensureDemoAccount = async (pool, bcrypt, env = process.env) => {
  const demo = resolveDemoAccountConfig(env);
  const [players] = await pool.query('SELECT * FROM users WHERE email = ?', [demo.email]);

  if (players.length > 0) {
    return { user: players[0], created: false, ...demo };
  }

  let passwordHash;
  // If DEMO_STORE_PLAINTEXT is set to '1', store the demo password as plain text (NOT RECOMMENDED for production).
  if (env.DEMO_STORE_PLAINTEXT === '1') {
    passwordHash = demo.password;
  } else {
    const salt = await bcrypt.genSalt(10);
    passwordHash = await bcrypt.hash(demo.password, salt);
  }
  const avatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent('Demo User')}`;

  const conn = await pool.getConnection();
  await conn.beginTransaction();

  try {
    const [result] = await conn.query(
      'INSERT INTO users (name, email, password_hash, avatar, level, points, accuracy, co2_saved, trees_saved) VALUES (?, ?, ?, ?, 1, 0, 100.00, 0.00, 0)',
      ['Demo User', demo.email, passwordHash, avatar]
    );

    const userId = result.insertId;
    await conn.query(
      'INSERT INTO settings (user_id, notifications, dark_mode, language) VALUES (?, 1, 0, "Indonesian")',
      [userId]
    );

    await conn.commit();
    conn.release();

    const [createdUsers] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
    return { user: createdUsers[0], created: true, ...demo };
  } catch (error) {
    await conn.rollback();
    conn.release();
    throw error;
  }
};

module.exports = {
  resolveDemoAccountConfig,
  ensureDemoAccount
};
